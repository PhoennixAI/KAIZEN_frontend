'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Hash, Search, WrapText, AlignLeft } from 'lucide-react';

interface TextDocumentRendererProps {
  data: ArrayBuffer;
  fileName?: string;
  currentPage: number;
  zoom: number;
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
  onPageCountChange,
}: TextDocumentRendererProps) {
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [wrapLines, setWrapLines] = useState(true);
  const [useMonoFont, setUseMonoFont] = useState(true);
  const [continuousMode, setContinuousMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const decodedText = useMemo(() => {
    try {
      return new TextDecoder('utf-8', { fatal: false }).decode(data);
    } catch {
      return '';
    }
  }, [data]);

  const allLines = useMemo(() => {
    const normalized = decodedText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    return normalized.split('\n');
  }, [decodedText]);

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

  const safePage = Math.max(1, Math.min(currentPage, totalPages));
  const startLineIdx = continuousMode ? 0 : (safePage - 1) * LINES_PER_PAGE;
  const visibleLines = useMemo(() => {
    if (continuousMode) return allLines;
    return allLines.slice(startLineIdx, startLineIdx + LINES_PER_PAGE);
  }, [allLines, continuousMode, startLineIdx]);

  const fontSizePx = Math.round(13 * (zoom / 100) * 10) / 10;

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-stone-100 dark:bg-stone-900">
      {/* Sub-toolbar for TXT controls */}
      <div className="px-3 py-1.5 bg-white/95 dark:bg-[#1A1F22]/95 border-b border-stone-200/70 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 font-mono text-[11px] text-stone-500 dark:text-stone-400">
          <span>{allLines.length.toLocaleString()} lines</span>
          <span>&middot;</span>
          <span>{wordCount.toLocaleString()} words</span>
          <span>&middot;</span>
          <span>{decodedText.length.toLocaleString()} chars</span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Search input */}
          <div className="relative flex items-center">
            <Search className="w-3 h-3 text-stone-400 absolute left-2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find text..."
              className="pl-6 pr-2 py-1 rounded-md bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-[11px] text-[#1F2426] dark:text-white placeholder:text-stone-400 outline-none focus:border-[#46565C] w-32 sm:w-44"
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
              title="Toggle continuous scroll vs paginated view"
            >
              {continuousMode ? 'All Lines' : 'Paged'}
            </button>
          )}
        </div>
      </div>

      {/* Document Page Sheet */}
      <div className="flex-1 min-h-0 overflow-auto p-3 sm:p-6 flex justify-center">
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
                return (
                  <div
                    key={lineNumber}
                    className="flex items-start hover:bg-stone-50 dark:hover:bg-stone-800/40 rounded px-1 -mx-1"
                  >
                    {showLineNumbers && (
                      <span className="w-10 shrink-0 pr-3 text-right select-none text-stone-400 dark:text-stone-600 font-mono text-[0.85em] pt-0.5">
                        {lineNumber}
                      </span>
                    )}
                    <span className="flex-1 min-w-0">
                      {renderHighlightedLine(line, searchQuery)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

