'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, AlertCircle, Search, Table2 } from 'lucide-react';
import type { WorkBook } from 'xlsx';

interface SpreadsheetDocumentRendererProps {
  data: ArrayBuffer;
  currentPage: number;
  zoom: number;
  onPageCountChange?: (sheets: number) => void;
  onPageChange?: (sheetNumber: number) => void;
}

interface ParsedCell {
  text: string;
  rowSpan?: number;
  colSpan?: number;
  hidden?: boolean;
  isNumeric?: boolean;
}

interface ParsedSheet {
  name: string;
  colLabels: string[];
  rows: ParsedCell[][];
  totalRows: number;
  totalCols: number;
}

const INITIAL_ROW_LIMIT = 400;
const ROW_BATCH_SIZE = 400;

export function SpreadsheetDocumentRenderer({
  data,
  currentPage,
  zoom,
  onPageCountChange,
  onPageChange,
}: SpreadsheetDocumentRendererProps) {
  const [workbook, setWorkbook] = useState<WorkBook | null>(null);
  const [xlsxModule, setXlsxModule] = useState<typeof import('xlsx') | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState('');
  const [rowLimit, setRowLimit] = useState(INITIAL_ROW_LIMIT);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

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

  const sheetNames = useMemo(() => workbook?.SheetNames || [], [workbook]);
  const activeSheetIdx = Math.max(0, Math.min(currentPage - 1, Math.max(0, sheetNames.length - 1)));

  // Reset row limit when switching sheets
  useEffect(() => {
    setRowLimit(INITIAL_ROW_LIMIT);
  }, [activeSheetIdx]);

  const parsedSheet: ParsedSheet | null = useMemo(() => {
    if (!workbook || !xlsxModule || sheetNames.length === 0) return null;
    const name = sheetNames[activeSheetIdx];
    const sheet = workbook.Sheets[name];
    if (!sheet) {
      return { name, colLabels: [], rows: [], totalRows: 0, totalCols: 0 };
    }

    const ref = sheet['!ref'];
    if (!ref) {
      return { name, colLabels: [], rows: [], totalRows: 0, totalCols: 0 };
    }

    const range = xlsxModule.utils.decode_range(ref);
    const totalRows = Math.max(0, range.e.r - range.s.r + 1);
    const totalCols = Math.min(100, Math.max(0, range.e.c - range.s.c + 1));

    const colLabels = Array.from({ length: totalCols }, (_, c) =>
      xlsxModule.utils.encode_col(range.s.c + c)
    );

    // Map merged cell regions
    const mergeStartMap = new Map<string, { rowSpan: number; colSpan: number }>();
    const mergedCoveredSet = new Set<string>();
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

    const effectiveRows = Math.min(totalRows, rowLimit);
    const rows: ParsedCell[][] = [];

    for (let rOffset = 0; rOffset < effectiveRows; rOffset++) {
      const r = range.s.r + rOffset;
      const rowCells: ParsedCell[] = [];
      for (let cOffset = 0; cOffset < totalCols; cOffset++) {
        const c = range.s.c + cOffset;
        const key = `${r}:${c}`;
        if (mergedCoveredSet.has(key)) {
          rowCells.push({ text: '', hidden: true });
          continue;
        }
        const addr = xlsxModule.utils.encode_cell({ r, c });
        const cell = sheet[addr];
        let text = '';
        let isNumeric = false;
        if (cell !== undefined && cell !== null) {
          isNumeric = cell.t === 'n';
          try {
            text = xlsxModule.utils.format_cell(cell) ?? '';
          } catch {
            text = cell.v !== undefined && cell.v !== null ? String(cell.v) : '';
          }
        }
        const span = mergeStartMap.get(key);
        rowCells.push({
          text,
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
      rows,
      totalRows,
      totalCols,
    };
  }, [workbook, xlsxModule, sheetNames, activeSheetIdx, rowLimit]);

  const filteredRowEntries = useMemo<Array<{ rowNum: number; cells: ParsedCell[] }>>(() => {
    if (!parsedSheet) return [];
    const q = filterQuery.trim().toLowerCase();
    const entries = parsedSheet.rows.map((cells, idx) => ({ rowNum: idx + 1, cells }));
    if (!q) return entries;
    // Disable merge spans when filtering rows so table alignment remains intact
    return entries
      .filter((entry) => entry.cells.some((c) => c.text.toLowerCase().includes(q)))
      .map((entry) => ({
        rowNum: entry.rowNum,
        cells: entry.cells.map((c): ParsedCell => ({ text: c.text, isNumeric: c.isNumeric })),
      }));
  }, [parsedSheet, filterQuery]);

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
      {/* Top Spreadsheet Info & Filter Bar */}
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
        </div>

        <div className="relative flex items-center">
          <Search className="w-3 h-3 text-stone-400 absolute left-2 pointer-events-none" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter rows..."
            className="pl-6 pr-2.5 py-1 rounded-md bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-[11px] text-[#1F2426] dark:text-white placeholder:text-stone-400 outline-none focus:border-emerald-600 w-36 sm:w-52"
          />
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
                      className="border-b border-r border-stone-300/80 dark:border-stone-700 px-3 py-1.5 text-center text-[10px] font-bold text-stone-600 dark:text-stone-300 min-w-[96px] select-none"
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
                        return (
                          <td
                            key={cIdx}
                            rowSpan={cell.rowSpan}
                            colSpan={cell.colSpan}
                            className={`border-b border-r border-stone-200/80 dark:border-stone-800 px-2.5 py-1.5 align-top whitespace-pre-wrap break-words max-w-[320px] ${
                              cell.isNumeric ? 'text-right tabular-nums' : 'text-left'
                            }`}
                          >
                            {cell.text}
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
