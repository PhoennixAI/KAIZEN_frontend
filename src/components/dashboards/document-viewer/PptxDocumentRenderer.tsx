'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Loader2,
  AlertCircle,
  Download,
  Presentation,
  PenLine,
  Save,
  X,
  Sparkles,
} from 'lucide-react';
import { hasOleCompoundSignature, hasZipSignature } from './fileTypeUtils';
import {
  buildTargetHighlightMap,
  DocumentChangeItem,
  DocumentRevision,
} from './contributorColors';
import type { SaveDocumentEditPayload } from './TextDocumentRenderer';

interface PptxDocumentRendererProps {
  data: ArrayBuffer;
  fileName?: string;
  downloadUrl?: string | null;
  currentPage: number;
  zoom: number;
  revisions?: DocumentRevision[];
  showHighlights?: boolean;
  isEditing?: boolean;
  savingEdit?: boolean;
  onToggleEdit?: (editing: boolean) => void;
  onSaveEdit?: (payload: SaveDocumentEditPayload) => Promise<void> | void;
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

interface SlideTextBlock {
  blockNumber: number;
  xmlPIndex: number;
  originalText: string;
  draftText: string;
}

export function PptxDocumentRenderer({
  data,
  fileName,
  downloadUrl,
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

  // Slide text editing state
  const [slideBlocks, setSlideBlocks] = useState<SlideTextBlock[]>([]);
  const [loadingBlocks, setLoadingBlocks] = useState(false);
  const [editSummary, setEditSummary] = useState('');

  const highlightMap = useMemo(() => buildTargetHighlightMap(revisions), [revisions]);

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
          const msg =
            err instanceof Error ? err.message : 'Unable to parse PowerPoint presentation.';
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

  const safeSlide = Math.max(1, Math.min(currentPage, slideCount));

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

  // Extract slide text shapes when in Edit mode for current slide
  useEffect(() => {
    if (!isEditing || isLegacyBinaryPpt) return;
    let cancelled = false;
    setLoadingBlocks(true);

    async function extractSlideText() {
      try {
        const JSZip = (await import('jszip')).default;
        const zip = await JSZip.loadAsync(data.slice(0));
        const slidePath = `ppt/slides/slide${safeSlide}.xml`;
        const slideFile = zip.file(slidePath);
        if (!slideFile) {
          if (!cancelled) {
            setSlideBlocks([]);
            setLoadingBlocks(false);
          }
          return;
        }
        const xmlStr = await slideFile.async('string');
        const xmlDoc = new DOMParser().parseFromString(xmlStr, 'application/xml');
        const pElements = Array.from(xmlDoc.getElementsByTagName('*')).filter(
          (el) => el.localName === 'p'
        );

        const blocks: SlideTextBlock[] = [];
        pElements.forEach((pEl, xmlIdx) => {
          const tNodes = Array.from(pEl.getElementsByTagName('*')).filter(
            (n) => n.localName === 't'
          );
          if (tNodes.length === 0) return;
          const combined = tNodes.map((n) => n.textContent || '').join('');
          if (!combined.trim()) return;
          blocks.push({
            blockNumber: blocks.length + 1,
            xmlPIndex: xmlIdx,
            originalText: combined,
            draftText: combined,
          });
        });

        if (!cancelled) {
          setSlideBlocks(blocks);
          setLoadingBlocks(false);
        }
      } catch {
        if (!cancelled) {
          setSlideBlocks([]);
          setLoadingBlocks(false);
        }
      }
    }

    extractSlideText();
    return () => {
      cancelled = true;
    };
  }, [isEditing, safeSlide, data, isLegacyBinaryPpt]);

  const modifiedBlocks = useMemo(
    () => slideBlocks.filter((b) => b.draftText !== b.originalText),
    [slideBlocks]
  );

  const currentSlideHighlights = useMemo(() => {
    const list = [];
    for (const item of highlightMap.values()) {
      if (item.pageOrSheet === safeSlide || item.target.startsWith(`Slide ${safeSlide}`)) {
        list.push(item);
      }
    }
    return list;
  }, [highlightMap, safeSlide]);

  const slidesWithEditsSet = useMemo(() => {
    const set = new Set<number>();
    for (const item of highlightMap.values()) {
      if (item.pageOrSheet) set.add(item.pageOrSheet);
    }
    return set;
  }, [highlightMap]);

  const handleSaveSlideEdits = async () => {
    if (!onSaveEdit || modifiedBlocks.length === 0) return;

    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(data.slice(0));
    const slidePath = `ppt/slides/slide${safeSlide}.xml`;
    const slideFile = zip.file(slidePath);
    if (!slideFile) return;

    const xmlStr = await slideFile.async('string');
    const xmlDoc = new DOMParser().parseFromString(xmlStr, 'application/xml');
    const pElements = Array.from(xmlDoc.getElementsByTagName('*')).filter(
      (el) => el.localName === 'p'
    );

    const changes: DocumentChangeItem[] = [];
    for (const mod of modifiedBlocks) {
      const pEl = pElements[mod.xmlPIndex];
      if (!pEl) continue;
      const tNodes = Array.from(pEl.getElementsByTagName('*')).filter((n) => n.localName === 't');
      if (tNodes.length > 0) {
        tNodes[0].textContent = mod.draftText;
        for (let i = 1; i < tNodes.length; i += 1) {
          tNodes[i].textContent = '';
        }
      }
      changes.push({
        target: `Slide ${safeSlide} · Text ${mod.blockNumber}`,
        before: mod.originalText,
        after: mod.draftText,
        pageOrSheet: safeSlide,
      });
    }

    zip.file(slidePath, new XMLSerializer().serializeToString(xmlDoc));
    const updatedBlob = await zip.generateAsync({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });

    const baseName = (fileName || 'presentation').replace(/\.(pptx|ppt)$/i, '') + '.pptx';
    await onSaveEdit({
      blob: updatedBlob,
      fileName: baseName,
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      summary:
        editSummary.trim() ||
        `Edited ${changes.length} text block${changes.length === 1 ? '' : 's'} on Slide ${safeSlide}`,
      changes,
      pages: slideCount,
    });
  };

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
          This presentation uses the legacy Office 97–2003 binary <code>.ppt</code> format. Save as <code>.pptx</code> for interactive slide rendering and slide text editing, or download the file below.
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

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-stone-100 dark:bg-stone-900">
      {/* Top PPTX sub-toolbar */}
      <div className="px-3 py-1.5 bg-white/95 dark:bg-[#1A1F22]/95 border-b border-stone-200/70 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 font-mono text-[11px] text-stone-500">
          <span>Slide {safeSlide} of {slideCount}</span>
          {showHighlights && currentSlideHighlights.length > 0 && !isEditing && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${currentSlideHighlights[0].palette.badgeClass}`}
              title={currentSlideHighlights
                .map(
                  (h) =>
                    `${h.target} by ${h.authorName} (v${h.versionNumber}): "${h.before || ''}" → "${h.after || ''}"`
                )
                .join('\n')}
            >
              <Sparkles className="w-2.5 h-2.5" />
              Edited by {currentSlideHighlights[0].authorName} &middot; v
              {currentSlideHighlights[0].versionNumber} ({currentSlideHighlights.length})
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {!isEditing ? (
            onSaveEdit && (
              <button
                type="button"
                onClick={() => onToggleEdit?.(true)}
                className="px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-mono text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <PenLine className="w-3 h-3" />
                <span>Edit Slide {safeSlide} Text</span>
              </button>
            )
          ) : (
            <>
              <span className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                {modifiedBlocks.length} block{modifiedBlocks.length === 1 ? '' : 's'} changed
              </span>
              <input
                type="text"
                value={editSummary}
                onChange={(e) => setEditSummary(e.target.value)}
                placeholder="Summary of slide edits..."
                className="px-2.5 py-1 rounded-md bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-[11px] text-[#1F2426] dark:text-white placeholder:text-stone-400 outline-none focus:border-amber-600 w-40 sm:w-52"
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
                disabled={savingEdit || modifiedBlocks.length === 0}
                onClick={handleSaveSlideEdits}
                className="px-3 py-1 rounded-md bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-mono text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                {savingEdit ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                <span>Save Slide</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Slide Text Editor vs Slide Stage */}
      <div
        ref={stageRef}
        className={`flex-1 w-full h-full min-h-0 overflow-auto p-3 sm:p-5 ${
          isEditing ? 'flex justify-center' : 'flex items-center justify-center'
        }`}
      >
        {isEditing && (
          <div className="w-full max-w-2xl bg-white dark:bg-[#1A1F22] rounded-2xl shadow-lg border border-stone-200 dark:border-stone-800 p-5 sm:p-6 space-y-3 h-fit">
            <div className="font-mono text-xs font-bold text-[#1F2426] dark:text-white pb-2 border-b border-stone-200 dark:border-stone-800">
              Editing Text Shapes on Slide {safeSlide}
            </div>
            {loadingBlocks ? (
              <div className="py-10 flex flex-col items-center gap-2 font-mono text-xs text-stone-400">
                <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
                <span>Reading slide text shapes...</span>
              </div>
            ) : slideBlocks.length === 0 ? (
              <div className="py-10 text-center font-mono text-xs text-stone-400">
                No editable text boxes found on Slide {safeSlide}.
              </div>
            ) : (
              slideBlocks.map((b, idx) => {
                const hl = highlightMap.get(`Slide ${safeSlide} · Text ${b.blockNumber}`);
                const changed = b.draftText !== b.originalText;
                return (
                  <div
                    key={b.blockNumber}
                    className={`p-3 rounded-xl border ${
                      changed
                        ? 'border-amber-500 bg-amber-500/5'
                        : hl
                        ? `${hl.palette.borderClass} ${hl.palette.softBgClass}`
                        : 'border-stone-200 dark:border-stone-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-[10px] text-stone-400 font-semibold">
                        Text Shape {b.blockNumber}
                      </span>
                      {hl && (
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${hl.palette.badgeClass}`}>
                          {hl.authorName} &middot; v{hl.versionNumber}
                        </span>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      value={b.draftText}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSlideBlocks((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, draftText: val } : item))
                        );
                      }}
                      className="w-full bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg px-3 py-2 font-serif text-sm text-[#1F2426] dark:text-white outline-none focus:border-amber-600"
                    />
                  </div>
                );
              })
            )}
          </div>
        )}

        <div className={isEditing ? 'hidden' : 'contents'}>
          {loading && (
            <div className="flex flex-col items-center gap-2 text-stone-400 font-mono text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-[#46565C]" />
              <span>Rendering presentation slides...</span>
            </div>
          )}

          <div
            style={{ width: scaledWidth, height: scaledHeight }}
            className={`relative m-auto shrink-0 rounded-xl shadow-2xl border bg-white overflow-hidden ${
              showHighlights && currentSlideHighlights.length > 0
                ? 'border-amber-500 ring-2 ring-amber-500/40'
                : 'border-stone-200/80 dark:border-stone-700'
            } ${loading ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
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
            const hasSlideEdit = showHighlights && slidesWithEditsSet.has(slideNum);
            return (
              <button
                key={slideNum}
                type="button"
                onClick={() => onPageChange?.(slideNum)}
                className={`relative px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold transition-all shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#46565C] text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                {slideNum}
                {hasSlideEdit && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 ring-1 ring-white" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
