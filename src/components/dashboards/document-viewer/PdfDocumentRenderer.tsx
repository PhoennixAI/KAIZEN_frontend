'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, AlertCircle, RotateCw, Upload, X, Sparkles } from 'lucide-react';
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import { DocumentRevision, getContributorPalette } from './contributorColors';

interface PdfDocumentRendererProps {
  data: ArrayBuffer;
  currentPage: number;
  zoom: number;
  revisions?: DocumentRevision[];
  showHighlights?: boolean;
  isEditing?: boolean;
  onToggleEdit?: (editing: boolean) => void;
  onRequestReplaceFile?: () => void;
  onPageCountChange?: (pages: number) => void;
}

export function PdfDocumentRenderer({
  data,
  currentPage,
  zoom,
  revisions = [],
  showHighlights = true,
  isEditing = false,
  onToggleEdit,
  onRequestReplaceFile,
  onPageCountChange,
}: PdfDocumentRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadingTaskRef = useRef<PDFDocumentLoadingTask | null>(null);
  const pdfDocRef = useRef<PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);

  const [docReady, setDocReady] = useState(false);
  const [pageRendering, setPageRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rotation, setRotation] = useState<number>(0);
  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  // Track container dimensions for responsive Fit scaling
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setContainerSize((prev) => {
        const w = Math.floor(rect.width);
        const h = Math.floor(rect.height);
        if (Math.abs(prev.width - w) < 2 && Math.abs(prev.height - h) < 2) return prev;
        return { width: w, height: h };
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Load PDF document once per ArrayBuffer
  useEffect(() => {
    let cancelled = false;
    setDocReady(false);
    setError(null);

    async function loadPdf() {
      try {
        const pdfjsLib = await import('pdfjs-dist');
        if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        }

        // Slice buffer so PDF.js worker transfer never detaches caller's ArrayBuffer
        const safeCopy = new Uint8Array(data.slice(0));
        const loadingTask = pdfjsLib.getDocument({
          data: safeCopy,
        });

        if (loadingTaskRef.current) {
          loadingTaskRef.current.destroy().catch(() => {});
        }
        loadingTaskRef.current = loadingTask;

        const pdfDoc = await loadingTask.promise;
        if (cancelled) {
          await loadingTask.destroy().catch(() => {});
          return;
        }

        pdfDocRef.current = pdfDoc;
        setDocReady(true);
        onPageCountChange?.(pdfDoc.numPages);
      } catch (err: unknown) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Unable to parse PDF file.';
          setError(msg);
        }
      }
    }

    loadPdf();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
        renderTaskRef.current = null;
      }
      pdfDocRef.current = null;
      if (loadingTaskRef.current) {
        loadingTaskRef.current.destroy().catch(() => {});
        loadingTaskRef.current = null;
      }
    };
  }, [data, onPageCountChange]);

  // Render active page when currentPage, zoom, rotation, or container size changes
  useEffect(() => {
    const pdfDoc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!docReady || !pdfDoc || !canvas) return;

    let cancelled = false;

    async function renderPage() {
      if (!pdfDoc || !canvas) return;

      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
        renderTaskRef.current = null;
      }

      setPageRendering(true);
      try {
        const safePageNum = Math.max(1, Math.min(currentPage, pdfDoc.numPages));
        const page = await pdfDoc.getPage(safePageNum);
        if (cancelled) return;

        const baseRotation = (page.rotate + rotation) % 360;
        const unscaledViewport = page.getViewport({ scale: 1, rotation: baseRotation });

        const availWidth = Math.max(280, (containerSize.width || 760) - 36);
        const availHeight = Math.max(320, (containerSize.height || 840) - 36);

        // Fit full page cleanly at 100% zoom, then multiply by user zoom
        const fitWidthScale = availWidth / unscaledViewport.width;
        const fitHeightScale = availHeight / unscaledViewport.height;
        const fitScale = Math.min(fitWidthScale, fitHeightScale);
        const effectiveScale = Math.max(0.25, fitScale * (zoom / 100));

        const viewport = page.getViewport({
          scale: effectiveScale,
          rotation: baseRotation,
        });

        const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2.5);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const task = page.render({
          canvas,
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
        });
        renderTaskRef.current = task;
        await task.promise;
      } catch (err: unknown) {
        const errName = (err as { name?: string })?.name;
        if (!cancelled && errName !== 'RenderingCancelledException') {
          console.error('PDF page render error:', err);
        }
      } finally {
        if (!cancelled) {
          setPageRendering(false);
        }
      }
    }

    renderPage();

    return () => {
      cancelled = true;
    };
  }, [docReady, currentPage, zoom, rotation, containerSize.width, containerSize.height]);

  const latestEditedRevision = useMemo(
    () => revisions.find((r) => r.action_type === 'edited') || null,
    [revisions]
  );

  const highlightPalette = useMemo(
    () =>
      latestEditedRevision
        ? getContributorPalette(
            latestEditedRevision.user_id ||
              latestEditedRevision.author_email ||
              latestEditedRevision.author_name
          )
        : null,
    [latestEditedRevision]
  );

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2">
        <AlertCircle className="w-9 h-9 text-red-500" />
        <div className="font-serif text-sm font-bold text-[#1F2426] dark:text-white">
          Could not render PDF document
        </div>
        <p className="font-mono text-xs text-stone-400 max-w-md">{error}</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col min-h-0 relative bg-stone-100 dark:bg-stone-900">
      {/* PDF Version Replacement Bar when Edit Mode is toggled */}
      {isEditing && (
        <div className="px-3.5 py-2 bg-[#FAF6DF] dark:bg-amber-950/40 border-b border-[#D4B138]/50 flex flex-wrap items-center justify-between gap-2 shrink-0 z-20">
          <div className="font-mono text-[11px] text-[#7A6010] dark:text-amber-200">
            PDFs use fixed layouts — upload an updated PDF to publish a new tracked version.
          </div>
          <div className="flex items-center gap-1.5">
            {onRequestReplaceFile && (
              <button
                type="button"
                onClick={onRequestReplaceFile}
                className="px-2.5 py-1 rounded-lg bg-[#46565C] hover:bg-[#38464B] text-white font-mono text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>Upload Revised PDF</span>
              </button>
            )}
            {onToggleEdit && (
              <button
                type="button"
                onClick={() => onToggleEdit(false)}
                className="p-1 rounded-lg hover:bg-amber-200/50 dark:hover:bg-stone-800 text-stone-500 cursor-pointer"
                title="Close"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Subtle rotate control in top-left corner */}
      <div className="absolute top-12 left-2.5 z-10 flex items-center gap-1.5" style={{ top: isEditing ? 46 : 10 }}>
        <button
          type="button"
          onClick={() => setRotation((r) => (r + 90) % 360)}
          className="px-2 py-1 rounded-lg bg-white/90 dark:bg-stone-800/90 backdrop-blur-xs border border-stone-200/80 dark:border-stone-700 shadow-xs font-mono text-[10px] font-semibold text-stone-600 dark:text-stone-300 hover:text-[#1F2426] dark:hover:text-white flex items-center gap-1 transition-colors"
          title="Rotate PDF 90°"
        >
          <RotateCw className="w-3 h-3" />
          <span className="hidden sm:inline">Rotate</span>
        </button>
      </div>

      {/* Contributor revision highlight badge in top-right when PDF was updated */}
      {showHighlights && latestEditedRevision && highlightPalette && (
        <div
          className="absolute right-2.5 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 dark:bg-stone-900/95 border shadow-sm font-mono text-[10px]"
          style={{
            top: isEditing ? 46 : 10,
            borderColor: highlightPalette.hex,
          }}
          title={latestEditedRevision.summary}
        >
          <Sparkles className="w-3 h-3 shrink-0" style={{ color: highlightPalette.hex }} />
          <span
            className={`px-1.5 py-0.2 rounded font-bold text-[9px] ${highlightPalette.badgeClass}`}
          >
            v{latestEditedRevision.version_number}
          </span>
          <span className="font-semibold text-[#1F2426] dark:text-white truncate max-w-[160px]">
            {latestEditedRevision.author_name}
          </span>
        </div>
      )}

      {/* Scrollable centered canvas stage */}
      <div
        ref={containerRef}
        className="flex-1 w-full h-full min-h-0 overflow-auto flex items-center justify-center p-3 sm:p-4"
      >
        {!docReady && (
          <div className="flex flex-col items-center gap-2 text-stone-400 font-mono text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-[#46565C]" />
            <span>Rendering PDF pages...</span>
          </div>
        )}

        <div className={`relative m-auto ${docReady ? 'block' : 'hidden'}`}>
          <canvas
            ref={canvasRef}
            className="bg-white shadow-xl rounded-lg border border-stone-200/80 dark:border-stone-700 block transition-shadow"
            style={
              showHighlights && highlightPalette
                ? { boxShadow: `0 0 0 2px ${highlightPalette.hex}, 0 20px 25px -5px rgba(0,0,0,0.1)` }
                : undefined
            }
          />
          {pageRendering && (
            <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-stone-900/70 text-white font-mono text-[10px] flex items-center gap-1 pointer-events-none">
              <Loader2 className="w-2.5 h-2.5 animate-spin" />
              <span>Rendering</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
