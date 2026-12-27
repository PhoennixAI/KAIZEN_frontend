import api from '@/lib/api';
import type { DocumentChangeItem, DocumentRevision } from './contributorColors';

const DEFAULT_CHUNK_BYTES = 2 * 1024 * 1024; // 2 MB — stays well under Vercel 4.5MB & Next.js 10MB proxy caps
const MAX_CHUNK_RETRIES = 3;

export interface UploadProgressInfo {
  loadedBytes: number;
  totalBytes: number;
  percent: number;
}

export interface ChunkedUploadOptions {
  title?: string;
  subtitle?: string;
  category?: string;
  badge?: string;
  pages?: number;
  targetDocumentId?: string;
  summary?: string;
  changes?: DocumentChangeItem[];
  onProgress?: (info: UploadProgressInfo) => void;
}

async function sendSingleChunkWithRetry(params: {
  uploadId: string;
  chunkIndex: number;
  offset: number;
  blob: Blob;
}): Promise<void> {
  const { uploadId, chunkIndex, offset, blob } = params;
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('kaizen_access_token') : null;

  let lastErr: Error | null = null;

  for (let attempt = 0; attempt < MAX_CHUNK_RETRIES; attempt += 1) {
    try {
      const url = `/api/documents/upload/chunk?uploadId=${encodeURIComponent(
        uploadId
      )}&chunkIndex=${chunkIndex}&offset=${offset}`;

      const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/octet-stream',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: blob,
      });

      if (!res.ok) {
        let message = `Chunk ${chunkIndex + 1} failed (HTTP ${res.status})`;
        try {
          const errJson = await res.json();
          if (errJson?.message) message = errJson.message;
        } catch {
          // ignore non-json error body
        }
        throw new Error(message);
      }

      return;
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error('Chunk upload failed');
      if (attempt < MAX_CHUNK_RETRIES - 1) {
        await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
      }
    }
  }

  throw lastErr || new Error('Chunk upload failed after retries.');
}

/**
 * Streams a File or Blob to KAIZEN_backend in 2 MB binary slices so large files
 * (11 MB, 30 MB, up to 100 MB) never hit Vercel 4.5 MB, Next.js 10 MB, or reverse-proxy body limits.
 */
export async function uploadDocumentChunked<TDoc = unknown>(
  fileOrBlob: File | Blob,
  fileName: string,
  options: ChunkedUploadOptions = {}
): Promise<{ doc: TDoc; revision?: DocumentRevision | null }> {
  const totalBytes = fileOrBlob.size;
  if (totalBytes <= 0) {
    throw new Error('Cannot upload an empty file.');
  }

  options.onProgress?.({ loadedBytes: 0, totalBytes, percent: 2 });

  // 1. Initialize chunked upload session
  const initRes = await api.post('/documents/upload/init', {
    fileName,
    fileSize: totalBytes,
    mimeType: fileOrBlob.type || 'application/octet-stream',
    title: options.title,
    subtitle: options.subtitle,
    category: options.category,
    badge: options.badge,
    pages: options.pages,
    targetDocumentId: options.targetDocumentId,
  });

  const uploadId: string = initRes.data?.data?.uploadId;
  const serverChunkSize: number = initRes.data?.data?.chunkSize || DEFAULT_CHUNK_BYTES;
  const chunkSize = Math.min(serverChunkSize, DEFAULT_CHUNK_BYTES);

  if (!uploadId) {
    throw new Error('Failed to initialize upload session.');
  }

  // 2. Upload zero-copy 2 MB slices sequentially with retry + live progress
  const totalChunks = Math.ceil(totalBytes / chunkSize);
  for (let idx = 0; idx < totalChunks; idx += 1) {
    const start = idx * chunkSize;
    const end = Math.min(start + chunkSize, totalBytes);
    const slice = fileOrBlob.slice(start, end);

    await sendSingleChunkWithRetry({
      uploadId,
      chunkIndex: idx,
      offset: start,
      blob: slice,
    });

    const percent = Math.min(96, Math.max(5, Math.round((end / totalBytes) * 95)));
    options.onProgress?.({
      loadedBytes: end,
      totalBytes,
      percent,
    });
  }

  // 3. Finalize file & persist document / revision metadata
  const completeRes = await api.post('/documents/upload/complete', {
    uploadId,
    title: options.title,
    subtitle: options.subtitle,
    category: options.category,
    badge: options.badge,
    pages: options.pages,
    summary: options.summary,
    changes: options.changes,
  });

  options.onProgress?.({
    loadedBytes: totalBytes,
    totalBytes,
    percent: 100,
  });

  return {
    doc: completeRes.data?.data as TDoc,
    revision: (completeRes.data?.revision as DocumentRevision) || null,
  };
}

