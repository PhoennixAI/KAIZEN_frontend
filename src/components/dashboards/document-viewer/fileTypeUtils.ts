export type DocumentFormat =
  | 'pdf'
  | 'docx'
  | 'doc'
  | 'pptx'
  | 'ppt'
  | 'xlsx'
  | 'xls'
  | 'txt'
  | 'google_drive'
  | 'unknown';

export const ACCEPTED_DOCUMENT_EXTENSIONS =
  '.pdf,.doc,.docx,.txt,.csv,.ppt,.pptx,.xls,.xlsx';

export interface FormatBadgeMeta {
  label: string;
  name: string;
  unitLabel: 'Page' | 'Slide' | 'Sheet';
  solidBadgeClass: string;
  softBadgeClass: string;
}

const EXTENSION_TO_FORMAT: Record<string, DocumentFormat> = {
  '.pdf': 'pdf',
  '.docx': 'docx',
  '.doc': 'doc',
  '.pptx': 'pptx',
  '.ppt': 'ppt',
  '.xlsx': 'xlsx',
  '.xls': 'xls',
  '.csv': 'xls',
  '.txt': 'txt',
  '.md': 'txt',
  '.log': 'txt',
};

const MIME_TO_FORMAT: Record<string, DocumentFormat> = {
  'application/pdf': 'pdf',
  'application/x-pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'application/vnd.ms-powerpoint': 'ppt',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.ms-excel': 'xls',
  'text/csv': 'xls',
  'application/csv': 'xls',
  'text/plain': 'txt',
  'text/markdown': 'txt',
};

function extractExtension(value?: string | null): string | null {
  if (!value) return null;
  const clean = value.split('?')[0].split('#')[0].trim();
  const lastDot = clean.lastIndexOf('.');
  if (lastDot === -1 || lastDot === clean.length - 1) return null;
  const ext = clean.slice(lastDot).toLowerCase();
  return ext.length <= 8 ? ext : null;
}

function parseMetadata(metadata?: Record<string, unknown> | string | null): Record<string, unknown> | null {
  if (!metadata) return null;
  if (typeof metadata === 'object') return metadata;
  if (typeof metadata === 'string') {
    try {
      const parsed = JSON.parse(metadata);
      return typeof parsed === 'object' && parsed !== null ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
}

export function detectDocumentFormat(params: {
  file?: File | null;
  fileName?: string | null;
  fileUrl?: string | null;
  mimeType?: string | null;
  source?: string | null;
  isGoogleDrive?: boolean;
  metadata?: Record<string, unknown> | string | null;
}): DocumentFormat {
  const { file, fileName, fileUrl, mimeType, source, isGoogleDrive, metadata } = params;

  if (!file && (isGoogleDrive || source === 'google_drive' || fileUrl?.includes('drive.google.com'))) {
    return 'google_drive';
  }

  // 1. Local File object takes highest priority
  if (file) {
    const fileExt = extractExtension(file.name);
    if (fileExt && EXTENSION_TO_FORMAT[fileExt]) {
      return EXTENSION_TO_FORMAT[fileExt];
    }
    const normalizedFileMime = file.type?.toLowerCase().trim();
    if (normalizedFileMime && MIME_TO_FORMAT[normalizedFileMime]) {
      return MIME_TO_FORMAT[normalizedFileMime];
    }
  }

  // 2. Stored metadata extension / original filename
  const metaObj = parseMetadata(metadata);
  if (metaObj) {
    const metaExt = typeof metaObj.extension === 'string'
      ? metaObj.extension.toLowerCase()
      : extractExtension(typeof metaObj.original_filename === 'string' ? metaObj.original_filename : null);
    if (metaExt && EXTENSION_TO_FORMAT[metaExt]) {
      return EXTENSION_TO_FORMAT[metaExt];
    }
  }

  // 3. Stored file_url extension (e.g. /uploads/doc-12345.pptx)
  const urlExt = extractExtension(fileUrl);
  if (urlExt && EXTENSION_TO_FORMAT[urlExt]) {
    return EXTENSION_TO_FORMAT[urlExt];
  }

  // 4. Explicit fileName / title extension
  const nameExt = extractExtension(fileName);
  if (nameExt && EXTENSION_TO_FORMAT[nameExt]) {
    return EXTENSION_TO_FORMAT[nameExt];
  }

  // 5. Stored MIME type
  const cleanMime = mimeType?.toLowerCase().split(';')[0].trim();
  if (cleanMime && MIME_TO_FORMAT[cleanMime]) {
    return MIME_TO_FORMAT[cleanMime];
  }

  return 'unknown';
}

export function getFormatBadgeMeta(format: DocumentFormat): FormatBadgeMeta {
  switch (format) {
    case 'pdf':
      return {
        label: 'PDF',
        name: 'PDF Document',
        unitLabel: 'Page',
        solidBadgeClass: 'bg-rose-600 text-white',
        softBadgeClass: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
      };
    case 'docx':
      return {
        label: 'DOCX',
        name: 'Word Document',
        unitLabel: 'Page',
        solidBadgeClass: 'bg-sky-600 text-white',
        softBadgeClass: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30',
      };
    case 'doc':
      return {
        label: 'DOC',
        name: 'Word Document (Legacy)',
        unitLabel: 'Page',
        solidBadgeClass: 'bg-sky-700 text-white',
        softBadgeClass: 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/30',
      };
    case 'pptx':
      return {
        label: 'PPTX',
        name: 'PowerPoint Presentation',
        unitLabel: 'Slide',
        solidBadgeClass: 'bg-amber-600 text-white',
        softBadgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
      };
    case 'ppt':
      return {
        label: 'PPT',
        name: 'PowerPoint (Legacy)',
        unitLabel: 'Slide',
        solidBadgeClass: 'bg-amber-700 text-white',
        softBadgeClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30',
      };
    case 'xlsx':
      return {
        label: 'XLSX',
        name: 'Excel Workbook',
        unitLabel: 'Sheet',
        solidBadgeClass: 'bg-emerald-600 text-white',
        softBadgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      };
    case 'xls':
      return {
        label: 'XLS',
        name: 'Spreadsheet',
        unitLabel: 'Sheet',
        solidBadgeClass: 'bg-emerald-700 text-white',
        softBadgeClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
      };
    case 'txt':
      return {
        label: 'TXT',
        name: 'Plain Text',
        unitLabel: 'Page',
        solidBadgeClass: 'bg-stone-600 text-white',
        softBadgeClass: 'bg-stone-500/15 text-stone-600 dark:text-stone-300 border-stone-500/30',
      };
    case 'google_drive':
      return {
        label: 'GD',
        name: 'Google Drive',
        unitLabel: 'Page',
        solidBadgeClass: 'bg-[#00832d] text-white',
        softBadgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      };
    default:
      return {
        label: 'DOC',
        name: 'Document',
        unitLabel: 'Page',
        solidBadgeClass: 'bg-[#46565C] text-white',
        softBadgeClass: 'bg-[#EFEFE8] dark:bg-[#2A3135] text-[#46565C] dark:text-stone-300 border-stone/30 dark:border-stone/10',
      };
  }
}

/**
 * Normalizes backend upload URLs to same-origin `/uploads/...` paths so `fetch()`
 * leverages Next.js rewrites without cross-origin or port mismatch issues.
 */
export function normalizeDocumentFetchUrl(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('blob:') || url.startsWith('data:')) return url;

  const uploadsMatch = url.match(/^https?:\/\/[^/]+(\/uploads\/.+)$/i);
  if (uploadsMatch && uploadsMatch[1]) {
    return uploadsMatch[1];
  }

  if (url.startsWith('/uploads/')) {
    return url;
  }

  if (url.includes('drive.google.com/file/d/')) {
    const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
  }

  return url;
}

export function hasZipSignature(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 4) return false;
  const bytes = new Uint8Array(buffer, 0, 4);
  return bytes[0] === 0x50 && bytes[1] === 0x4b && (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07);
}

export function hasOleCompoundSignature(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 4) return false;
  const bytes = new Uint8Array(buffer, 0, 4);
  return bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0;
}

export function hasPdfSignature(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 4) return false;
  const bytes = new Uint8Array(buffer, 0, 4);
  // %PDF
  return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
}

