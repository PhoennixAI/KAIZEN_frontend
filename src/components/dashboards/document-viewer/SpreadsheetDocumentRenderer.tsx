'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Loader2,
  AlertCircle,
  Search,
  Table2,
  PenLine,
  Save,
  X,
  Plus,
  Sparkles,
} from 'lucide-react';
import type { WorkBook } from 'xlsx';
import {
  buildTargetHighlightMap,
  DocumentChangeItem,
  DocumentRevision,
} from './contributorColors';
import type { SaveDocumentEditPayload } from './TextDocumentRenderer';

interface SpreadsheetDocumentRendererProps {
  data: ArrayBuffer;
  fileName?: string;
  currentPage: number;
  zoom: number;
  revisions?: DocumentRevision[];
  showHighlights?: boolean;
  isEditing?: boolean;
  savingEdit?: boolean;
  onToggleEdit?: (editing: boolean) => void;
  onSaveEdit?: (payload: SaveDocumentEditPayload) => Promise<void> | void;
  onPageCountChange?: (sheets: number) => void;
  onPageChange?: (sheetNumber: number) => void;
}

interface ParsedCell {
  text: string;
  r: number;
  c: number;
  addr: string;
  rowSpan?: number;
  colSpan?: number;
  hidden?: boolean;
  isNumeric?: boolean;
}

interface ParsedSheet {
  name: string;
  colLabels: string[];
  startRow: number;
  startCol: number;
  rows: ParsedCell[][];
  totalRows: number;
  totalCols: number;
}

interface PendingCellEdit {
  sheetName: string;
  sheetIndex: number;
  r: number;
  c: number;
  addr: string;
  before: string;
  after: string;
}

const INITIAL_ROW_LIMIT = 400;
const ROW_BATCH_SIZE = 400;

export function SpreadsheetDocumentRenderer({
  data,
  fileName,
  currentPage,
  zoom,
  revisions = [],
  showHighlights = true,
  isEditing = false,
  savingEdit = false,
  onToggleEdit,
  onSaveEdit,
  onPageCountChange,
  onPageChange,
}: SpreadsheetDocumentRendererProps) {
  const [workbook, setWorkbook] = useState<WorkBook | null>(null);
  const [xlsxModule, setXlsxModule] = useState<typeof import('xlsx') | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState('');
  const [rowLimit, setRowLimit] = useState(INITIAL_ROW_LIMIT);

  // Editing state
  const [pendingEdits, setPendingEdits] = useState<Map<string, PendingCellEdit>>(new Map());
  const [extraRowsBySheet, setExtraRowsBySheet] = useState<Record<string, number>>({});
  const [activeEditCellKey, setActiveEditCellKey] = useState<string | null>(null);
  const [editSummary, setEditSummary] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setPendingEdits(new Map());
    setExtraRowsBySheet({});
    setActiveEditCellKey(null);
    setEditSummary('');

    async function loadWorkbook() {
      try {
        const XLSX = await import('xlsx');
        if (cancelled) return;

        const wb = XLSX.read(data.slice(0), {
          type: 'array',
          cellDates: true,
          cellNF: true,
        });

        if (cancelled) return;

        setXlsxModule(XLSX);
        setWorkbook(wb);
        onPageCountChange?.(Math.max(1, wb.SheetNames.length));
        setLoading(false);
      } catch (err: unknown) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Unable to parse spreadsheet file.';
          setError(msg);
          setLoading(false);
        }
      }
    }

    loadWorkbook();
    return () => {
      cancelled = true;
    };
  }, [data, onPageCountChange]);

  useEffect(() => {
    if (!isEditing) {
      setPendingEdits(new Map());
      setExtraRowsBySheet({});
      setActiveEditCellKey(null);
      setEditSummary('');
    }
  }, [isEditing]);

  const highlightMap = useMemo(() => buildTargetHighlightMap(revisions), [revisions]);

  const sheetNames = useMemo(() => workbook?.SheetNames || [], [workbook]);
  const activeSheetIdx = Math.max(0, Math.min(currentPage - 1, Math.max(0, sheetNames.length - 1)));

  useEffect(() => {
    setRowLimit(INITIAL_ROW_LIMIT);
    setActiveEditCellKey(null);
  }, [activeSheetIdx]);

  const parsedSheet: ParsedSheet | null = useMemo(() => {
    if (!workbook || !xlsxModule || sheetNames.length === 0) return null;
    const name = sheetNames[activeSheetIdx];
    const sheet = workbook.Sheets[name];
    const extraRows = extraRowsBySheet[name] || 0;

    if (!sheet) {
      return { name, colLabels: [], startRow: 0, startCol: 0, rows: [], totalRows: 0, totalCols: 0 };
    }

    const ref = sheet['!ref'];
    const range = ref
      ? xlsxModule.utils.decode_range(ref)
      : { s: { r: 0, c: 0 }, e: { r: Math.max(4, extraRows), c: 4 } };

    const totalRows = Math.max(isEditing ? 1 : 0, range.e.r - range.s.r + 1 + extraRows);
    const totalCols = Math.min(100, Math.max(isEditing ? 4 : 0, range.e.c - range.s.c + 1));

    const colLabels = Array.from({ length: totalCols }, (_, c) =>
      xlsxModule.utils.encode_col(range.s.c + c)
    );

    const mergeStartMap = new Map<string, { rowSpan: number; colSpan: number }>();
    const mergedCoveredSet = new Set<string>();
    if (!isEditing) {
      const merges = sheet['!merges'] || [];
      for (const m of merges) {
        const rSpan = m.e.r - m.s.r + 1;
        const cSpan = m.e.c - m.s.c + 1;
        if (rSpan > 1 || cSpan > 1) {
          mergeStartMap.set(`${m.s.r}:${m.s.c}`, { rowSpan: rSpan, colSpan: cSpan });
          for (let r = m.s.r; r <= m.e.r; r++) {
            for (let c = m.s.c; c <= m.e.c; c++) {
              if (r !== m.s.r || c !== m.s.c) {
                mergedCoveredSet.add(`${r}:${c}`);
              }
            }
          }
        }
      }
    }

    const effectiveRows = Math.min(totalRows, rowLimit);
    const rows: ParsedCell[][] = [];

    for (let rOffset = 0; rOffset < effectiveRows; rOffset++) {
      const r = range.s.r + rOffset;
      const rowCells: ParsedCell[] = [];
      for (let cOffset = 0; cOffset < totalCols; cOffset++) {
        const c = range.s.c + cOffset;
        const coordKey = `${r}:${c}`;
        const addr = xlsxModule.utils.encode_cell({ r, c });
        if (mergedCoveredSet.has(coordKey)) {
          rowCells.push({ text: '', r, c, addr, hidden: true });
          continue;
        }
        const pendingKey = `${name}!${addr}`;
        const pending = pendingEdits.get(pendingKey);

        let text = '';
        let isNumeric = false;
        if (pending) {
          text = pending.after;
          isNumeric = text.trim() !== '' && !Number.isNaN(Number(text));
        } else {
          const cell = sheet[addr];
          if (cell !== undefined && cell !== null) {
            isNumeric = cell.t === 'n';
            try {
              text = xlsxModule.utils.format_cell(cell) ?? '';
            } catch {
              text = cell.v !== undefined && cell.v !== null ? String(cell.v) : '';
            }
          }
        }

        const span = mergeStartMap.get(coordKey);
        rowCells.push({
          text,
          r,
          c,
          addr,
          isNumeric,
          rowSpan: span?.rowSpan,
          colSpan: span?.colSpan,
        });
      }
      rows.push(rowCells);
    }

    return {
      name,
      colLabels,
      startRow: range.s.r,
      startCol: range.s.c,
      rows,
      totalRows,
      totalCols,
    };
  }, [workbook, xlsxModule, sheetNames, activeSheetIdx, rowLimit, isEditing, pendingEdits, extraRowsBySheet]);

  const filteredRowEntries = useMemo<Array<{ rowNum: number; cells: ParsedCell[] }>>(() => {
    if (!parsedSheet) return [];
    const q = filterQuery.trim().toLowerCase();
    const entries = parsedSheet.rows.map((cells, idx) => ({ rowNum: idx + 1, cells }));
    if (!q) return entries;
    return entries
      .filter((entry) => entry.cells.some((c) => c.text.toLowerCase().includes(q)))
      .map((entry) => ({
        rowNum: entry.rowNum,
        cells: entry.cells.map(
          (c): ParsedCell => ({
            text: c.text,
            r: c.r,
            c: c.c,
            addr: c.addr,
            isNumeric: c.isNumeric,
          })
        ),
      }));
  }, [parsedSheet, filterQuery]);

  const handleCellChange = (cell: ParsedCell, nextVal: string, originalText: string) => {
    if (!parsedSheet) return;
    const key = `${parsedSheet.name}!${cell.addr}`;
    setPendingEdits((prev) => {
      const next = new Map(prev);
      const existing = next.get(key);
      const baseline = existing ? existing.before : originalText;
      if (nextVal === baseline) {
        next.delete(key);
      } else {
        next.set(key, {
          sheetName: parsedSheet.name,
          sheetIndex: activeSheetIdx + 1,
          r: cell.r,
          c: cell.c,
          addr: cell.addr,
          before: baseline,
          after: nextVal,
        });
      }
      return next;
    });
  };

  const handleSaveWorkbook = async () => {
    if (!workbook || !xlsxModule || !onSaveEdit || pendingEdits.size === 0) return;

    // Clone workbook from raw bytes so we mutate cleanly
    const wbCopy = xlsxModule.read(data.slice(0), {
      type: 'array',
      cellDates: true,
      cellNF: true,
    });

    const changes: DocumentChangeItem[] = [];

    for (const edit of pendingEdits.values()) {
      const ws = wbCopy.Sheets[edit.sheetName];
      if (!ws) continue;

      const trimmed = edit.after.trim();
      const asNum = Number(trimmed);
      if (trimmed === '') {
        delete ws[edit.addr];
      } else if (!Number.isNaN(asNum) && trimmed !== '') {
        ws[edit.addr] = { t: 'n', v: asNum };
      } else {
        ws[edit.addr] = { t: 's', v: edit.after };
      }

      // Expand sheet !ref if edited cell is outside current bounds
      const prevRef = ws['!ref']
        ? xlsxModule.utils.decode_range(ws['!ref'])
        : { s: { r: 0, c: 0 }, e: { r: 0, c: 0 } };
      prevRef.s.r = Math.min(prevRef.s.r, edit.r);
      prevRef.s.c = Math.min(prevRef.s.c, edit.c);
      prevRef.e.r = Math.max(prevRef.e.r, edit.r);
      prevRef.e.c = Math.max(prevRef.e.c, edit.c);
      ws['!ref'] = xlsxModule.utils.encode_range(prevRef);

      changes.push({
        target: `${edit.sheetName}!${edit.addr}`,
        before: edit.before,
        after: edit.after,
        pageOrSheet: edit.sheetIndex,
      });
    }

    const outBuffer = xlsxModule.write(wbCopy, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
    const baseWithoutExt = (fileName || 'workbook').replace(/\.(xlsx|xls|csv)$/i, '');
    const outFileName = `${baseWithoutExt}.xlsx`;

    await onSaveEdit({
      blob: new Blob([outBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      fileName: outFileName,
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      summary:
        editSummary.trim() ||
        `Updated ${changes.length} cell${changes.length === 1 ? '' : 's'} across spreadsheet`,
      changes,
      pages: wbCopy.SheetNames.length,
    });
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-stone-400 font-mono text-xs bg-stone-100 dark:bg-stone-900">
        <Loader2 className="w-6 h-6 animate-spin text-[#46565C]" />
        <span>Parsing spreadsheet workbook...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2 bg-stone-100 dark:bg-stone-900">
        <AlertCircle className="w-9 h-9 text-red-500" />
        <div className="font-serif text-sm font-bold text-[#1F2426] dark:text-white">
          Unable to open spreadsheet
        </div>
        <p className="font-mono text-xs text-stone-400 max-w-md">{error}</p>
      </div>
    );
  }

  const fontSizePx = Math.round(12 * (zoom / 100) * 10) / 10;

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-stone-100 dark:bg-stone-900 select-text">
      {/* Top Spreadsheet Info, Filter & Edit Bar */}
      <div className="px-3 py-1.5 bg-white/95 dark:bg-[#1A1F22]/95 border-b border-stone-200/70 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 font-mono text-[11px] text-stone-600 dark:text-stone-300">
          <Table2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="font-bold text-[#1F2426] dark:text-white">
            {parsedSheet?.name || 'Sheet 1'}
          </span>
          {parsedSheet && (
            <span className="text-stone-400">
              &middot; {parsedSheet.totalRows.toLocaleString()} rows &times; {parsedSheet.totalCols} cols
            </span>
          )}
          {highlightMap.size > 0 && !isEditing && (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
              &middot; <Sparkles className="w-3 h-3" /> {highlightMap.size} tracked cell edit
              {highlightMap.size === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {!isEditing ? (
            <>
              <div className="relative flex items-center">
                <Search className="w-3 h-3 text-stone-400 absolute left-2 pointer-events-none" />
                <input
                  type="text"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Filter rows..."
                  className="pl-6 pr-2.5 py-1 rounded-md bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-[11px] text-[#1F2426] dark:text-white placeholder:text-stone-400 outline-none focus:border-emerald-600 w-32 sm:w-44"
                />
              </div>

              {onSaveEdit && (
                <button
                  type="button"
                  onClick={() => onToggleEdit?.(true)}
                  className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <PenLine className="w-3 h-3" />
                  <span>Edit Cells</span>
                </button>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              {parsedSheet && (
                <button
                  type="button"
                  onClick={() =>
                    setExtraRowsBySheet((prev) => ({
                      ...prev,
                      [parsedSheet.name]: (prev[parsedSheet.name] || 0) + 1,
                    }))
                  }
                  className="px-2 py-1 rounded-md bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700 font-mono text-[10px] font-semibold text-[#1F2426] dark:text-white flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Row</span>
                </button>
              )}
              <span className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                {pendingEdits.size} cell{pendingEdits.size === 1 ? '' : 's'} modified
              </span>
              <input
                type="text"
                value={editSummary}
                onChange={(e) => setEditSummary(e.target.value)}
                placeholder="Summary of edits..."
                className="px-2.5 py-1 rounded-md bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-[11px] text-[#1F2426] dark:text-white placeholder:text-stone-400 outline-none focus:border-emerald-600 w-40 sm:w-52"
              />
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => onToggleEdit?.(false)}
                className="px-2.5 py-1 rounded-md border border-stone-300 dark:border-stone-700 font-mono text-[10px] font-semibold text-stone-600 dark:text-stone-300 flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                disabled={savingEdit || pendingEdits.size === 0}
                onClick={handleSaveWorkbook}
                className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-mono text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                {savingEdit ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                <span>Save Workbook</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid Area */}
      <div className="flex-1 min-h-0 overflow-auto bg-white dark:bg-[#161B1D]">
        {!parsedSheet || parsedSheet.totalRows === 0 || parsedSheet.totalCols === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center font-mono text-xs text-stone-400">
            This worksheet is empty.
          </div>
        ) : filteredRowEntries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center font-mono text-xs text-stone-400">
            No rows match &ldquo;{filterQuery}&rdquo;.
          </div>
        ) : (
          <div className="min-w-full inline-block align-middle">
            <table
              style={{ fontSize: `${fontSizePx}px` }}
              className="border-collapse font-mono text-[#1F2426] dark:text-stone-200 min-w-full"
            >
              <thead className="sticky top-0 z-10 bg-stone-100 dark:bg-[#20272B] shadow-2xs">
                <tr>
                  <th className="sticky left-0 z-20 w-12 bg-stone-200/90 dark:bg-[#262E33] border-b border-r border-stone-300 dark:border-stone-700 px-2 py-1.5 text-center text-[10px] font-bold text-stone-500 select-none">
                    #
                  </th>
                  {parsedSheet.colLabels.map((col) => (
                    <th
                      key={col}
                      className="border-b border-r border-stone-300/80 dark:border-stone-700 px-3 py-1.5 text-center text-[10px] font-bold text-stone-600 dark:text-stone-300 min-w-[104px] select-none"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredRowEntries.map(({ rowNum, cells }) => {
                  const isHeaderRow = rowNum === 1 && !filterQuery.trim();
                  return (
                    <tr
                      key={rowNum}
                      className={`hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 ${
                        isHeaderRow ? 'bg-stone-50/90 dark:bg-stone-800/50 font-semibold' : ''
                      }`}
                    >
                      <td className="sticky left-0 z-5 bg-stone-100/95 dark:bg-[#20272B] border-b border-r border-stone-200 dark:border-stone-800 px-2 py-1 text-right text-[10px] text-stone-400 select-none">
                        {rowNum}
                      </td>
                      {cells.map((cell, cIdx) => {
                        if (cell.hidden) return null;
                        const cellKey = `${parsedSheet.name}!${cell.addr}`;
                        const pending = pendingEdits.get(cellKey);
                        const hl = showHighlights ? highlightMap.get(cellKey) : undefined;
                        const isCellActive = isEditing && activeEditCellKey === cellKey;

                        // Read baseline value directly from workbook sheet for accurate diffing
                        let originalValue = cell.text;
                        if (pending) {
                          originalValue = pending.before;
                        }

                        return (
                          <td
                            key={cIdx}
                            rowSpan={cell.rowSpan}
                            colSpan={cell.colSpan}
                            onClick={() => {
                              if (isEditing) setActiveEditCellKey(cellKey);
                            }}
                            title={
                              pending
                                ? `Unsaved edit: "${pending.before}" → "${pending.after}"`
                                : hl
                                ? `Edited by ${hl.authorName} (v${hl.versionNumber}): "${hl.before || 'empty'}" → "${hl.after || ''}"`
                                : isEditing
                                ? `Click to edit ${cell.addr}`
                                : undefined
                            }
                            style={
                              hl && !pending
                                ? { backgroundColor: hl.palette.tintHex }
                                : undefined
                            }
                            className={`relative border-b border-r border-stone-200/80 dark:border-stone-800 align-top max-w-[320px] ${
                              isEditing ? 'cursor-text' : ''
                            } ${
                              pending
                                ? 'bg-amber-500/15 ring-1 ring-inset ring-amber-500'
                                : ''
                            } ${cell.isNumeric ? 'text-right tabular-nums' : 'text-left'}`}
                          >
                            {/* Contributor corner highlight indicator */}
                            {hl && !pending && (
                              <span
                                style={{
                                  borderTopColor: hl.palette.hex,
                                  borderRightColor: hl.palette.hex,
                                }}
                                className="absolute top-0 right-0 w-0 h-0 border-t-[7px] border-r-[7px] border-l-[7px] border-b-[7px] border-l-transparent border-b-transparent pointer-events-none"
                              />
                            )}

                            {isCellActive ? (
                              <input
                                autoFocus
                                type="text"
                                value={cell.text}
                                onChange={(e) => handleCellChange(cell, e.target.value, originalValue)}
                                onBlur={() => setActiveEditCellKey(null)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === 'Escape') {
                                    setActiveEditCellKey(null);
                                  }
                                }}
                                className="w-full px-2.5 py-1.5 bg-white dark:bg-stone-900 text-[#1F2426] dark:text-white outline-none ring-2 ring-emerald-500 font-mono text-[1em]"
                              />
                            ) : (
                              <div className="px-2.5 py-1.5 whitespace-pre-wrap break-words min-h-[26px]">
                                {cell.text}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {parsedSheet.totalRows > rowLimit && !filterQuery.trim() && (
              <div className="p-4 text-center border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900">
                <button
                  type="button"
                  onClick={() => setRowLimit((prev) => prev + ROW_BATCH_SIZE)}
                  className="px-4 py-1.5 rounded-lg bg-[#46565C] hover:bg-[#38464B] text-white font-mono text-xs font-semibold transition-colors shadow-xs"
                >
                  Load more rows ({rowLimit.toLocaleString()} of {parsedSheet.totalRows.toLocaleString()} shown)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Excel-style Sheet Tabs */}
      {sheetNames.length > 0 && (
        <div className="px-3 py-1.5 bg-stone-100 dark:bg-[#1A1F22] border-t border-stone-200 dark:border-stone-800 flex items-center gap-1.5 overflow-x-auto shrink-0">
          <span className="font-mono text-[10px] uppercase tracking-wider text-stone-400 font-semibold mr-1 shrink-0">
            Sheets:
          </span>
          {sheetNames.map((name, idx) => {
            const active = idx === activeSheetIdx;
            return (
              <button
                key={`${name}-${idx}`}
                type="button"
                onClick={() => onPageChange?.(idx + 1)}
                className={`px-3 py-1 rounded-md font-mono text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700 hover:border-emerald-500/50'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
