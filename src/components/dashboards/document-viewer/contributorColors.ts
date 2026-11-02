export interface DocumentChangeItem {
  target: string;
  before?: string;
  after?: string;
  pageOrSheet?: number;
}

export interface DocumentRevision {
  id: string;
  document_id: string;
  user_id?: string | null;
  author_name: string;
  author_email?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  avatar_url?: string | null;
  job_title?: string | null;
  version_number: number;
  action_type:
    | 'uploaded'
    | 'edited'
    | 'title_updated'
    | 'collaborator_invited'
    | 'comment_added'
    | 'comment_resolved'
    | 'status_changed'
    | string;
  summary: string;
  changes?: DocumentChangeItem[] | string;
  file_url?: string | null;
  file_size?: number | null;
  created_at: string;
}

export interface ContributorPalette {
  badgeClass: string;
  softBgClass: string;
  borderClass: string;
  gutterClass: string;
  dotClass: string;
  hex: string;
  tintHex: string;
}

const PALETTES: ContributorPalette[] = [
  {
    badgeClass: 'bg-emerald-600 text-white',
    softBgClass: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    borderClass: 'border-emerald-500/60',
    gutterClass: 'bg-emerald-500',
    dotClass: 'bg-emerald-500',
    hex: '#059669',
    tintHex: 'rgba(16, 185, 129, 0.12)',
  },
  {
    badgeClass: 'bg-sky-600 text-white',
    softBgClass: 'bg-sky-500/10 dark:bg-sky-500/15',
    borderClass: 'border-sky-500/60',
    gutterClass: 'bg-sky-500',
    dotClass: 'bg-sky-500',
    hex: '#0284c7',
    tintHex: 'rgba(14, 165, 233, 0.12)',
  },
  {
    badgeClass: 'bg-amber-600 text-white',
    softBgClass: 'bg-amber-500/12 dark:bg-amber-500/15',
    borderClass: 'border-amber-500/60',
    gutterClass: 'bg-amber-500',
    dotClass: 'bg-amber-500',
    hex: '#d97706',
    tintHex: 'rgba(245, 158, 11, 0.14)',
  },
  {
    badgeClass: 'bg-violet-600 text-white',
    softBgClass: 'bg-violet-500/10 dark:bg-violet-500/15',
    borderClass: 'border-violet-500/60',
    gutterClass: 'bg-violet-500',
    dotClass: 'bg-violet-500',
    hex: '#7c3aed',
    tintHex: 'rgba(139, 92, 246, 0.12)',
  },
  {
    badgeClass: 'bg-rose-600 text-white',
    softBgClass: 'bg-rose-500/10 dark:bg-rose-500/15',
    borderClass: 'border-rose-500/60',
    gutterClass: 'bg-rose-500',
    dotClass: 'bg-rose-500',
    hex: '#e11d48',
    tintHex: 'rgba(244, 63, 94, 0.12)',
  },
  {
    badgeClass: 'bg-teal-600 text-white',
    softBgClass: 'bg-teal-500/10 dark:bg-teal-500/15',
    borderClass: 'border-teal-500/60',
    gutterClass: 'bg-teal-500',
    dotClass: 'bg-teal-500',
    hex: '#0d9488',
    tintHex: 'rgba(20, 184, 166, 0.12)',
  },
];

export function getContributorPalette(identifier?: string | null): ContributorPalette {
  const key = (identifier || 'anonymous').trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return PALETTES[hash % PALETTES.length];
}

export function normalizeRevisionChanges(
  changes?: DocumentChangeItem[] | string | null
): DocumentChangeItem[] {
  if (!changes) return [];
  if (Array.isArray(changes)) return changes;
  if (typeof changes === 'string') {
    try {
      const parsed = JSON.parse(changes);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

export interface TargetHighlightInfo {
  target: string;
  authorName: string;
  versionNumber: number;
  createdAt: string;
  before?: string;
  after?: string;
  pageOrSheet?: number;
  palette: ContributorPalette;
}

/**
 * Aggregates revision `changes[]` (revisions ordered newest-first) into a lookup map
 * keyed by `target` (e.g. "Line 12", "Paragraph 3", "Financials!B4", "Slide 2").
 */
export function buildTargetHighlightMap(
  revisions: DocumentRevision[] = []
): Map<string, TargetHighlightInfo> {
  const map = new Map<string, TargetHighlightInfo>();

  // Iterate newest-first so the most recent edit on a target wins
  for (const rev of revisions) {
    if (rev.action_type !== 'edited') continue;
    const list = normalizeRevisionChanges(rev.changes);
    const palette = getContributorPalette(rev.user_id || rev.author_email || rev.author_name);

    for (const item of list) {
      if (!item?.target) continue;
      if (!map.has(item.target)) {
        map.set(item.target, {
          target: item.target,
          authorName: rev.author_name,
          versionNumber: rev.version_number,
          createdAt: rev.created_at,
          before: item.before,
          after: item.after,
          pageOrSheet: item.pageOrSheet,
          palette,
        });
      }
    }
  }

  return map;
}

