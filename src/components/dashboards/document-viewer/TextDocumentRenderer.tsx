'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Hash,
  Search,
  WrapText,
  AlignLeft,
  PenLine,
  Save,
  X,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  buildTargetHighlightMap,
  DocumentChangeItem,
  DocumentRevision,
} from './contributorColors';

export interface SaveDocumentEditPayload {
  blob?: Blob;
  fileName?: string;
  mimeType?: string;
  previewContent?: string;
  summary: string;
  changes: DocumentChangeItem[];
  pages?: number;
}

interface TextDocumentRendererProps {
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
  onPageCountChange?: (pages: number) => void;
  onPageChange?: (page: number) => void;
}

const LINES_PER_PAGE = 55;

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedLine(line: string, query: string): React.ReactNode {
  if (!query.trim()) return line || '\u00A0';
  const regex = new RegExp(`(${escapeRegExp(query.trim())})`, 'gi');
  const parts = line.split(regex);
  if (parts.length <= 1) return line || '\u00A0';
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark
        key={idx}
        className="bg-amber-300/80 dark:bg-amber-500/40 text-[#1F2426] dark:text-white rounded px-0.5"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export function TextDocumentRenderer({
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
}: TextDocumentRendererProps) {
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [wrapLines, setWrapLines] = useState(true);
  const [useMonoFont, setUseMonoFont] = useState(true);
  const [continuousMode, setContinuousMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [draftText, setDraftText] = useState('');
  const [editSummary, setEditSummary] = useState('');

  const decodedText = useMemo(() => {
    try {
      return new TextDecoder('utf-8', { fatal: false })
        .decode(data)
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n');
    } catch {
      return '';
    }
  }, [data]);

  useEffect(() => {
    setDraftText(decodedText);
    setEditSummary('');
  }, [decodedText, isEditing]);

  const allLines = useMemo(() => decodedText.split('\n'), [decodedText]);

  const highlightMap = useMemo(() => buildTargetHighlightMap(revisions), [revisions]);

  const wordCount = useMemo(() => {
    const trimmed = decodedText.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [decodedText]);

  const totalPages = Math.max(1, Math.ceil(allLines.length / LINES_PER_PAGE));

  useEffect(() => {
    onPageCountChange?.(totalPages);
  }, [totalPages, onPageCountChange]);

  const matchCount = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return 0;
    const matches = decodedText.match(new RegExp(escapeRegExp(q), 'gi'));
    return matches ? matches.length : 0;
  }, [decodedText, searchQuery]);

  const pendingChanges = useMemo<DocumentChangeItem[]>(() => {
    if (!isEditing) return [];
    const normalizedDraft = draftText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    if (normalizedDraft === decodedText) return [];
    const nextLines = normalizedDraft.split('\n');
    const maxLen = Math.max(allLines.length, nextLines.length);
    const diffs: DocumentChangeItem[] = [];

    for (let i = 0; i < maxLen; i += 1) {
      const prevLine = allLines[i] ?? '';
      const nextLine = nextLines[i] ?? '';
      if (prevLine !== nextLine) {
        const lineNum = i + 1;
        diffs.push({
          target: `Line ${lineNum}`,
          before: prevLine,
          after: nextLine,
          pageOrSheet: Math.max(1, Math.ceil(lineNum / LINES_PER_PAGE)),
        });
        if (diffs.length >= 120) break;
      }
    }
    return diffs;
  }, [isEditing, draftText, decodedText, allLines]);

  const handleSave = async () => {
    if (!onSaveEdit || pendingChanges.length === 0) return;
    const normalizedDraft = draftText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const nextLines = normalizedDraft.split('\n');
    const nextPages = Math.max(1, Math.ceil(nextLines.length / LINES_PER_PAGE));
    const encoded = new TextEncoder().encode(normalizedDraft);
    const baseName = fileName
      ? fileName.endsWith('.txt') || fileName.endsWith('.md')
        ? fileName
        : `${fileName}.txt`
      : 'document.txt';

    await onSaveEdit({
      blob: new Blob([encoded], { type: 'text/plain;charset=utf-8' }),
      fileName: baseName,
      mimeType: 'text/plain',
      summary:
        editSummary.trim() ||
        `Edited ${pendingChanges.length} line${pendingChanges.length === 1 ? '' : 's'} in text document`,
      changes: pendingChanges,
      pages: nextPages,
    });
  };

  const safePage = Math.max(1, Math.min(currentPage, totalPages));
  const startLineIdx = continuousMode ? 0 : (safePage - 1) * LINES_PER_PAGE;
  const visibleLines = useMemo(() => {
    if (continuousMode) return allLines;
    return allLines.slice(startLineIdx, startLineIdx + LINES_PER_PAGE);
  }, [allLines, continuousMode, startLineIdx]);

  const fontSizePx = Math.round(13 * (zoom / 100) * 10) / 10;

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-stone-100 dark:bg-stone-900">
      {/* Sub-toolbar for TXT controls & Edit Bar */}
      <div className="px-3 py-1.5 bg-white/95 dark:bg-[#1A1F22]/95 border-b border-stone-200/70 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 font-mono text-[11px] text-stone-500 dark:text-stone-400">
          <span>{allLines.length.toLocaleString()} lines</span>
          <span>&middot;</span>
          <span>{wordCount.toLocaleString()} words</span>
          {highlightMap.size > 0 && !isEditing && (
            <>
              <span>&middot;</span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                <Sparkles className="w-3 h-3" />
                {highlightMap.size} tracked line edit{highlightMap.size === 1 ? '' : 's'}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {!isEditing ? (
            <>
              {/* Search input */}
              <div className="relative flex items-center">
                <Search className="w-3 h-3 text-stone-400 absolute left-2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find text..."
                  className="pl-6 pr-2 py-1 rounded-md bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-[11px] text-[#1F2426] dark:text-white placeholder:text-stone-400 outline-none focus:border-[#46565C] w-28 sm:w-40"
                />
                {searchQuery.trim() && (
                  <span className="ml-1.5 font-mono text-[10px] text-stone-500">
                    {matchCount} {matchCount === 1 ? 'hit' : 'hits'}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowLineNumbers((v) => !v)}
                className={`px-2 py-1 rounded-md font-mono text-[10px] font-semibold flex items-center gap-1 border transition-colors ${
                  showLineNumbers
                    ? 'bg-[#46565C] text-white border-[#46565C]'
                    : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                }`}
                title="Toggle line numbers"
              >
                <Hash className="w-3 h-3" />
                <span className="hidden sm:inline">Lines</span>
              </button>

              <button
                type="button"
                onClick={() => setWrapLines((v) => !v)}
                className={`px-2 py-1 rounded-md font-mono text-[10px] font-semibold flex items-center gap-1 border transition-colors ${
                  wrapLines
                    ? 'bg-[#46565C] text-white border-[#46565C]'
                    : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                }`}
                title="Toggle word wrap"
              >
                <WrapText className="w-3 h-3" />
                <span className="hidden sm:inline">Wrap</span>
              </button>

              <button
                type="button"
                onClick={() => setUseMonoFont((v) => !v)}
                className="px-2 py-1 rounded-md font-mono text-[10px] font-semibold flex items-center gap-1 border bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-stone-400 transition-colors"
                title="Switch between Monospace and Serif font"
              >
                <AlignLeft className="w-3 h-3" />
                <span>{useMonoFont ? 'Mono' : 'Serif'}</span>
              </button>

              {totalPages > 1 && (
                <button
                  type="button"
                  onClick={() => setContinuousMode((v) => !v)}
                  className={`px-2 py-1 rounded-md font-mono text-[10px] font-semibold border transition-colors ${
                    continuousMode
                      ? 'bg-[#46565C] text-white border-[#46565C]'
                      : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                  }`}
                >
                  {continuousMode ? 'All Lines' : 'Paged'}
                </button>
              )}

              {onSaveEdit && (
                <button
                  type="button"
                  onClick={() => onToggleEdit?.(true)}
                  className="px-2.5 py-1 rounded-md font-mono text-[10px] font-semibold flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                >
                  <PenLine className="w-3 h-3" />
                  <span>Edit Text</span>
                </button>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                {pendingChanges.length} line{pendingChanges.length === 1 ? '' : 's'} modified
              </span>
              <input
                type="text"
                value={editSummary}
                onChange={(e) => setEditSummary(e.target.value)}
                placeholder="Summary of changes (optional)..."
                className="px-2.5 py-1 rounded-md bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-[11px] text-[#1F2426] dark:text-white placeholder:text-stone-400 outline-none focus:border-emerald-600 w-44 sm:w-56"
              />
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => onToggleEdit?.(false)}
                className="px-2.5 py-1 rounded-md border border-stone-300 dark:border-stone-700 font-mono text-[10px] font-semibold text-stone-600 dark:text-stone-300 flex items-center gap-1 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-3 h-3" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                disabled={savingEdit || pendingChanges.length === 0}
                onClick={handleSave}
                className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-mono text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                {savingEdit ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                <span>Save Version</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Document Page Sheet or Editor */}
      <div className="flex-1 min-h-0 overflow-auto p-3 sm:p-6 flex justify-center">
        {isEditing ? (
          <div className="w-full max-w-4xl bg-white dark:bg-[#1A1F22] rounded-2xl shadow-lg border-2 border-emerald-500/40 p-4 sm:p-6 flex flex-col min-h-full">
            <div className="pb-2 mb-3 border-b border-stone-200/70 dark:border-stone-800 flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Editing {fileName || 'Document'} &middot; Live Line Attribution Enabled
              </span>
              <span className="font-mono text-[10px] text-stone-400">
                Press Save Version to record changes
              </span>
            </div>
            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              style={{ fontSize: `${fontSizePx}px` }}
              className={`flex-1 w-full min-h-[380px] bg-stone-50/70 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 rounded-xl p-4 leading-relaxed text-[#1F2426] dark:text-stone-100 outline-none focus:border-emerald-600 resize-none ${
                useMonoFont ? 'font-mono' : 'font-serif'
              }`}
            />
          </div>
        ) : (
          <div className="w-full max-w-4xl bg-white dark:bg-[#1A1F22] rounded-2xl shadow-lg border border-stone-200/80 dark:border-stone-800 p-5 sm:p-8 h-fit min-h-full select-text">
            {fileName && (
              <div className="pb-3 mb-4 border-b border-stone-200/70 dark:border-stone-800 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-stone-500 dark:text-stone-400 truncate">
                  {fileName}
                </span>
                {!continuousMode && (
                  <span className="font-mono text-[10px] text-stone-400 shrink-0">
                    Page {safePage} of {totalPages}
                  </span>
                )}
              </div>
            )}

            {decodedText.length === 0 ? (
              <div className="py-16 text-center font-mono text-xs text-stone-400">
                This text file is empty (0 bytes).
              </div>
            ) : (
              <div
                style={{ fontSize: `${fontSizePx}px` }}
                className={`leading-relaxed text-[#1F2426] dark:text-stone-200 ${
                  useMonoFont ? 'font-mono' : 'font-serif'
                } ${wrapLines ? 'whitespace-pre-wrap break-words' : 'whitespace-pre overflow-x-auto'}`}
              >
                {visibleLines.map((line, idx) => {
                  const lineNumber = startLineIdx + idx + 1;
                  const hl = showHighlights ? highlightMap.get(`Line ${lineNumber}`) : undefined;

                  return (
                    <div
                      key={lineNumber}
                      title={
                        hl
                          ? `Edited by ${hl.authorName} (v${hl.versionNumber})${
                              hl.before ? `\nPrevious: "${hl.before}"` : ''
                            }`
                          : undefined
                      }
                      className={`group flex items-start rounded px-1.5 -mx-1.5 transition-colors relative ${
                        hl
                          ? `${hl.palette.softBgClass} border-l-3 ${hl.palette.borderClass} my-0.5 py-0.5`
                          : 'hover:bg-stone-50 dark:hover:bg-stone-800/40'
                      }`}
                    >
                      {showLineNumbers && (
                        <span className="w-10 shrink-0 pr-3 text-right select-none text-stone-400 dark:text-stone-600 font-mono text-[0.85em] pt-0.5">
                          {lineNumber}
                        </span>
                      )}
                      <span className="flex-1 min-w-0">
                        {renderHighlightedLine(line, searchQuery)}
                      </span>
                      {hl && (
                        <span
                          className={`ml-2 shrink-0 px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold ${hl.palette.badgeClass} opacity-85 group-hover:opacity-100`}
                        >
                          {hl.authorName.split(' ')[0]} &middot; v{hl.versionNumber}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
