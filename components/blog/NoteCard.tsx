'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { GrowthGlyph, normalizeStage } from './GrowthGlyph';
import type { GrowthStage } from './GrowthGlyph';

interface Note {
  slug: string;
  title: string;
  excerpt: string;
  tags: string[];
  status?: GrowthStage;
  created?: string;
  publishedDate?: string;
}

const STAGE_LABEL: Record<string, string> = {
  seed: 'SEED',
  sprout: 'SPROUT',
  rosette: 'ROSETTE',
  pappus: 'PAPPUS',
};

export function NoteCard({ note }: { note: Note }) {
  const dateStr = (note.publishedDate || note.created || '').slice(0, 10);
  const stage = note.status ? normalizeStage(note.status) : null;

  return (
    <Link
      href={`/notes/${note.slug}`}
      className="group flex flex-col justify-between h-full p-6 sm:p-7 border rounded-none transition-colors hover:bg-[var(--mds-color-bg-surface)] select-text"
      style={{
        borderColor: 'var(--mds-color-border-default)',
        backgroundColor: 'var(--mds-color-bg-base)',
        textDecoration: 'none',
      }}
    >
      <div>
        {/* 상단 메타: 생장 단계(강조) · 날짜(보조) */}
        <div className="flex items-center justify-between gap-3 pb-3.5 mb-4 border-b border-[var(--mds-color-border-subtle)] font-mono">
          {stage ? (
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase"
              style={{ color: 'var(--mds-color-brand-primary-hover)' }}
            >
              <GrowthGlyph
                stage={stage}
                size={12}
                strokeColor="var(--mds-color-brand-primary-hover)"
              />
              <span>{STAGE_LABEL[stage]}</span>
            </span>
          ) : (
            <span />
          )}
          {dateStr && (
            <span
              className="text-[11px] tabular-nums"
              style={{ color: 'var(--mds-color-text-muted)' }}
            >
              {dateStr}
            </span>
          )}
        </div>

        {/* 제목 + 요약 ([[slug]] 라벨 제거) */}
        <div className="space-y-2.5">
          <h2
            className="text-lg sm:text-xl font-bold font-serif leading-snug tracking-tight keep-all group-hover:underline"
            style={{ color: 'var(--mds-color-text-primary)' }}
          >
            {note.title}
          </h2>
          {note.excerpt && (
            <p
              className="text-sm font-sans leading-relaxed line-clamp-2 keep-all"
              style={{ color: 'var(--mds-color-text-secondary)' }}
            >
              {note.excerpt}
            </p>
          )}
        </div>
      </div>

      {/* 하단: 태그(보조 메타) + 이동 화살표 */}
      <div className="flex items-center justify-between gap-3 pt-5 mt-5 border-t border-[var(--mds-color-border-subtle)] font-mono text-[11px]">
        <div
          className="flex items-center gap-2.5 truncate"
          style={{ color: 'var(--mds-color-text-muted)' }}
        >
          {note.tags && note.tags.length > 0 ? (
            note.tags.slice(0, 2).map((t) => (
              <span key={t} className="truncate">
                #{t}
              </span>
            ))
          ) : (
            <span>NOTE</span>
          )}
        </div>
        <ArrowUpRight
          size={15}
          className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          style={{ color: 'var(--mds-color-text-secondary)' }}
        />
      </div>
    </Link>
  );
}
