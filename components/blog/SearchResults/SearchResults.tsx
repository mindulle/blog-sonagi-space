'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Post } from '@/types/blog';

function renderHighlightedText(text: string, query: string) {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, idx) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark
        key={idx}
        className="px-0.5 font-semibold"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--mds-color-brand-primary) 22%, transparent)',
          color: 'var(--mds-color-text-primary)',
        }}
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

type SearchResultsProps = {
  results: Post[];
  query: string;
  isLoading?: boolean;
};

export function SearchResults({
  results,
  query,
  isLoading,
}: SearchResultsProps) {
  if (isLoading) {
    return (
      <div
        className="border-t divide-y"
        style={{ borderColor: 'var(--mds-color-border-subtle)' }}
      >
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="py-6 animate-pulse"
            style={{ borderColor: 'var(--mds-color-border-subtle)' }}
          >
            <div
              className="h-5 w-2/3 mb-3"
              style={{ backgroundColor: 'var(--mds-color-bg-overlay)' }}
            />
            <div
              className="h-4 w-full mb-2"
              style={{ backgroundColor: 'var(--mds-color-bg-overlay)' }}
            />
            <div
              className="h-4 w-1/2"
              style={{ backgroundColor: 'var(--mds-color-bg-overlay)' }}
            />
          </div>
        ))}
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div
        className="border-y py-12 text-center space-y-2"
        style={{ borderColor: 'var(--mds-color-border-subtle)' }}
      >
        <p
          className="font-mono text-xs uppercase tracking-widest"
          style={{ color: 'var(--mds-color-brand-primary)' }}
        >
          NO MATCHING DISPATCHES
        </p>
        <p
          className="text-base font-serif"
          style={{ color: 'var(--mds-color-text-secondary)' }}
        >
          &quot;{query}&quot;에 대한 검색 결과가 없습니다. 다른 키워드로
          찾아보세요.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs uppercase tracking-widest"
        style={{ color: 'var(--mds-color-text-secondary)' }}
      >
        <span>
          FOUND{' '}
          <strong style={{ color: 'var(--mds-color-brand-primary)' }}>
            {results.length}
          </strong>{' '}
          RESULT{results.length !== 1 ? 'S' : ''} FOR &quot;{query}&quot;
        </span>
      </div>

      <div
        className="border-t"
        style={{ borderColor: 'var(--mds-color-border-subtle)' }}
      >
        {results.map((post) => {
          const dateLabel = (post.date || '').slice(0, 10);
          const href =
            (post as { published?: boolean }).published === false
              ? `/notes/${post.slug}`
              : `/notes/${post.slug}`;

          return (
            <Link
              key={post.slug}
              href={href}
              className="group block border-b py-6 transition-colors hover:bg-[var(--mds-color-bg-surface)] px-2 -mx-2 select-text"
              style={{
                borderColor: 'var(--mds-color-border-subtle)',
                textDecoration: 'none',
              }}
            >
              <article className="grid md:grid-cols-12 gap-3 md:gap-6 items-baseline">
                <div className="md:col-span-3 flex flex-wrap items-center gap-2 font-mono text-xs">
                  {dateLabel && (
                    <time
                      dateTime={post.date}
                      className="tabular-nums"
                      style={{ color: 'var(--mds-color-text-secondary)' }}
                    >
                      {dateLabel}
                    </time>
                  )}
                  {post.category && (
                    <span
                      className="uppercase tracking-wider font-bold"
                      style={{ color: 'var(--mds-color-brand-primary)' }}
                    >
                      · {post.category}
                    </span>
                  )}
                  {post.readingTime ? (
                    <span
                      className="uppercase tracking-wider tabular-nums"
                      style={{ color: 'var(--mds-color-text-muted)' }}
                    >
                      · {post.readingTime}M
                    </span>
                  ) : null}
                </div>

                <div className="md:col-span-8">
                  <h2
                    className="text-lg sm:text-xl font-bold font-serif tracking-tight keep-all group-hover:underline"
                    style={{ color: 'var(--mds-color-text-primary)' }}
                  >
                    {renderHighlightedText(post.title, query)}
                  </h2>

                  {post.description && (
                    <p
                      className="mt-1.5 text-sm font-sans leading-relaxed line-clamp-2 keep-all"
                      style={{ color: 'var(--mds-color-text-secondary)' }}
                    >
                      {renderHighlightedText(post.description, query)}
                    </p>
                  )}

                  {post.tags && post.tags.length > 0 && (
                    <div
                      className="mt-2.5 flex flex-wrap gap-2 font-mono text-xs"
                      style={{ color: 'var(--mds-color-text-muted)' }}
                    >
                      {post.tags.slice(0, 4).map((tag) => (
                        <span key={tag}>#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="hidden md:flex md:col-span-1 justify-end pr-2">
                  <ArrowUpRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: 'var(--mds-color-text-secondary)' }}
                  />
                </div>
              </article>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
