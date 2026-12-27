import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { MindulleSymbol } from '@/components/ui';
import {
  DropCap,
  EndMark,
  GazetteMasthead,
  HairlineRule,
} from '@/components/editorial';
import {
  ArtNouveauBookplateSvg,
  resolveArticleBookplate,
  type BookplateId,
} from '@/components/editorial/bookplates';
import { MonolinePlateSvg } from '@/components/editorial/MonolinePlateSvg';
import {
  HomeArchiveWithPreview,
  type HomeArchiveRowItem,
} from '@/components/blog/HomeArchiveWithPreview';
import {
  curateFrontPageNotes,
  getEditorialDispatchLabel,
  getFrontPagePresentation,
  getLatestPublishedDate,
} from '@/lib/curation';
import { getAllNotes } from '@/lib/notes';

const PRINCIPLES = [
  {
    no: '01',
    name: '규칙이 먼저',
    line: '2px UI 선, 1px 에디토리얼 구분선, 6px 기준선. 바꾼 것과 버린 대안을 이유와 함께 남긴다.',
  },
  {
    no: '02',
    name: '85:15 지면 비율',
    line: '85%의 종이·먹색 조판 그리드와 15%의 앰버 악센트 및 모노라인 도판. 장식은 선 한 줄까지 줄인다.',
  },
  {
    no: '03',
    name: '특집호 단행본',
    line: '흩어진 조각을 하나의 주제로 엮어 특집호(Special Issues)로 묶고, 살아있는 도판으로 검증한다.',
  },
];

function formatEditionDate(isoDate: string): string | undefined {
  if (!isoDate) return undefined;
  const parsed = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function Home() {
  const allNotes = getAllNotes().filter((note) => note.published);
  const { leadNote, subNotes, sideNotes, archiveNotes } =
    curateFrontPageNotes(allNotes);

  const leadDate = (leadNote?.publishedDate || leadNote?.created || '').slice(
    0,
    10
  );
  const latestPublishedDate = getLatestPublishedDate(allNotes);
  const editionDate =
    formatEditionDate(latestPublishedDate || leadDate) || 'Dec 27, 2026';
  const leadPresentation = leadNote
    ? getFrontPagePresentation(leadNote)
    : undefined;
  const leadKicker = leadPresentation?.kicker || '';
  const leadDisplayTitle = leadPresentation?.title || leadNote?.title || '';
  const leadExcerptChars = Array.from((leadNote?.excerpt || '').trim());
  const leadDropCap = leadExcerptChars[0] || '';
  const leadExcerptRest = leadExcerptChars.slice(1).join('');

  const archiveItems: HomeArchiveRowItem[] = archiveNotes.map((note) => {
    const dateLabel = (note.publishedDate || note.created || '').slice(0, 10);
    const categoryLabel =
      note.category ||
      (note.tags && note.tags.length > 0 ? note.tags[0] : 'NOTE');
    const presentation = getFrontPagePresentation(note);
    const resolvedPlate = resolveArticleBookplate({
      slug: note.slug,
      series: note.series,
      category: note.category,
      tags: note.tags,
    });
    return {
      slug: note.slug,
      dateLabel,
      categoryLabel,
      title: presentation.title,
      excerpt: note.excerpt || '',
      series: note.series || undefined,
      tags: note.tags,
      plateId: resolvedPlate.id,
      plateLabel: resolvedPlate.label,
    };
  });

  // Pre-render only the unique Art Nouveau plates referenced on Home (0 KB client path bloat)
  const archivePlateMap: Partial<Record<BookplateId, React.ReactNode>> = {};
  for (const item of archiveItems) {
    if (item.plateId && !archivePlateMap[item.plateId]) {
      archivePlateMap[item.plateId] = (
        <ArtNouveauBookplateSvg
          id={item.plateId}
          className="h-full w-auto max-w-full block"
        />
      );
    }
  }

  return (
    <>
      {/* Broadsheet Front Page: GazetteMasthead + 65:35 Asymmetric Front Page */}
      <section
        className="pt-4 pb-10 md:pt-6 md:pb-12"
        style={{ backgroundColor: 'var(--mds-color-bg-base)' }}
      >
        <Container>
          <div className="max-w-5xl mx-auto">
            <GazetteMasthead
              vol="ED. 06"
              issue="SPECIAL ISSUES"
              dateStr={editionDate}
            />
            <div
              className="text-center font-mono text-xs uppercase mt-1"
              style={{
                color: 'var(--mds-color-text-secondary)',
                letterSpacing: '0.22em',
              }}
            >
              디자인 시스템 · 타이포그래피 · 특집호 발행지
            </div>

            {leadNote ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 pt-8 pb-6">
                {/* Left 2/3 (8 cols): Lead Story + Editorial Plate + 2-Column Sub-Dispatches */}
                <div className="lg:col-span-8 lg:pr-8 flex flex-col justify-between">
                  <div>
                    <div
                      className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase mb-3"
                      style={{ letterSpacing: '0.18em' }}
                    >
                      <span
                        className="font-bold"
                        style={{
                          color: 'var(--mds-color-brand-primary-hover)',
                        }}
                      >
                        LEAD DISPATCH
                      </span>
                      {leadDate && (
                        <span
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          • {leadDate}
                        </span>
                      )}
                      <span
                        style={{ color: 'var(--mds-color-text-secondary)' }}
                      >
                        • {getEditorialDispatchLabel(leadNote)}
                      </span>
                    </div>

                    {leadKicker && (
                      <p
                        className="font-serif italic text-lg sm:text-xl leading-snug keep-all mb-2"
                        style={{ color: 'var(--mds-color-text-secondary)' }}
                      >
                        {leadKicker}
                      </p>
                    )}

                    <Link
                      href={`/notes/${leadNote.slug}`}
                      className="group block min-h-11"
                    >
                      <h2
                        className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold tracking-tight keep-all"
                        style={{
                          color: 'var(--mds-color-text-primary)',
                          lineHeight: 1.2,
                        }}
                      >
                        <span className="mds-link">{leadDisplayTitle}</span>
                      </h2>
                    </Link>

                    {/* Lead Split: Drop-Cap Editorial Copy + ISSUE 01 Art Nouveau Bookplate */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 mt-6 items-start">
                      <div className="sm:col-span-7 flex flex-col justify-between gap-6">
                        {leadDropCap && (
                          <DropCap
                            letter={leadDropCap}
                            className="text-base font-serif keep-all"
                          >
                            <p
                              style={{
                                color: 'var(--mds-color-text-secondary)',
                                lineHeight: 1.82,
                              }}
                            >
                              {leadExcerptRest}
                            </p>
                          </DropCap>
                        )}

                        <div
                          className="pt-4 border-t flex flex-col gap-4"
                          style={{
                            borderColor: 'var(--mds-color-border-subtle)',
                          }}
                        >
                          {leadNote.series && (
                            <div
                              className="font-mono text-xs uppercase"
                              style={{
                                color: 'var(--mds-color-text-secondary)',
                                letterSpacing: '0.12em',
                              }}
                            >
                              SPECIAL ISSUE • {leadNote.series}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-4">
                            <Link
                              href={`/notes/${leadNote.slug}`}
                              className="inline-flex items-center min-h-11 gap-2 border-2 rounded-sm px-5 py-2.5 text-sm font-serif font-bold transition-colors"
                              style={{
                                borderColor: 'var(--mds-color-text-primary)',
                                color: 'var(--mds-color-text-primary)',
                                backgroundColor: 'transparent',
                              }}
                            >
                              <span>기사 전문 읽기</span>
                              <ArrowRight size={15} aria-hidden="true" />
                            </Link>
                            <Link
                              href="/series"
                              className="inline-flex items-center min-h-11 gap-1.5 font-mono text-xs font-bold uppercase mds-link"
                              style={{
                                color: 'var(--mds-color-brand-primary)',
                                letterSpacing: '0.14em',
                              }}
                            >
                              <span>특집호 책장 보기</span>
                              <ArrowRight size={13} aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>

                      <figure
                        className="sm:col-span-5 w-full"
                        data-home-lead-bookplate="issue01"
                      >
                        <Link
                          href={`/notes/${leadNote.slug}`}
                          aria-label={`ISSUE 01 특집호 도판 — ${leadDisplayTitle} 읽기`}
                          className="group block border-2 rounded-sm p-2 transition-colors mds-focus-ring"
                          style={{
                            borderColor: 'var(--mds-color-text-primary)',
                            backgroundColor: 'var(--mds-color-bg-surface)',
                          }}
                        >
                          <div
                            className="border p-2.5"
                            style={{
                              borderColor: 'var(--mds-color-border-subtle)',
                              backgroundColor: 'var(--mds-color-bg-base)',
                              color: 'var(--mds-color-text-primary)',
                            }}
                          >
                            <div className="mds-bookplate-frame">
                              <ArtNouveauBookplateSvg
                                issue="issue01"
                                className="w-full h-full block"
                              />
                            </div>
                          </div>
                        </Link>
                        <figcaption className="mt-2 flex items-baseline justify-between gap-2 font-mono text-xs uppercase">
                          <span
                            style={{
                              color: 'var(--mds-color-text-secondary)',
                              letterSpacing: '0.12em',
                            }}
                          >
                            PLATE I · ISSUE 01 BOOKPLATE
                          </span>
                          <span
                            style={{
                              color: 'var(--mds-color-text-secondary)',
                              letterSpacing: '0.1em',
                            }}
                          >
                            NO. 01
                          </span>
                        </figcaption>
                      </figure>
                    </div>
                  </div>

                  {/* Secondary 2-Column Sub-Dispatches */}
                  {subNotes.length > 0 && (
                    <div
                      className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8 pt-6 border-t"
                      style={{ borderColor: 'var(--mds-color-border-subtle)' }}
                    >
                      {subNotes.map((note) => {
                        const d = (
                          note.publishedDate ||
                          note.created ||
                          ''
                        ).slice(0, 10);
                        const presentation = getFrontPagePresentation(note);
                        return (
                          <Link
                            key={note.slug}
                            href={`/notes/${note.slug}`}
                            className="group block min-h-11 py-1"
                          >
                            <div
                              className="font-mono text-xs uppercase mb-1.5"
                              style={{
                                color: 'var(--mds-color-text-secondary)',
                                letterSpacing: '0.16em',
                              }}
                            >
                              {d || 'DISPATCH'} •{' '}
                              {getEditorialDispatchLabel(note)}
                            </div>
                            {presentation.kicker && (
                              <div
                                className="font-serif italic text-sm mb-1"
                                style={{
                                  color: 'var(--mds-color-brand-primary-hover)',
                                }}
                              >
                                {presentation.kicker}
                              </div>
                            )}
                            <h3
                              className="text-lg font-serif font-bold leading-snug keep-all"
                              style={{
                                color: 'var(--mds-color-text-primary)',
                              }}
                            >
                              <span className="mds-link">
                                {presentation.title}
                              </span>
                            </h3>
                            {note.excerpt && (
                              <p
                                className="mt-2 text-sm leading-relaxed line-clamp-2 keep-all"
                                style={{
                                  color: 'var(--mds-color-text-secondary)',
                                }}
                              >
                                {note.excerpt}
                              </p>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Right 1/3 (4 cols): Editorial Notes Side Column + Monoline Specimen Plate */}
                <aside
                  className="lg:col-span-4 lg:pl-8 lg:border-l flex flex-col justify-between gap-8"
                  style={{ borderColor: 'var(--mds-color-border-subtle)' }}
                >
                  <div>
                    <div
                      className="font-mono text-xs font-bold uppercase pb-3 border-b"
                      style={{
                        color: 'var(--mds-color-brand-primary-hover)',
                        borderColor: 'var(--mds-color-border-subtle)',
                        letterSpacing: '0.18em',
                      }}
                    >
                      FEATURED DISPATCHES • 단신
                    </div>

                    <div
                      className="divide-y"
                      style={{ borderColor: 'var(--mds-color-border-subtle)' }}
                    >
                      {sideNotes.map((note) => {
                        const d = (
                          note.publishedDate ||
                          note.created ||
                          ''
                        ).slice(0, 10);
                        const presentation = getFrontPagePresentation(note);
                        return (
                          <Link
                            key={note.slug}
                            href={`/notes/${note.slug}`}
                            className="group block min-h-11 py-4"
                            style={{
                              borderColor: 'var(--mds-color-border-subtle)',
                            }}
                          >
                            <div
                              className="font-mono text-xs uppercase mb-1"
                              style={{
                                color: 'var(--mds-color-text-secondary)',
                                letterSpacing: '0.14em',
                              }}
                            >
                              {d || 'ISSUE'} • {getEditorialDispatchLabel(note)}
                            </div>
                            {presentation.kicker && (
                              <div
                                className="font-serif italic text-xs mb-1"
                                style={{
                                  color: 'var(--mds-color-brand-primary-hover)',
                                }}
                              >
                                {presentation.kicker}
                              </div>
                            )}
                            <h3
                              className="text-base font-serif font-bold leading-snug keep-all"
                              style={{
                                color: 'var(--mds-color-text-primary)',
                              }}
                            >
                              <span className="mds-link">
                                {presentation.title}
                              </span>
                            </h3>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    className="mt-2 pt-6 border-t"
                    style={{ borderColor: 'var(--mds-color-border-subtle)' }}
                  >
                    <figure
                      data-editorial-monoline-plate=""
                      className="border rounded-sm p-3"
                      style={{
                        borderColor: 'var(--mds-color-border-default)',
                        backgroundColor: 'var(--mds-color-bg-surface)',
                      }}
                    >
                      <div
                        className="flex items-center justify-between gap-2 pb-2 mb-2 border-b font-mono text-xs uppercase"
                        style={{
                          borderColor: 'var(--mds-color-border-subtle)',
                          color: 'var(--mds-color-brand-primary)',
                          letterSpacing: '0.14em',
                        }}
                      >
                        <span className="truncate min-w-0">
                          THE SINGLE SEED
                        </span>
                        <span className="whitespace-nowrap shrink-0">
                          ED. 06
                        </span>
                      </div>
                      <div
                        className="border p-2"
                        style={{
                          borderColor: 'var(--mds-color-border-subtle)',
                          backgroundColor: 'var(--mds-color-bg-base)',
                        }}
                      >
                        <MonolinePlateSvg variant="seed" />
                      </div>
                      <figcaption
                        className="mt-2 flex items-center justify-between gap-2 font-mono text-xs uppercase"
                        style={{
                          color: 'var(--mds-color-text-secondary)',
                          letterSpacing: '0.12em',
                        }}
                      >
                        <span>2PX MONOLINE SPECIMEN</span>
                        <span>85 : 15</span>
                      </figcaption>
                    </figure>
                  </div>
                </aside>
              </div>
            ) : null}
          </div>
        </Container>
      </section>

      {/* Editorial Section Break with Monoline THE SINGLE SEED Mark */}
      <Container>
        <div className="max-w-5xl mx-auto flex items-center gap-5 py-1">
          <HairlineRule thick className="flex-1 my-0" />
          <MindulleSymbol size={24} aria-hidden="true" />
          <HairlineRule thick className="flex-1 my-0" />
        </div>
      </Container>

      {/* Archive Index List + Hover Monoline SVG Plate Preview */}
      <section
        className="py-10 md:py-14"
        style={{ backgroundColor: 'var(--mds-color-bg-base)' }}
      >
        <Container>
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span
                  className="text-xs font-mono font-bold uppercase"
                  style={{
                    color: 'var(--mds-color-brand-primary-hover)',
                    letterSpacing: '0.18em',
                  }}
                >
                  ARCHIVE &amp; BACK ISSUES
                </span>
                <h2
                  className="text-2xl sm:text-3xl font-bold font-serif tracking-tight mt-1"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  지난 특집호와 발행 기록
                </h2>
              </div>
              <Link
                href="/notes"
                className="inline-flex items-center min-h-11 gap-1.5 text-xs font-mono font-semibold tracking-wider uppercase mds-link"
                style={{ color: 'var(--mds-color-text-primary)' }}
              >
                <span>ALL DISPATCHES</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <HomeArchiveWithPreview
              items={archiveItems}
              plateMap={archivePlateMap}
            />

            <div className="mt-14">
              <div
                className="border-t-2 pt-4"
                style={{ borderColor: 'var(--mds-color-text-primary)' }}
              >
                <div className="flex items-center justify-between gap-4">
                  <span
                    className="font-mono text-xs uppercase"
                    style={{
                      color: 'var(--mds-color-text-secondary)',
                      letterSpacing: '0.18em',
                    }}
                  >
                    EDITORIAL PRINCIPLES — 이 발행지의 규칙
                  </span>
                  <MindulleSymbol size={20} aria-hidden="true" />
                </div>
                <ul className="mt-4 grid gap-4 sm:grid-cols-3 sm:gap-8">
                  {PRINCIPLES.map((row) => (
                    <li key={row.no}>
                      <span
                        className="font-mono text-xs tabular-nums"
                        style={{
                          color: 'var(--mds-color-brand-primary-hover)',
                        }}
                      >
                        {row.no}
                      </span>
                      <h3
                        className="mt-1 font-serif text-base font-bold keep-all"
                        style={{ color: 'var(--mds-color-text-primary)' }}
                      >
                        {row.name}
                      </h3>
                      <p
                        className="mt-1 text-sm leading-relaxed keep-all"
                        style={{ color: 'var(--mds-color-text-secondary)' }}
                      >
                        {row.line}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-12 flex items-center gap-4">
              <HairlineRule className="flex-1 my-0" />
              <EndMark className="ml-0" />
              <HairlineRule className="flex-1 my-0" />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
