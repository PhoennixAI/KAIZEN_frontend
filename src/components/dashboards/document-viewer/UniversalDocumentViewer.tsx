'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Download,
  FileText,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  detectDocumentFormat,
  DocumentFormat,
  hasPdfSignature,
  normalizeDocumentFetchUrl,
} from './fileTypeUtils';
import { PdfDocumentRenderer } from './PdfDocumentRenderer';
import { DocxDocumentRenderer } from './DocxDocumentRenderer';
import { PptxDocumentRenderer } from './PptxDocumentRenderer';
import { SpreadsheetDocumentRenderer } from './SpreadsheetDocumentRenderer';
import { SaveDocumentEditPayload, TextDocumentRenderer } from './TextDocumentRenderer';
import type { DocumentRevision } from './contributorColors';

export interface UniversalDocumentViewerProps {
  file?: File | null;
  fileUrl?: string | null;
  fileName?: string | null;
  mimeType?: string | null;
  source?: string | null;
  isGoogleDrive?: boolean;
  metadata?: Record<string, unknown> | string | null;
  currentPage: number;
  revisions?: DocumentRevision[];
  showHighlights?: boolean;
  isEditing?: boolean;
  savingEdit?: boolean;
  onToggleEdit?: (editing: boolean) => void;
  onSaveEdit?: (payload: SaveDocumentEditPayload) => Promise<void> | void;
  onRequestReplaceFile?: () => void;
  onPageChange?: (page: number) => void;
  onPageCountChange?: (totalPages: number) => void;
  disablePointerEvents?: boolean;
  fallbackContent?: React.ReactNode;
}

export function UniversalDocumentViewer({
  file,
  fileUrl,
  fileName,
  mimeType,
  source,
  isGoogleDrive = false,
  metadata,
  currentPage,
  revisions = [],
  showHighlights = true,
  isEditing = false,
  savingEdit = false,
  onToggleEdit,
  onSaveEdit,
  onRequestReplaceFile,
  onPageChange,
  onPageCountChange,
  disablePointerEvents = false,
  fallbackContent,
}: UniversalDocumentViewerProps) {
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [localObjectUrl, setLocalObjectUrl] = useState<string | null>(null);

  const detectedFormat = useMemo(
    () =>
      detectDocumentFormat({
        file,
        fileName,
        fileUrl,
        mimeType,
        source,
        isGoogleDrive,
        metadata,
      }),
    [file, fileName, fileUrl, mimeType, source, isGoogleDrive, metadata]
  );

  const normalizedUrl = useMemo(() => normalizeDocumentFetchUrl(fileUrl), [fileUrl]);

  // Create download URL for local File when needed
  useEffect(() => {
    if (!file) {
      setLocalObjectUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setLocalObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const effectiveDownloadUrl = localObjectUrl || normalizedUrl;

  // Reset zoom when switching documents
  useEffect(() => {
    setZoom(100);
  }, [file, normalizedUrl]);

  // Load binary ArrayBuffer from local File (instant) or normalized URL
  useEffect(() => {
    if (detectedFormat === 'google_drive') {
      setBuffer(null);
      setLoading(false);
      setLoadError(null);
      return;
    }

    if (!file && !normalizedUrl) {
      setBuffer(null);
      setLoading(false);
      setLoadError(null);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    setLoading(true);
    setLoadError(null);

    async function readBytes() {
      try {
        if (file) {
          const ab = await file.arrayBuffer();
          if (!cancelled) {
            setBuffer(ab);
            setLoading(false);
          }
          return;
        }

        if (normalizedUrl) {
          const res = await fetch(normalizedUrl, {
            signal: controller.signal,
            credentials: 'include',
          });
          if (!res.ok) {
            throw new Error(`Failed to fetch document (HTTP ${res.status})`);
          }
          const ab = await res.arrayBuffer();
          if (!cancelled) {
            setBuffer(ab);
            setLoading(false);
          }
        }
      } catch (err: unknown) {
        if (cancelled || (err as { name?: string })?.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'Unable to load document file.';
        setLoadError(msg);
        setLoading(false);
      }
    }

    readBytes();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [file, normalizedUrl, detectedFormat, reloadNonce]);

  // Refine 'unknown' format using binary signature if needed
  const resolvedFormat: DocumentFormat = useMemo(() => {
    if (detectedFormat !== 'unknown') return detectedFormat;
    if (buffer && hasPdfSignature(buffer)) return 'pdf';
    return 'unknown';
  }, [detectedFormat, buffer]);

  // 1. If neither local file nor URL exists, render fallback content (e.g. default handbook)
  if (!file && !normalizedUrl) {
    return <>{fallbackContent ?? null}</>;
  }

  // 2. Google Drive hosted preview
  if (resolvedFormat === 'google_drive' && normalizedUrl) {
    return (
      <div
        className={`w-full h-full flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 bg-stone-100 dark:bg-stone-900 overflow-hidden ${
          disablePointerEvents ? 'pointer-events-none' : ''
        }`}
      >
        <div className="w-full h-full flex-1 min-h-0 max-w-4xl mx-auto bg-white dark:bg-stone-800 shadow-xl rounded-xl overflow-hidden relative">
          <iframe
            src={normalizedUrl}
            title={fileName || 'Google Drive Document'}
            className="w-full h-full flex-1 min-h-0 border-none block"
            style={{ width: '100%', height: '100%' }}
            allow="autoplay"
          />
        </div>
      </div>
    );
  }

  // 3. Loading state
  if (loading) {
    return (
      <div className="w-full h-full flex-1 min-h-0 flex flex-col items-center justify-center gap-2.5 bg-stone-100 dark:bg-stone-900 text-stone-500 dark:text-stone-400 font-mono text-xs">
        <Loader2 className="w-7 h-7 animate-spin text-[#46565C]" />
        <span>Loading {fileName || 'document'} preview...</span>
      </div>
    );
  }

  // 4. Fetch / read error state
  if (loadError || !buffer) {
    return (
      <div className="w-full h-full flex-1 min-h-0 flex flex-col items-center justify-center p-8 text-center space-y-3 bg-stone-100 dark:bg-stone-900">
        <AlertCircle className="w-9 h-9 text-red-500" />
        <div className="font-serif text-sm font-bold text-[#1F2426] dark:text-white">
          Unable to load document preview
        </div>
        <p className="font-mono text-xs text-stone-400 max-w-md">
          {loadError || 'Document bytes could not be read.'}
        </p>
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="px-3.5 py-1.5 rounded-xl bg-[#46565C] hover:bg-[#38464B] text-white font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
          {effectiveDownloadUrl && (
            <a
              href={effectiveDownloadUrl}
              download={fileName || 'document'}
              className="px-3.5 py-1.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-[#1F2426] dark:text-white font-mono text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>
          )}
        </div>
      </div>
    );
  }

  // 5. Render format-specific client-side viewer + floating zoom bar
  return (
    <div
      className={`w-full h-full flex-1 min-h-0 relative flex flex-col overflow-hidden ${
        disablePointerEvents ? 'pointer-events-none' : ''
      }`}
    >
      {resolvedFormat === 'pdf' && (
        <PdfDocumentRenderer
          data={buffer}
          currentPage={currentPage}
          zoom={zoom}
          revisions={revisions}
          showHighlights={showHighlights}
          isEditing={isEditing}
          onToggleEdit={onToggleEdit}
          onRequestReplaceFile={onRequestReplaceFile}
          onPageCountChange={onPageCountChange}
        />
      )}

      {(resolvedFormat === 'docx' || resolvedFormat === 'doc') && (
        <DocxDocumentRenderer
          data={buffer}
          fileName={fileName || file?.name}
          downloadUrl={effectiveDownloadUrl}
          currentPage={currentPage}
          zoom={zoom}
          revisions={revisions}
          showHighlights={showHighlights}
          isEditing={isEditing}
          savingEdit={savingEdit}
          onToggleEdit={onToggleEdit}
          onSaveEdit={onSaveEdit}
          onPageCountChange={onPageCountChange}
        />
      )}

      {(resolvedFormat === 'pptx' || resolvedFormat === 'ppt') && (
        <PptxDocumentRenderer
          data={buffer}
          fileName={fileName || file?.name}
          downloadUrl={effectiveDownloadUrl}
          currentPage={currentPage}
          zoom={zoom}
          revisions={revisions}
          showHighlights={showHighlights}
          isEditing={isEditing}
          savingEdit={savingEdit}
          onToggleEdit={onToggleEdit}
          onSaveEdit={onSaveEdit}
          onPageCountChange={onPageCountChange}
          onPageChange={onPageChange}
        />
      )}

      {(resolvedFormat === 'xlsx' || resolvedFormat === 'xls') && (
        <SpreadsheetDocumentRenderer
          data={buffer}
          fileName={fileName || file?.name}
          currentPage={currentPage}
          zoom={zoom}
          revisions={revisions}
          showHighlights={showHighlights}
          isEditing={isEditing}
          savingEdit={savingEdit}
          onToggleEdit={onToggleEdit}
          onSaveEdit={onSaveEdit}
          onPageCountChange={onPageCountChange}
          onPageChange={onPageChange}
        />
      )}

      {resolvedFormat === 'txt' && (
        <TextDocumentRenderer
          data={buffer}
          fileName={fileName || file?.name}
          currentPage={currentPage}
          zoom={zoom}
          revisions={revisions}
          showHighlights={showHighlights}
          isEditing={isEditing}
          savingEdit={savingEdit}
          onToggleEdit={onToggleEdit}
          onSaveEdit={onSaveEdit}
          onPageCountChange={onPageCountChange}
          onPageChange={onPageChange}
        />
      )}

      {resolvedFormat === 'unknown' && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3 bg-stone-100 dark:bg-stone-900">
          <FileText className="w-11 h-11 text-[#46565C]" />
          <div className="font-serif text-base font-bold text-[#1F2426] dark:text-white">
            {fileName || file?.name || 'Document'}
          </div>
          <p className="font-mono text-xs text-stone-400 max-w-sm">
            Unsupported preview format. Supported formats: PDF, DOCX, TXT, PPTX, XLS, XLSX.
          </p>
          {effectiveDownloadUrl && (
            <a
              href={effectiveDownloadUrl}
              download={fileName || file?.name || 'document'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#46565C] hover:bg-[#38464B] text-white font-mono text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download File</span>
            </a>
          )}
        </div>
      )}

      {/* Floating Zoom Pill */}
      {resolvedFormat !== 'unknown' && !disablePointerEvents && (
        <div
          className="absolute bottom-3 right-3 z-15 flex items-center gap-1 px-2 py-1 rounded-xl bg-white/95 dark:bg-[#1A1F22]/95 backdrop-blur-sm border border-stone-200/90 dark:border-stone-700 shadow-lg font-mono text-[11px] text-[#1F2426] dark:text-stone-200"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(50, z - 15))}
            disabled={zoom <= 50}
            className="p-1 rounded-md hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-35 transition-colors cursor-pointer"
            title="Zoom out"
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(100)}
            className="px-1.5 py-0.5 rounded hover:bg-stone-100 dark:hover:bg-stone-800 min-w-[44px] text-center font-semibold cursor-pointer"
            title="Reset zoom to Fit (100%)"
          >
            {zoom}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(200, z + 15))}
            disabled={zoom >= 200}
            className="p-1 rounded-md hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-35 transition-colors cursor-pointer"
            title="Zoom in"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}

