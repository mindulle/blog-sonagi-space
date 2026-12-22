import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import {
  BotanicalColophonOrnament,
  BotanicalSpecimenFigure,
  DropCap,
  EndMark,
  GazetteMasthead,
  HairlineRule,
} from '@/components/editorial';
import {
  curateFrontPageNotes,
  getFrontPagePresentation,
} from '@/lib/curation';
import { getAllNotes } from '@/lib/notes';

const PRINCIPLES = [
  {
    no: '01',
    name: '기록이 먼저',
    line: '바꾼 것은 남긴다. 바꾸지 않기로 한 것도 이유와 함께 남긴다.',
  },
  {
    no: '02',
    name: '괘선과 여백',
    line: '85%의 조판 그리드와 15%의 보태니컬 선화. 장식은 선 한 줄까지 줄인다.',
  },
  {
    no: '03',
    name: '완결보다 성장',
    line: '씨앗(Seed)으로 공개하고, 물을 주며 단단한 지식으로 키운다.',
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
  const allNotes = getAllNotes();
  const { leadNote, subNotes, sideNotes, archiveNotes } =
    curateFrontPageNotes(allNotes);

  const leadDate = (leadNote?.publishedDate || leadNote?.created || '').slice(
    0,
    10
  );
  const editionDate = formatEditionDate(leadDate);
  const leadPresentation = leadNote
    ? getFrontPagePresentation(leadNote)
    : undefined;
  const leadKicker = leadPresentation?.kicker || '';
  const leadDisplayTitle = leadPresentation?.title || leadNote?.title || '';
  const leadExcerptChars = Array.from((leadNote?.excerpt || '').trim());
  const leadDropCap = leadExcerptChars[0] || '';
  const leadExcerptRest = leadExcerptChars.slice(1).join('');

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
              vol="VOL. 01"
              issue="FRONT PAGE"
              dateStr={editionDate}
            />
            <div
              className="text-center font-mono text-xs uppercase mt-1"
              style={{
                color: 'var(--mds-color-text-secondary)',
                letterSpacing: '0.22em',
              }}
            >
              디자인 · 타이포그래피 · 디지털 정원 저널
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
                      {leadNote.status && (
                        <span
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          • {leadNote.status}
                        </span>
                      )}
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

                    {/* Lead Split: Drop-Cap Editorial Copy + Studio Desk Visual Plate */}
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
                              SERIES • {leadNote.series}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-4">
                            <Link
                              href={`/notes/${leadNote.slug}`}
                              className="inline-flex items-center min-h-11 gap-2 border-2 px-5 py-2.5 text-sm font-serif font-bold transition-colors"
                              style={{
                                borderColor: 'var(--mds-color-text-primary)',
                                color: 'var(--mds-color-text-primary)',
                                backgroundColor: 'transparent',
                              }}
                            >
                              <span>기사 전문 읽기</span>
                              <ArrowRight size={15} aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>

                      <figure className="sm:col-span-5 w-full">
                        <div
                          className="border p-1.5"
                          style={{
                            borderColor: 'var(--mds-color-border-default)',
                            backgroundColor: 'var(--mds-color-bg-surface)',
                          }}
                        >
                          <Image
                            src="/editorial/editorial-desk-specimen.webp"
                            alt="햇살이 드는 원목 책상 위에 펼쳐진 빈 노트, 그리드 조판 시트, 만년필과 마른 들풀 표본"
                            width={1200}
                            height={1600}
                            sizes="(max-width: 640px) 100vw, 260px"
                            priority
                            className="w-full h-auto block"
                          />
                        </div>
                        <figcaption className="mt-2 flex items-baseline justify-between gap-2 font-mono text-xs uppercase">
                          <span
                            style={{
                              color: 'var(--mds-color-text-secondary)',
                              letterSpacing: '0.12em',
                            }}
                          >
                            PLATE I — FIELD DESK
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
                              {d || 'DISPATCH'}
                              {note.status ? ` • ${note.status}` : ''}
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

                {/* Right 1/3 (4 cols): Garden Notes Side Column + Woodcut Botanical Plate */}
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
                      GARDEN NOTES • 단신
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
                              {d || 'SEED'}
                              {note.status ? ` • ${note.status}` : ''}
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
                    className="pt-5 border-t"
                    style={{ borderColor: 'var(--mds-color-border-subtle)' }}
                  >
                    <BotanicalSpecimenFigure />
                  </div>
                </aside>
              </div>
            ) : null}
          </div>
        </Container>
      </section>

      {/* Botanical Section Break with Dispersing Pappus Woodcut Ornament */}
      <Container>
        <div className="max-w-5xl mx-auto flex items-center gap-5 py-1">
          <HairlineRule thick className="flex-1 my-0" />
          <BotanicalColophonOrnament variant="pappus" width={54} />
          <HairlineRule thick className="flex-1 my-0" />
        </div>
      </Container>

      {/* Archive Index List */}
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
                  지난 지면과 정원 기록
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

            {archiveNotes.length > 0 && (
              <div
                className="border-t"
                style={{ borderColor: 'var(--mds-color-border-subtle)' }}
              >
                {archiveNotes.map((note) => {
                  const dateLabel = (
                    note.publishedDate ||
                    note.created ||
                    ''
                  ).slice(0, 10);
                  const categoryLabel =
                    note.category ||
                    (note.tags && note.tags.length > 0 ? note.tags[0] : 'NOTE');
                  const presentation = getFrontPagePresentation(note);

                  return (
                    <Link
                      key={note.slug}
                      href={`/notes/${note.slug}`}
                      className="group block border-b py-5 transition-colors hover:bg-bg-surface px-2 -mx-2 mds-link"
                      style={{
                        borderColor: 'var(--mds-color-border-subtle)',
                      }}
                    >
                      <div className="grid md:grid-cols-12 gap-2 md:gap-6 items-baseline">
                        <div className="md:col-span-3 flex items-center gap-3 font-mono text-xs">
                          <span
                            style={{ color: 'var(--mds-color-text-secondary)' }}
                          >
                            {dateLabel || 'UNDATED'}
                          </span>
                          <span
                            className="uppercase tracking-wider"
                            style={{
                              color: 'var(--mds-color-text-secondary)',
                            }}
                          >
                            {categoryLabel}
                          </span>
                        </div>

                        <div className="md:col-span-8">
                          <h3
                            className="font-serif font-bold tracking-tight keep-all text-lg sm:text-xl"
                            style={{ color: 'var(--mds-color-text-primary)' }}
                          >
                            {presentation.title}
                          </h3>
                        </div>

                        <div className="hidden md:flex md:col-span-1 justify-end pr-2">
                          <ArrowUpRight
                            size={18}
                            aria-hidden="true"
                            className="mds-nudge group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            style={{ color: 'var(--mds-color-text-secondary)' }}
                          />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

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
                    EDITORIAL PRINCIPLES — 이 지면의 규칙
                  </span>
                  <BotanicalColophonOrnament variant="sprout" width={40} />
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
