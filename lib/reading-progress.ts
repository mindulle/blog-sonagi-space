export const READ_SLUGS_STORAGE_KEY = 'mds:blog-read-slugs';
export const READ_PROGRESS_EVENT = 'mds:read-progress-change';

/**
 * Read completed article slugs from localStorage safely.
 */
export function readCompletedSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(READ_SLUGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed.filter(
          (item): item is string =>
            typeof item === 'string' && item.trim().length > 0
        )
      )
    );
  } catch {
    return [];
  }
}

/**
 * Mark an essay slug as read in localStorage and broadcast change.
 * Returns the updated deduplicated slug array.
 */
export function markSlugRead(slug: string): string[] {
  const clean = slug.trim();
  const current = readCompletedSlugs();
  if (!clean) return current;
  if (current.includes(clean)) return current;

  const updated = [...current, clean];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        READ_SLUGS_STORAGE_KEY,
        JSON.stringify(updated)
      );
    } catch {
      // ignore storage quota/privacy restrictions
    }
    window.dispatchEvent(
      new CustomEvent(READ_PROGRESS_EVENT, { detail: updated })
    );
  }
  return updated;
}

export function isSlugRead(slug: string, completed?: string[]): boolean {
  const list = completed ?? readCompletedSlugs();
  return list.includes(slug);
}

export interface SeriesReadProgress {
  completed: number;
  total: number;
  percent: number;
  isComplete: boolean;
}

export function getSeriesReadProgress(
  entrySlugs: string[],
  completedSlugs: string[]
): SeriesReadProgress {
  const total = entrySlugs.length;
  if (total === 0) {
    return { completed: 0, total: 0, percent: 0, isComplete: false };
  }
  const completedSet = new Set(completedSlugs);
  const completed = entrySlugs.filter((slug) => completedSet.has(slug)).length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
    isComplete: completed >= total,
  };
}
