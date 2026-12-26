'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Loader2,
  AlertCircle,
  Download,
  FileText,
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

interface DocxDocumentRendererProps {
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
  onPageCountChange?: (pages: number) => void;
}

interface EditableDocxParagraph {
  paraNumber: number;
  xmlPIndex: number;
  originalText: string;
  draftText: string;
}

export function DocxDocumentRenderer({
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
}: DocxDocumentRendererProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const docxHostRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLegacyBinaryDoc, setIsLegacyBinaryDoc] = useState(false);
  const [pageCount, setPageCount] = useState(1);
  const [showAllPages, setShowAllPages] = useState(false);
  const [stageWidth, setStageWidth] = useState(820);

  // DOCX Paragraph Editing state
  const [paragraphs, setParagraphs] = useState<EditableDocxParagraph[]>([]);
  const [loadingParagraphs, setLoadingParagraphs] = useState(false);
  const [editSummary, setEditSummary] = useState('');

  const highlightMap = useMemo(() => buildTargetHighlightMap(revisions), [revisions]);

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

  // Apply contributor visual highlights onto rendered DOCX paragraphs when in View mode
  useEffect(() => {
    const host = docxHostRef.current;
    if (!host || loading || isLegacyBinaryDoc || isEditing) return;

    const pNodes = Array.from(host.querySelectorAll<HTMLElement>('section.kaizen-docx p')).filter(
      (el) => (el.textContent || '').trim().length > 0
    );

    // Clear previous highlight decorations first
    pNodes.forEach((el) => {
      el.style.borderLeft = '';
      el.style.backgroundColor = '';
      el.style.paddingLeft = '';
      el.style.borderRadius = '';
      el.style.position = '';
      el.removeAttribute('title');
      const oldBadge = el.querySelector('.kaizen-docx-hl-badge');
      if (oldBadge) oldBadge.remove();
    });

    if (!showHighlights || highlightMap.size === 0) return;

    pNodes.forEach((el, idx) => {
      const paraKey = `Paragraph ${idx + 1}`;
      let hl = highlightMap.get(paraKey);

      // Fallback match by exact edited text if paragraph count shifted
      if (!hl) {
        const textNow = (el.textContent || '').trim();
        for (const item of highlightMap.values()) {
          if (item.after && item.after.trim() === textNow) {
            hl = item;
            break;
          }
        }
      }

      if (hl) {
        el.style.borderLeft = `3.5px solid ${hl.palette.hex}`;
        el.style.backgroundColor = hl.palette.tintHex;
        el.style.paddingLeft = '8px';
        el.style.borderRadius = '4px';
        el.style.position = 'relative';
        el.title = `Edited by ${hl.authorName} (v${hl.versionNumber})${
          hl.before ? `\nPrevious: "${hl.before}"` : ''
        }`;

        const badge = document.createElement('span');
        badge.className = 'kaizen-docx-hl-badge';
        badge.textContent = `${hl.authorName.split(' ')[0]} · v${hl.versionNumber}`;
        badge.style.cssText = `
          display: inline-block;
          margin-left: 8px;
          padding: 1px 6px;
          border-radius: 4px;
          background: ${hl.palette.hex};
          color: #ffffff;
          font-family: monospace;
          font-size: 9px;
          font-weight: 700;
          vertical-align: middle;
        `;
        el.appendChild(badge);
      }
    });
  }, [loading, isLegacyBinaryDoc, isEditing, showHighlights, highlightMap]);

  // Extract editable XML paragraphs when entering Edit Mode
  useEffect(() => {
    if (!isEditing || isLegacyBinaryDoc) return;
    let cancelled = false;
    setLoadingParagraphs(true);
    setEditSummary('');

    async function extractWordParagraphs() {
      try {
        const JSZip = (await import('jszip')).default;
        const zip = await JSZip.loadAsync(data.slice(0));
        const docXmlFile = zip.file('word/document.xml');
        if (!docXmlFile) throw new Error('word/document.xml not found in archive.');
        const xmlText = await docXmlFile.async('string');

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
        const allElements = Array.from(xmlDoc.getElementsByTagName('*'));
        const pElements = allElements.filter((el) => el.localName === 'p');

        const extracted: EditableDocxParagraph[] = [];
        pElements.forEach((pEl, xmlIdx) => {
          const tNodes = Array.from(pEl.getElementsByTagName('*')).filter(
            (n) => n.localName === 't'
          );
          if (tNodes.length === 0) return;
          const combined = tNodes.map((n) => n.textContent || '').join('');
          if (!combined.trim()) return;
          extracted.push({
            paraNumber: extracted.length + 1,
            xmlPIndex: xmlIdx,
            originalText: combined,
            draftText: combined,
          });
        });

        if (!cancelled) {
          setParagraphs(extracted);
          setLoadingParagraphs(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to parse DOCX paragraphs for editing.');
          setLoadingParagraphs(false);
        }
      }
    }

    extractWordParagraphs();
    return () => {
      cancelled = true;
    };
  }, [isEditing, data, isLegacyBinaryDoc]);

  // Isolate or scroll to currentPage when page changes
  useEffect(() => {
    const host = docxHostRef.current;
    if (!host || loading || isLegacyBinaryDoc || isEditing) return;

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
  }, [currentPage, showAllPages, loading, isLegacyBinaryDoc, isEditing]);

  const modifiedParagraphs = useMemo(
    () => paragraphs.filter((p) => p.draftText !== p.originalText),
    [paragraphs]
  );

  const handleSaveDocx = async () => {
    if (!onSaveEdit || modifiedParagraphs.length === 0) return;

    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(data.slice(0));
    const docXmlFile = zip.file('word/document.xml');
    if (!docXmlFile) throw new Error('word/document.xml missing.');

    const xmlText = await docXmlFile.async('string');
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
    const pElements = Array.from(xmlDoc.getElementsByTagName('*')).filter(
      (el) => el.localName === 'p'
    );

    const changes: DocumentChangeItem[] = [];

    for (const mod of modifiedParagraphs) {
      const pEl = pElements[mod.xmlPIndex];
      if (!pEl) continue;
      const tNodes = Array.from(pEl.getElementsByTagName('*')).filter((n) => n.localName === 't');
      if (tNodes.length > 0) {
        tNodes[0].textContent = mod.draftText;
        tNodes[0].setAttribute('xml:space', 'preserve');
        for (let i = 1; i < tNodes.length; i += 1) {
          tNodes[i].textContent = '';
        }
      }
      changes.push({
        target: `Paragraph ${mod.paraNumber}`,
        before: mod.originalText,
        after: mod.draftText,
        pageOrSheet: currentPage,
      });
    }

    const updatedXml = new XMLSerializer().serializeToString(xmlDoc);
    zip.file('word/document.xml', updatedXml);

    const updatedBlob = await zip.generateAsync({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    const baseName = (fileName || 'document').replace(/\.(docx|doc)$/i, '') + '.docx';

    await onSaveEdit({
      blob: updatedBlob,
      fileName: baseName,
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      summary:
        editSummary.trim() ||
        `Edited ${changes.length} paragraph${changes.length === 1 ? '' : 's'} in Word document`,
      changes,
      pages: pageCount,
    });
  };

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
          This file uses the legacy Office 97–2003 binary <code>.doc</code> format. Save as <code>.docx</code> for full in-browser page rendering and paragraph editing, or download the original file below.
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

  const baseDocWidth = 820;
  const fitRatio = Math.min(1, Math.max(0.45, (stageWidth - 32) / baseDocWidth));
  const scale = Math.round(fitRatio * (zoom / 100) * 1000) / 1000;

  return (
    <div className="w-full h-full flex flex-col min-h-0 relative bg-stone-100 dark:bg-stone-900">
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

      {/* Top DOCX sub-toolbar */}
      <div className="px-3 py-1.5 bg-white/95 dark:bg-[#1A1F22]/95 border-b border-stone-200/70 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 font-mono text-[11px] text-stone-500">
          {pageCount > 1 && !isEditing && (
            <button
              type="button"
              onClick={() => setShowAllPages((v) => !v)}
              className={`px-2 py-0.5 rounded-md border font-mono text-[10px] font-semibold transition-colors ${
                showAllPages
                  ? 'bg-[#46565C] text-white border-[#46565C]'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
              }`}
            >
              {showAllPages ? 'Continuous Pages' : 'Single Page'}
            </button>
          )}
          {highlightMap.size > 0 && !isEditing && (
            <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-semibold">
              <Sparkles className="w-3 h-3" />
              {highlightMap.size} tracked paragraph edit{highlightMap.size === 1 ? '' : 's'}
            </span>
          )}
          {isEditing && (
            <span className="font-semibold text-sky-600 dark:text-sky-400">
              Editing Word Document Paragraphs ({paragraphs.length} blocks)
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {!isEditing ? (
            onSaveEdit && (
              <button
                type="button"
                onClick={() => onToggleEdit?.(true)}
                className="px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-700 text-white font-mono text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <PenLine className="w-3 h-3" />
                <span>Edit Document</span>
              </button>
            )
          ) : (
            <>
              <span className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                {modifiedParagraphs.length} paragraph{modifiedParagraphs.length === 1 ? '' : 's'} changed
              </span>
              <input
                type="text"
                value={editSummary}
                onChange={(e) => setEditSummary(e.target.value)}
                placeholder="Summary of changes..."
                className="px-2.5 py-1 rounded-md bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-mono text-[11px] text-[#1F2426] dark:text-white placeholder:text-stone-400 outline-none focus:border-sky-600 w-40 sm:w-52"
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
                disabled={savingEdit || modifiedParagraphs.length === 0}
                onClick={handleSaveDocx}
                className="px-3 py-1 rounded-md bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-mono text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                {savingEdit ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                <span>Save .docx</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Editor Surface vs Rendered DOCX Surface */}
      {isEditing ? (
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-6 flex justify-center">
          <div className="w-full max-w-3xl bg-white dark:bg-[#1A1F22] rounded-2xl shadow-lg border border-stone-200 dark:border-stone-800 p-5 sm:p-8 space-y-3 h-fit">
            {loadingParagraphs ? (
              <div className="py-12 flex flex-col items-center gap-2 font-mono text-xs text-stone-400">
                <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
                <span>Extracting editable paragraphs from .docx...</span>
              </div>
            ) : paragraphs.length === 0 ? (
              <div className="py-12 text-center font-mono text-xs text-stone-400">
                No editable text paragraphs found in this Word document.
              </div>
            ) : (
              paragraphs.map((para, idx) => {
                const changed = para.draftText !== para.originalText;
                const hl = highlightMap.get(`Paragraph ${para.paraNumber}`);
                return (
                  <div
                    key={para.paraNumber}
                    className={`rounded-xl p-3 border transition-colors ${
                      changed
                        ? 'border-amber-500/70 bg-amber-500/5'
                        : hl
                        ? `${hl.palette.borderClass} ${hl.palette.softBgClass}`
                        : 'border-stone-200/80 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono text-[10px] font-semibold text-stone-400">
                        Paragraph {para.paraNumber}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {hl && (
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${hl.palette.badgeClass}`}>
                            Last edited by {hl.authorName} &middot; v{hl.versionNumber}
                          </span>
                        )}
                        {changed && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500 text-white">
                            Modified
                          </span>
                        )}
                      </div>
                    </div>
                    <textarea
                      value={para.draftText}
                      rows={Math.max(1, Math.min(6, Math.ceil(para.draftText.length / 85)))}
                      onChange={(e) => {
                        const val = e.target.value;
                        setParagraphs((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, draftText: val } : item))
                        );
                      }}
                      className="w-full bg-white dark:bg-[#15191B] border border-stone-200 dark:border-stone-700 rounded-lg px-3 py-2 font-serif text-sm text-[#1F2426] dark:text-stone-100 leading-relaxed outline-none focus:border-sky-600 resize-y"
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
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
            className={`kaizen-docx-host transition-transform duration-150 ${
              loading ? 'opacity-0 h-0 overflow-hidden' : 'opacity-100'
            }`}
          >
            <div ref={docxHostRef} />
          </div>
        </div>
      )}
    </div>
  );
}
