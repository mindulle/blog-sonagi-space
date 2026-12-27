'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import {
  getEditorialFormatKind,
  type EditorialFormatKind,
} from '@/lib/curation';
import { getSeriesContext } from '@/lib/series';
import type { Note } from '@/lib/notes';

interface NotesGardenProps {
  initialNotes: Note[];
  initialTag?: string | null;
  initialCategory?: string | null;
}

const EDITORIAL_FORMATS: Array<{
  id: EditorialFormatKind;
  label: string;
}> = [
  { id: 'special-issue', label: 'SPECIAL ISSUE' },
  { id: 'reference', label: 'REFERENCE' },
  { id: 'essay', label: 'ESSAY' },
];

function getArchiveFormatMeta(note: Note): {
  label: string;
  isIssue: boolean;
} {
  const seriesContext = getSeriesContext(note.series, note.slug);
  if (seriesContext) {
    return {
      label: `ISSUE ${seriesContext.issueNumber} · EP ${String(seriesContext.seriesOrder).padStart(2, '0')}`,
      isIssue: true,
    };
  }
  const kind = getEditorialFormatKind(note);
  if (kind === 'reference') {
    return { label: 'REFERENCE', isIssue: false };
  }
  return { label: 'ESSAY', isIssue: false };
}

export function NotesGarden({
  initialNotes,
  initialTag = null,
  initialCategory = null,
}: NotesGardenProps) {
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(initialTag);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategory
  );
  const [searchQuery, setSearchQuery] = useState('');

  const formatCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: initialNotes ? initialNotes.length : 0,
      'special-issue': 0,
      reference: 0,
      essay: 0,
    };

    if (initialNotes) {
      initialNotes.forEach((note) => {
        const kind = getEditorialFormatKind(note);
        counts[kind] = (counts[kind] || 0) + 1;
      });
    }
    return counts;
  }, [initialNotes]);

  const filteredNotes = useMemo(() => {
    if (!initialNotes) return [];
    return initialNotes.filter((note) => {
      if (selectedCategory) {
        const noteCat = (note as { category?: string }).category;
        if (
          !noteCat ||
          noteCat.toLowerCase() !== selectedCategory.toLowerCase()
        ) {
          return false;
        }
      }
      if (selectedTag) {
        const hasTag = note.tags?.some(
          (t) => t.toLowerCase() === selectedTag.toLowerCase()
        );
        if (!hasTag) return false;
      }
      if (selectedStage) {
        const kind = getEditorialFormatKind(note);
        if (kind !== selectedStage) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = note.title && note.title.toLowerCase().includes(q);
        const matchesExcerpt =
          note.excerpt && note.excerpt.toLowerCase().includes(q);
        const matchesTags =
          note.tags &&
          Array.isArray(note.tags) &&
          note.tags.some((t) => t.toLowerCase().includes(q));
        const matchesSlug = note.slug && note.slug.toLowerCase().includes(q);
        const matchesSeries =
          note.series && note.series.toLowerCase().includes(q);
        return (
          matchesTitle ||
          matchesExcerpt ||
          matchesTags ||
          matchesSlug ||
          matchesSeries
        );
      }

      return true;
    });
  }, [
    initialNotes,
    selectedTag,
    selectedCategory,
    selectedStage,
    searchQuery,
  ]);

  return (
    <div className="space-y-4 font-mono">
      {selectedCategory && (
        <div
          className="flex items-center justify-between px-3 py-1 border font-mono text-xs"
          style={{
            backgroundColor: 'var(--mds-color-bg-surface)',
            borderColor: 'var(--mds-color-border-default)',
            color: 'var(--mds-color-text-secondary)',
          }}
        >
          <span>
            CATEGORY FILTER:{' '}
            <strong style={{ color: 'var(--mds-color-brand-primary)' }}>
              {selectedCategory.toUpperCase()}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className="inline-flex items-center min-h-11 px-1 underline hover:opacity-80"
          >
            필터 해제 ×
          </button>
        </div>
      )}
      {selectedTag && (
        <div
          className="flex items-center justify-between px-3 py-1 border font-mono text-xs"
          style={{
            backgroundColor: 'var(--mds-color-bg-surface)',
            borderColor: 'var(--mds-color-border-default)',
            color: 'var(--mds-color-text-secondary)',
          }}
        >
          <span>
            TAG FILTER:{' '}
            <strong style={{ color: 'var(--mds-color-brand-primary)' }}>
              #{selectedTag}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setSelectedTag(null)}
            className="inline-flex items-center min-h-11 px-1 underline hover:opacity-80"
          >
            필터 해제 ×
          </button>
        </div>
      )}

      {/* ─── 단일 차분한 에디토리얼 필터 행 (형식 탭 + 인덱스 검색) ─── */}
      <section
        className="select-none"
        aria-label="Index Filter Tabs"
        data-notes-filter-bar=""
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
            <button
              type="button"
              onClick={() => setSelectedStage(null)}
              className="inline-flex items-center min-h-11 border-b-2 transition-colors uppercase tracking-wider"
              style={{
                borderColor:
                  selectedStage === null
                    ? 'var(--mds-color-brand-primary)'
                    : 'transparent',
                color:
                  selectedStage === null
                    ? 'var(--mds-color-brand-primary-hover)'
                    : 'var(--mds-color-text-secondary)',
                fontWeight: selectedStage === null ? 700 : 500,
              }}
            >
              ALL ({formatCounts.all})
            </button>
            {EDITORIAL_FORMATS.map((fmt) => {
              const isActive = selectedStage === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setSelectedStage(isActive ? null : fmt.id)}
                  className="inline-flex items-center min-h-11 border-b-2 transition-colors uppercase tracking-wider"
                  style={{
                    borderColor: isActive
                      ? 'var(--mds-color-brand-primary)'
                      : 'transparent',
                    color: isActive
                      ? 'var(--mds-color-brand-primary-hover)'
                      : 'var(--mds-color-text-secondary)',
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {fmt.label} ({formatCounts[fmt.id] || 0})
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-56">
            <Search
              size={13}
              aria-hidden="true"
              className="absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--mds-color-text-muted)' }}
            />
            <input
              type="text"
              aria-label="아카이브 검색"
              placeholder="Search index..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-11 pl-5 pr-2 py-2 text-xs border-b outline-none transition-colors"
              style={{
                backgroundColor: 'transparent',
                borderColor: 'var(--mds-color-border-default)',
                color: 'var(--mds-color-text-primary)',
              }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor =
                  'var(--mds-color-brand-primary)')
              }
              onBlur={(e) =>
                (e.currentTarget.style.borderColor =
                  'var(--mds-color-border-default)')
              }
            />
          </div>
        </div>
      </section>

      {/* ─── 신문 인덱스형 4단 표 (DATE / FORMAT / TITLE / READ) ─── */}
      {filteredNotes.length === 0 ? (
        <div
          className="p-12 text-center border-t-2 border-b text-xs space-y-2"
          style={{
            borderTopColor: 'var(--mds-color-text-primary)',
            borderBottomColor: 'var(--mds-color-border-default)',
            color: 'var(--mds-color-text-muted)',
          }}
        >
          <div
            className="text-sm font-semibold"
            style={{ color: 'var(--mds-color-text-primary)' }}
          >
            조건에 일치하는 색인 항목이 없습니다.
          </div>
          <p>선택된 형식 필터나 검색어를 조정해 보세요.</p>
        </div>
      ) : (
        <section
          className="border-t-2"
          style={{ borderTopColor: 'var(--mds-color-text-primary)' }}
          aria-label="Notes Index Table"
        >
          <div
            className="hidden md:grid mds-archive-grid px-2 py-2.5 border-b text-xs font-bold uppercase"
            style={{
              borderBottomColor: 'var(--mds-color-border-default)',
              color: 'var(--mds-color-text-muted)',
              letterSpacing: '0.14em',
            }}
          >
            <span>DATE</span>
            <span>FORMAT</span>
            <span>TITLE</span>
            <span className="text-right">READ</span>
          </div>

          <ul className="list-none p-0 m-0">
            {filteredNotes.map((note, idx) => {
              const indexNo = String(idx + 1).padStart(2, '0');
              const dateStr = (note.publishedDate || note.created || '').slice(
                0,
                10
              );
              const formatMeta = getArchiveFormatMeta(note);
              const readMinutes = note.readingMinutes || 1;
              const readLabel = `${readMinutes} MIN`;

              return (
                <li
                  key={note.slug}
                  className="mds-archive-row border-b transition-colors"
                  style={{
                    borderBottomColor: 'var(--mds-color-border-subtle)',
                  }}
                >
                  <Link
                    href={`/notes/${note.slug}`}
                    className="mds-link block px-2 py-3.5 select-text"
                    style={{ textDecoration: 'none' }}
                  >
                    <div className="hidden md:grid mds-archive-grid md:items-baseline">
                      <div className="flex items-baseline gap-2.5 text-xs tabular-nums">
                        <span style={{ color: 'var(--mds-color-text-muted)' }}>
                          {indexNo}
                        </span>
                        <span
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          {dateStr || '—'}
                        </span>
                      </div>

                      <div
                        className="text-xs uppercase truncate tabular-nums"
                        style={{
                          color: formatMeta.isIssue
                            ? 'var(--mds-color-brand-primary-hover)'
                            : 'var(--mds-color-text-secondary)',
                          fontWeight: formatMeta.isIssue ? 700 : 600,
                          letterSpacing: '0.12em',
                        }}
                      >
                        {formatMeta.label}
                      </div>

                      <div className="min-w-0">
                        <h2
                          className="text-base font-bold font-serif tracking-tight truncate"
                          style={{ color: 'var(--mds-color-text-primary)' }}
                        >
                          {note.title}
                        </h2>
                        {note.excerpt && (
                          <p
                            className="mt-0.5 text-xs font-sans truncate"
                            style={{
                              color: 'var(--mds-color-text-secondary)',
                            }}
                          >
                            {note.excerpt}
                          </p>
                        )}
                      </div>

                      <div
                        className="text-right text-xs uppercase tabular-nums whitespace-nowrap"
                        style={{
                          color: 'var(--mds-color-text-muted)',
                          letterSpacing: '0.1em',
                        }}
                      >
                        {readLabel}
                      </div>
                    </div>

                    <div className="md:hidden space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                        <div
                          className="flex items-center gap-2 truncate"
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          <span
                            style={{ color: 'var(--mds-color-text-muted)' }}
                          >
                            {indexNo}
                          </span>
                          <span>·</span>
                          <span>{dateStr || '—'}</span>
                          <span>·</span>
                          <span
                            style={{ color: 'var(--mds-color-text-muted)' }}
                          >
                            {readLabel}
                          </span>
                        </div>
                        <span
                          className="shrink-0 font-mono uppercase"
                          style={{
                            color: formatMeta.isIssue
                              ? 'var(--mds-color-brand-primary-hover)'
                              : 'var(--mds-color-text-secondary)',
                            fontWeight: formatMeta.isIssue ? 700 : 600,
                            letterSpacing: '0.12em',
                          }}
                        >
                          {formatMeta.label}
                        </span>
                      </div>
                      <h2
                        className="text-base font-bold font-serif tracking-tight"
                        style={{ color: 'var(--mds-color-text-primary)' }}
                      >
                        {note.title}
                      </h2>
                      {note.excerpt && (
                        <p
                          className="text-xs font-sans truncate"
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          {note.excerpt}
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
