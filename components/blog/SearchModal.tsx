'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Search, X } from 'lucide-react';

export interface SearchModalNoteItem {
  slug: string;
  title: string;
  excerpt: string;
  series?: string;
  issueNumber?: string;
  seriesOrder?: number;
  tags: string[];
  category?: string;
}

export interface SearchModalSeriesItem {
  series: string;
  issueNumber: string;
  subtitle: string;
  total: number;
}

export interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  notes: SearchModalNoteItem[];
  seriesList?: SearchModalSeriesItem[];
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
  onNavigate?: (href: string) => void;
}

interface FlatResultItem {
  id: string;
  kind: 'series' | 'note';
  href: string;
  badge: string;
  isIssue: boolean;
  title: string;
  subtitle: string;
}

/**
 * Returns true when focus/target is an editable control where pressing `/`
 * should type normally instead of opening the global search modal.
 */
export function isSearchShortcutEditableTarget(
  target: EventTarget | null
): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as HTMLElement;
  const tag = el.tagName?.toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el.isContentEditable) return true;
  if (typeof el.getAttribute === 'function') {
    const ce = el.getAttribute('contenteditable');
    if (ce === '' || ce === 'true' || ce === 'plaintext-only') return true;
  }
  if (
    typeof el.closest === 'function' &&
    el.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]')
  ) {
    return true;
  }
  return false;
}

export function SearchModal({
  isOpen,
  onClose,
  notes,
  seriesList = [],
  triggerRef,
  onNavigate,
}: SearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const normalizedQuery = query.trim().toLowerCase();

  const matchingSeries = useMemo<FlatResultItem[]>(() => {
    const items = seriesList.filter((item) => {
      if (!normalizedQuery) return true;
      const haystack =
        `${item.series} ${item.subtitle} issue ${item.issueNumber}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });

    return items.map((item) => ({
      id: `series:${item.series}`,
      kind: 'series',
      href: `/series/${encodeURIComponent(item.series)}`,
      badge: `ISSUE ${item.issueNumber}`,
      isIssue: true,
      title: item.series,
      subtitle: `${item.total} PARTS · ${item.subtitle}`,
    }));
  }, [seriesList, normalizedQuery]);

  const matchingNotes = useMemo<FlatResultItem[]>(() => {
    const filtered = notes.filter((note) => {
      if (!normalizedQuery) return true;
      const haystack = [
        note.title,
        note.excerpt,
        note.slug,
        note.series || '',
        note.issueNumber ? `issue ${note.issueNumber}` : '',
        note.category || '',
        ...note.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });

    const sliced = normalizedQuery ? filtered.slice(0, 10) : filtered.slice(0, 6);

    return sliced.map((note) => {
      const isIssue = Boolean(note.issueNumber);
      const badge = note.issueNumber
        ? `ISSUE ${note.issueNumber}`
        : note.category?.toLowerCase() === 'essay'
          ? 'ESSAY'
          : 'REFERENCE';
      return {
        id: `note:${note.slug}`,
        kind: 'note',
        href: `/notes/${note.slug}`,
        badge,
        isIssue,
        title: note.title,
        subtitle: note.excerpt,
      };
    });
  }, [notes, normalizedQuery]);

  const flatResults = useMemo(
    () => [...matchingSeries, ...matchingNotes],
    [matchingSeries, matchingNotes]
  );

  const clampedActiveIndex =
    flatResults.length > 0 ? Math.min(activeIndex, flatResults.length - 1) : 0;

  const navigateTo = (href: string) => {
    onClose();
    if (onNavigate) {
      onNavigate(href);
    } else {
      router.push(href);
    }
  };

  const closeAndRestoreFocus = () => {
    onClose();
    window.requestAnimationFrame(() => {
      triggerRef?.current?.focus();
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const frameId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeAndRestoreFocus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (flatResults.length > 0) {
        setActiveIndex((prev) => (prev + 1) % flatResults.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (flatResults.length > 0) {
        setActiveIndex(
          (prev) => (prev - 1 + flatResults.length) % flatResults.length
        );
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = flatResults[clampedActiveIndex];
      if (target) {
        navigateTo(target.href);
      } else if (query.trim()) {
        navigateTo(`/search?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  const fullSearchHref = query.trim()
    ? `/search?q=${encodeURIComponent(query.trim())}`
    : '/search';

  const seriesCount = matchingSeries.length;

  return (
    <div
      className="mds-search-backdrop"
      data-search-backdrop=""
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeAndRestoreFocus();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="발행지 검색"
        data-search-modal=""
        className="mds-search-dialog"
      >
        {/* Top Input Row */}
        <div className="mds-search-input-row flex items-center gap-3 px-4 py-2">
          <Search
            size={18}
            strokeWidth={2}
            aria-hidden="true"
            className="shrink-0"
            style={{ color: 'var(--mds-color-brand-primary)' }}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            aria-label="특집호와 발행 기록 검색"
            placeholder="특집호, 디자인 토큰, 에세이 검색..."
            data-search-input=""
            className="mds-search-input flex-1 min-h-11 text-sm font-sans outline-none"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--mds-color-text-primary)',
            }}
          />
          <button
            type="button"
            onClick={closeAndRestoreFocus}
            aria-label="검색 닫기"
            className="inline-flex items-center justify-center min-h-11 min-w-11 shrink-0 cursor-pointer mds-focus-ring"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--mds-color-text-secondary)',
            }}
          >
            <X size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Instant Results List */}
        <div
          role="listbox"
          aria-label="검색 결과"
          className="overflow-y-auto mds-rail-scroll divide-y"
          style={{ borderColor: 'var(--mds-color-border-subtle)' }}
        >
          {flatResults.length === 0 ? (
            <div
              className="px-5 py-10 text-center space-y-2"
              style={{ color: 'var(--mds-color-text-muted)' }}
            >
              <p
                className="font-serif text-base font-bold"
                style={{ color: 'var(--mds-color-text-primary)' }}
              >
                일치하는 특집호나 기록이 없습니다.
              </p>
              <p className="font-mono text-xs">
                다른 키워드를 입력하거나 전체 검색 페이지에서 찾아보세요.
              </p>
            </div>
          ) : (
            <>
              {matchingSeries.length > 0 && (
                <div className="py-2">
                  <div
                    className="px-4 py-1.5 font-mono text-xs font-bold uppercase"
                    style={{
                      color: 'var(--mds-color-text-muted)',
                      letterSpacing: '0.16em',
                    }}
                  >
                    SPECIAL ISSUES
                  </div>
                  {matchingSeries.map((item, idx) => {
                    const isSelected = clampedActiveIndex === idx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        data-search-result={item.id}
                        data-selected={isSelected ? 'true' : 'false'}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => navigateTo(item.href)}
                        className="mds-search-item w-full text-left px-4 py-3 flex items-baseline justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span
                              className="font-mono text-xs font-bold uppercase shrink-0"
                              style={{
                                color: 'var(--mds-color-brand-primary-hover)',
                                letterSpacing: '0.12em',
                              }}
                            >
                              {item.badge}
                            </span>
                            <span
                              className="font-serif text-sm sm:text-base font-bold truncate"
                              style={{ color: 'var(--mds-color-text-primary)' }}
                            >
                              {item.title}
                            </span>
                          </div>
                          <p
                            className="text-xs font-sans truncate"
                            style={{ color: 'var(--mds-color-text-secondary)' }}
                          >
                            {item.subtitle}
                          </p>
                        </div>
                        <ArrowUpRight
                          size={14}
                          aria-hidden="true"
                          className="shrink-0"
                          style={{
                            color: isSelected
                              ? 'var(--mds-color-brand-primary)'
                              : 'var(--mds-color-text-muted)',
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {matchingNotes.length > 0 && (
                <div className="py-2">
                  <div
                    className="px-4 py-1.5 font-mono text-xs font-bold uppercase"
                    style={{
                      color: 'var(--mds-color-text-muted)',
                      letterSpacing: '0.16em',
                    }}
                  >
                    PUBLISHED DISPATCHES
                  </div>
                  {matchingNotes.map((item, idx) => {
                    const flatIdx = seriesCount + idx;
                    const isSelected = clampedActiveIndex === flatIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        data-search-result={item.id}
                        data-selected={isSelected ? 'true' : 'false'}
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={() => navigateTo(item.href)}
                        className="mds-search-item w-full text-left px-4 py-3 flex items-baseline justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span
                              className="font-mono text-xs font-semibold uppercase shrink-0"
                              style={{
                                color: item.isIssue
                                  ? 'var(--mds-color-brand-primary-hover)'
                                  : 'var(--mds-color-text-muted)',
                                letterSpacing: '0.12em',
                              }}
                            >
                              {item.badge}
                            </span>
                            <span
                              className="font-serif text-sm sm:text-base font-bold truncate"
                              style={{ color: 'var(--mds-color-text-primary)' }}
                            >
                              {item.title}
                            </span>
                          </div>
                          {item.subtitle && (
                            <p
                              className="text-xs font-sans truncate"
                              style={{
                                color: 'var(--mds-color-text-secondary)',
                              }}
                            >
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight
                          size={14}
                          aria-hidden="true"
                          className="shrink-0"
                          style={{
                            color: isSelected
                              ? 'var(--mds-color-brand-primary)'
                              : 'var(--mds-color-text-muted)',
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Quiet Footer */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-t font-mono text-xs"
          style={{
            borderColor: 'var(--mds-color-border-default)',
            backgroundColor: 'var(--mds-color-bg-surface)',
            color: 'var(--mds-color-text-muted)',
          }}
        >
          <span className="hidden sm:inline">↑↓ 이동 · ↵ 열기 · ESC 닫기</span>
          <Link
            href={fullSearchHref}
            onClick={() => onClose()}
            className="inline-flex items-center min-h-11 gap-1 mds-link uppercase"
            style={{
              color: 'var(--mds-color-brand-primary-hover)',
              letterSpacing: '0.1em',
            }}
          >
            <span>전체 검색(/search)</span>
            <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
