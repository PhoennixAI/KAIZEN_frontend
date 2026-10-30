'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Loader2, AlertCircle, Download, FileText } from 'lucide-react';
import { hasOleCompoundSignature, hasZipSignature } from './fileTypeUtils';

interface DocxDocumentRendererProps {
  data: ArrayBuffer;
  fileName?: string;
  downloadUrl?: string | null;
  currentPage: number;
  zoom: number;
  onPageCountChange?: (pages: number) => void;
}

export function DocxDocumentRenderer({
  data,
  fileName,
  downloadUrl,
  currentPage,
  zoom,
  onPageCountChange,
}: DocxDocumentRendererProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const docxHostRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLegacyBinaryDoc, setIsLegacyBinaryDoc] = useState(false);
  const [pageCount, setPageCount] = useState(1);
  const [showAllPages, setShowAllPages] = useState(false);
  const [stageWidth, setStageWidth] = useState(820);

  // Measure available width so 816px Word pages fit responsively
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const w = Math.floor(el.getBoundingClientRect().width);
      if (w > 0) setStageWidth(w);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Parse and render DOCX via docx-preview
  useEffect(() => {
    let cancelled = false;
    const host = docxHostRef.current;
    if (!host) return;

    setLoading(true);
    setError(null);
    setIsLegacyBinaryDoc(false);
    host.innerHTML = '';

    if (hasOleCompoundSignature(data) || !hasZipSignature(data)) {
      setIsLegacyBinaryDoc(true);
      setLoading(false);
      onPageCountChange?.(1);
      return;
    }

    async function renderWord() {
      if (!host) return;
      try {
        const { renderAsync } = await import('docx-preview');
        if (cancelled) return;

        await renderAsync(data.slice(0), host, undefined, {
          className: 'kaizen-docx',
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          ignoreFonts: false,
          breakPages: true,
          ignoreLastRenderedPageBreak: false,
          useBase64URL: true,
          renderHeaders: true,
          renderFooters: true,
          renderFootnotes: true,
          renderEndnotes: true,
        });

        if (cancelled) return;

        const sections = host.querySelectorAll('section.kaizen-docx');
        const total = Math.max(1, sections.length);
        setPageCount(total);
        onPageCountChange?.(total);
        setLoading(false);
      } catch (err: unknown) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Could not render Word document.';
          setError(msg);
          setLoading(false);
        }
      }
    }

    renderWord();

    return () => {
      cancelled = true;
    };
  }, [data, onPageCountChange]);

  // Isolate or scroll to currentPage when page changes
  useEffect(() => {
    const host = docxHostRef.current;
    if (!host || loading || isLegacyBinaryDoc) return;

    const sections = Array.from(host.querySelectorAll<HTMLElement>('section.kaizen-docx'));
    if (sections.length === 0) return;

    const safeIdx = Math.max(0, Math.min(currentPage - 1, sections.length - 1));

    if (!showAllPages && sections.length > 1) {
      sections.forEach((sec, idx) => {
        sec.style.display = idx === safeIdx ? 'block' : 'none';
      });
      stageRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } else {
      sections.forEach((sec) => {
        sec.style.display = 'block';
      });
      const target = sections[safeIdx];
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [currentPage, showAllPages, loading, isLegacyBinaryDoc]);

  if (isLegacyBinaryDoc) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3 bg-stone-100 dark:bg-stone-900">
        <div className="w-12 h-12 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
          <FileText className="w-6 h-6" />
        </div>
        <div className="font-serif text-base font-bold text-[#1F2426] dark:text-white">
          {fileName || 'Legacy Word Document (.doc)'}
        </div>
        <p className="font-mono text-xs text-stone-500 dark:text-stone-400 max-w-md leading-relaxed">
          This file uses the legacy Office 97–2003 binary <code>.doc</code> format. Save as <code>.docx</code> for full in-browser page rendering, or download the original file below.
        </p>
        {downloadUrl && (
          <a
            href={downloadUrl}
            download={fileName || 'document.doc'}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#46565C] hover:bg-[#38464B] text-white font-mono text-xs font-semibold transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Original File</span>
          </a>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2 bg-stone-100 dark:bg-stone-900">
        <AlertCircle className="w-9 h-9 text-red-500" />
        <div className="font-serif text-sm font-bold text-[#1F2426] dark:text-white">
          Unable to preview Word document
        </div>
        <p className="font-mono text-xs text-stone-400 max-w-md">{error}</p>
      </div>
    );
  }

  // Standard US Letter / A4 docx width is ~816px; scale down gracefully if viewport is narrower
  const baseDocWidth = 820;
  const fitRatio = Math.min(1, Math.max(0.45, (stageWidth - 32) / baseDocWidth));
  const scale = Math.round(fitRatio * (zoom / 100) * 1000) / 1000;

  return (
    <div className="w-full h-full flex flex-col min-h-0 relative bg-stone-100 dark:bg-stone-900">
      {/* Scoped overrides for docx-preview wrapper so it matches Kaizen styling cleanly */}
      <style>{`
        .kaizen-docx-host .kaizen-docx-wrapper {
          background: transparent !important;
          padding: 12px 0 !important;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
        }
        .kaizen-docx-host section.kaizen-docx {
          box-shadow: 0 10px 30px -8px rgba(0, 0, 0, 0.14), 0 0 1px rgba(0, 0, 0, 0.12) !important;
          border-radius: 10px;
          margin-bottom: 0 !important;
          background: #ffffff !important;
          color: #1F2426 !important;
        }
      `}</style>

      {pageCount > 1 && !loading && (
        <div className="absolute top-2.5 left-2.5 z-10">
          <button
            type="button"
            onClick={() => setShowAllPages((v) => !v)}
            className={`px-2.5 py-1 rounded-lg backdrop-blur-xs border shadow-xs font-mono text-[10px] font-semibold transition-colors ${
              showAllPages
                ? 'bg-[#46565C] text-white border-[#46565C]'
                : 'bg-white/90 dark:bg-stone-800/90 text-stone-600 dark:text-stone-300 border-stone-200/80 dark:border-stone-700'
            }`}
          >
            {showAllPages ? 'Continuous Pages' : 'Single Page'}
          </button>
        </div>
      )}

      <div
        ref={stageRef}
        className="flex-1 w-full h-full min-h-0 overflow-auto p-3 sm:p-4 flex flex-col items-center select-text"
      >
        {loading && (
          <div className="my-auto flex flex-col items-center gap-2 text-stone-400 font-mono text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-[#46565C]" />
            <span>Formatting Word document...</span>
          </div>
        )}

        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
          }}
          className={`kaizen-docx-host transition-transform duration-150 ${loading ? 'opacity-0 h-0 overflow-hidden' : 'opacity-100'}`}
        >
          <div ref={docxHostRef} />
        </div>
      </div>
    </div>
  );
}

