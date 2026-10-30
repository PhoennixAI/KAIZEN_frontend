'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Loader2, AlertCircle, Download, Presentation } from 'lucide-react';
import { hasOleCompoundSignature, hasZipSignature } from './fileTypeUtils';

interface PptxDocumentRendererProps {
  data: ArrayBuffer;
  fileName?: string;
  downloadUrl?: string | null;
  currentPage: number;
  zoom: number;
  onPageCountChange?: (slides: number) => void;
  onPageChange?: (slide: number) => void;
}

const BASE_SLIDE_WIDTH = 960;
const BASE_SLIDE_HEIGHT = 540;

interface PptxPreviewerHandle {
  slideCount: number;
  wrapper?: HTMLElement;
  load: (file: ArrayBuffer) => Promise<unknown>;
  renderSingleSlide: (index: number) => void;
  destroy: () => void;
}

export function PptxDocumentRenderer({
  data,
  fileName,
  downloadUrl,
  currentPage,
  zoom,
  onPageCountChange,
  onPageChange,
}: PptxDocumentRendererProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const previewerRef = useRef<PptxPreviewerHandle | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLegacyBinaryPpt, setIsLegacyBinaryPpt] = useState(false);
  const [slideCount, setSlideCount] = useState(1);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 800,
    height: 500,
  });

  // Track stage size for responsive 16:9 slide scaling
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({
        width: Math.max(280, Math.floor(rect.width)),
        height: Math.max(220, Math.floor(rect.height)),
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Initialize pptx-preview and load presentation
  useEffect(() => {
    let cancelled = false;
    const mountEl = mountRef.current;
    if (!mountEl) return;

    setLoading(true);
    setError(null);
    setIsLegacyBinaryPpt(false);
    mountEl.innerHTML = '';

    if (hasOleCompoundSignature(data) || !hasZipSignature(data)) {
      setIsLegacyBinaryPpt(true);
      setLoading(false);
      onPageCountChange?.(1);
      return;
    }

    async function loadDeck() {
      if (!mountEl) return;
      try {
        const { init } = await import('pptx-preview');
        if (cancelled) return;

        const instance = init(mountEl, {
          width: BASE_SLIDE_WIDTH,
          height: BASE_SLIDE_HEIGHT,
          mode: 'slide',
        }) as unknown as PptxPreviewerHandle;

        await instance.load(data.slice(0));
        if (cancelled) {
          instance.destroy();
          return;
        }

        if (instance.wrapper) {
          instance.wrapper.style.background = '#ffffff';
          instance.wrapper.style.overflow = 'hidden';
          instance.wrapper.style.borderRadius = '12px';
        }

        const total = Math.max(1, instance.slideCount || 1);
        previewerRef.current = instance;
        setSlideCount(total);
        onPageCountChange?.(total);

        const initialIdx = Math.max(0, Math.min(currentPage - 1, total - 1));
        instance.renderSingleSlide(initialIdx);
        setLoading(false);
      } catch (err: unknown) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Unable to parse PowerPoint presentation.';
          setError(msg);
          setLoading(false);
        }
      }
    }

    loadDeck();

    return () => {
      cancelled = true;
      if (previewerRef.current) {
        try {
          previewerRef.current.destroy();
        } catch {
          // ignore
        }
        previewerRef.current = null;
      }
      if (mountEl) {
        mountEl.innerHTML = '';
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, onPageCountChange]);

  // Switch rendered slide when currentPage changes
  useEffect(() => {
    const instance = previewerRef.current;
    if (!instance || loading || isLegacyBinaryPpt) return;
    const safeIdx = Math.max(0, Math.min(currentPage - 1, slideCount - 1));
    try {
      instance.renderSingleSlide(safeIdx);
    } catch (err) {
      console.error('Error switching PPTX slide:', err);
    }
  }, [currentPage, slideCount, loading, isLegacyBinaryPpt]);

  if (isLegacyBinaryPpt) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3 bg-stone-100 dark:bg-stone-900">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <Presentation className="w-6 h-6" />
        </div>
        <div className="font-serif text-base font-bold text-[#1F2426] dark:text-white">
          {fileName || 'Legacy PowerPoint (.ppt)'}
        </div>
        <p className="font-mono text-xs text-stone-500 dark:text-stone-400 max-w-md leading-relaxed">
          This presentation uses the legacy Office 97–2003 binary <code>.ppt</code> format. Save as <code>.pptx</code> for interactive slide rendering, or download the file below.
        </p>
        {downloadUrl && (
          <a
            href={downloadUrl}
            download={fileName || 'presentation.ppt'}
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
          Unable to preview PowerPoint presentation
        </div>
        <p className="font-mono text-xs text-stone-400 max-w-md">{error}</p>
      </div>
    );
  }

  const availW = Math.max(240, stageSize.width - 36);
  const availH = Math.max(180, stageSize.height - 36);
  const fitScale = Math.min(availW / BASE_SLIDE_WIDTH, availH / BASE_SLIDE_HEIGHT);
  const effectiveScale = Math.max(0.2, Math.round(fitScale * (zoom / 100) * 1000) / 1000);
  const scaledWidth = Math.round(BASE_SLIDE_WIDTH * effectiveScale);
  const scaledHeight = Math.round(BASE_SLIDE_HEIGHT * effectiveScale);
  const safeSlide = Math.max(1, Math.min(currentPage, slideCount));

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-stone-100 dark:bg-stone-900">
      {/* Main centered slide stage */}
      <div
        ref={stageRef}
        className="flex-1 w-full h-full min-h-0 overflow-auto flex items-center justify-center p-3 sm:p-5"
      >
        {loading && (
          <div className="flex flex-col items-center gap-2 text-stone-400 font-mono text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-[#46565C]" />
            <span>Rendering presentation slides...</span>
          </div>
        )}

        <div
          style={{ width: scaledWidth, height: scaledHeight }}
          className={`relative m-auto shrink-0 rounded-xl shadow-2xl border border-stone-200/80 dark:border-stone-700 bg-white overflow-hidden ${
            loading ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div
            ref={mountRef}
            style={{
              width: BASE_SLIDE_WIDTH,
              height: BASE_SLIDE_HEIGHT,
              transform: `scale(${effectiveScale})`,
              transformOrigin: 'top left',
            }}
          />
        </div>
      </div>

      {/* Bottom quick slide selector bar when multiple slides exist */}
      {!loading && slideCount > 1 && (
        <div className="px-3 py-2 bg-white/95 dark:bg-[#1A1F22]/95 border-t border-stone-200/70 dark:border-stone-800 flex items-center gap-1.5 overflow-x-auto shrink-0">
          <span className="font-mono text-[10px] uppercase tracking-wider text-stone-400 font-semibold mr-1 shrink-0">
            Slides:
          </span>
          {Array.from({ length: slideCount }, (_, idx) => {
            const slideNum = idx + 1;
            const active = slideNum === safeSlide;
            return (
              <button
                key={slideNum}
                type="button"
                onClick={() => onPageChange?.(slideNum)}
                className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold transition-all shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#46565C] text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                {slideNum}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

