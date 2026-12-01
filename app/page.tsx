import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import {
  DropCap,
  EndMark,
  GazetteMasthead,
  HairlineRule,
} from '@/components/editorial';
import { getAllNotes } from '@/lib/notes';

function DandelionSpotIllustration() {
  return (
    <svg
      data-motif="figure"
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="민들레 홀씨 1도 펜 선화 스팟 삽화"
      tabIndex={0}
      className="mds-dandelion-figure w-32 h-32 md:w-36 md:h-36 mx-auto select-none cursor-pointer"
    >
      <g className="mds-dandelion-head">
      <path
        d="M112 222 C112 184, 114 152, 118 118"
        stroke="var(--mds-color-text-primary)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle
        cx="118"
        cy="112"
        r="5"
        fill="var(--mds-color-bg-base)"
        stroke="var(--mds-color-text-primary)"
        strokeWidth="2"
      />
      {[
        [118, 112, 74, 72],
        [118, 112, 92, 54],
        [118, 112, 118, 46],
        [118, 112, 144, 54],
        [118, 112, 162, 74],
        [118, 112, 166, 102],
        [118, 112, 156, 130],
        [118, 112, 82, 138],
        [118, 112, 68, 106],
      ].map(([x1, y1, x2, y2], idx) => (
        <g key={idx}>
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="var(--mds-color-text-primary)"
            strokeWidth="1.25"
            strokeOpacity="0.85"
          />
          <path
            d={`M${x2 - 6} ${y2 - 5} Q${x2} ${y2 + 2} ${x2 + 6} ${y2 - 5}`}
            stroke="var(--mds-color-text-primary)"
            strokeWidth="1.25"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
      </g>
      <g transform="translate(178, 42) rotate(22)">
        <g className="mds-dandelion-seed">
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="20"
          stroke="var(--mds-color-brand-primary)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M-8 -5 Q0 2 8 -5"
          stroke="var(--mds-color-brand-primary)"
          strokeWidth="1.75"
          fill="none"
          strokeLinecap="round"
        />
        <ellipse
          cx="0"
          cy="23"
          rx="2.5"
          ry="4.5"
          fill="var(--mds-color-brand-primary)"
        />
        </g>
      </g>
    </svg>
  );
}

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

export default function Home() {
  const allNotes = getAllNotes().filter((n) => n.published);
  const leadNote = allNotes[0];
  const subNotes = allNotes.slice(1, 3);
  const sideNotes = allNotes.slice(3, 5);
  const archiveNotes = allNotes.slice(6, 11);

  const leadDate = (leadNote?.publishedDate || leadNote?.created || '').slice(
    0,
    10
  );
  const leadTitleParts = (leadNote?.title || '')
    .split('—')
    .map((part) => part.trim())
    .filter(Boolean);
  const leadKicker = leadTitleParts.length > 1 ? leadTitleParts[0] : '';
  const leadDisplayTitle =
    leadTitleParts.length > 1
      ? leadTitleParts.slice(1).join(' — ')
      : leadNote?.title;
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
            <GazetteMasthead vol="VOL. 01" issue="FRONT PAGE" />
            <div
              className="text-center font-mono text-xs uppercase tracking-[0.22em] mt-1"
              style={{ color: 'var(--mds-color-text-secondary)' }}
            >
              디자인·기술 에세이 아카이브
            </div>

            {leadNote ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 pt-8 pb-6">
                {/* Left 2/3 (8 cols): Lead Story + 2-Column Sub-Dispatches */}
                <div className="lg:col-span-8 lg:pr-8 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.18em] uppercase mb-3">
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
                        className="text-3xl sm:text-4xl lg:text-[44px] font-serif font-bold tracking-tight leading-[1.18] keep-all"
                        style={{ color: 'var(--mds-color-text-primary)' }}
                      >
                        <span className="mds-link">{leadDisplayTitle}</span>
                      </h2>
                    </Link>

                    {leadDropCap && (
                      <div className="mt-5 text-base sm:text-[17px] leading-[1.75] font-serif keep-all">
                        <DropCap letter={leadDropCap} className="mr-3" />
                        <p style={{ color: 'var(--mds-color-text-secondary)' }}>
                          {leadExcerptRest}
                        </p>
                      </div>
                    )}

                    <div className="mt-6 flex flex-wrap items-center gap-6">
                      <Link
                        href={`/notes/${leadNote.slug}`}
                        className="inline-flex items-center gap-2 border-2 px-5 py-2.5 text-sm font-serif font-bold transition-colors"
                        style={{
                          borderColor: 'var(--mds-color-text-primary)',
                          color: 'var(--mds-color-text-primary)',
                          backgroundColor: 'transparent',
                        }}
                      >
                        <span>기사 전문 읽기</span>
                        <ArrowRight size={15} />
                      </Link>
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
                        return (
                          <Link
                            key={note.slug}
                            href={`/notes/${note.slug}`}
                            className="group block"
                          >
                            <div
                              className="font-mono text-xs tracking-[0.16em] uppercase mb-1.5"
                              style={{
                                color: 'var(--mds-color-text-secondary)',
                              }}
                            >
                              {d || 'DISPATCH'}
                              {note.status ? ` • ${note.status}` : ''}
                            </div>
                            <h3
                              className="text-lg font-serif font-bold leading-snug keep-all"
                              style={{
                                color: 'var(--mds-color-text-primary)',
                              }}
                            >
                              <span className="mds-link">{note.title}</span>
                            </h3>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Right 1/3 (4 cols): Garden Notes Side Column + Spot Illustration */}
                <aside
                  className="lg:col-span-4 lg:pl-8 lg:border-l flex flex-col justify-between gap-8"
                  style={{ borderColor: 'var(--mds-color-border-subtle)' }}
                >
                  <div>
                    <div
                      className="font-mono text-xs font-bold tracking-[0.18em] uppercase pb-3 border-b"
                      style={{
                        color: 'var(--mds-color-brand-primary-hover)',
                        borderColor: 'var(--mds-color-border-subtle)',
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
                        return (
                          <Link
                            key={note.slug}
                            href={`/notes/${note.slug}`}
                            className="group block py-4"
                            style={{
                              borderColor: 'var(--mds-color-border-subtle)',
                            }}
                          >
                            <div
                              className="font-mono text-xs tracking-[0.14em] uppercase mb-1"
                              style={{
                                color: 'var(--mds-color-text-secondary)',
                              }}
                            >
                              {d || 'SEED'}
                              {note.status ? ` • ${note.status}` : ''}
                            </div>
                            <h3
                              className="text-base font-serif font-bold leading-snug keep-all"
                              style={{
                                color: 'var(--mds-color-text-primary)',
                              }}
                            >
                              <span className="mds-link">{note.title}</span>
                            </h3>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    className="pt-4 border-t flex flex-col items-center justify-center"
                    style={{ borderColor: 'var(--mds-color-border-subtle)' }}
                  >
                    <DandelionSpotIllustration />
                    <span
                      className="mt-2 text-xs font-mono tracking-[0.22em] uppercase"
                      style={{ color: 'var(--mds-color-text-secondary)' }}
                    >
                      FIG. 01 — SEED DISPERSAL
                    </span>
                  </div>
                </aside>
              </div>
            ) : null}
          </div>
        </Container>
      </section>

      <Container>
        <div className="max-w-5xl mx-auto">
          <HairlineRule thick />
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
                  className="text-xs font-mono font-bold tracking-[0.18em] uppercase"
                  style={{ color: 'var(--mds-color-brand-primary-hover)' }}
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
                <ArrowRight size={14} />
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
                          {note.category && (
                            <span
                              className="uppercase tracking-wider"
                              style={{
                                color: 'var(--mds-color-text-secondary)',
                              }}
                            >
                              {note.category}
                            </span>
                          )}
                        </div>

                        <div className="md:col-span-8">
                          <h3
                            className="font-serif font-bold tracking-tight keep-all text-lg sm:text-xl"
                            style={{ color: 'var(--mds-color-text-primary)' }}
                          >
                            {note.title}
                          </h3>
                        </div>

                        <div className="hidden md:flex md:col-span-1 justify-end pr-2">
                          <ArrowUpRight
                            size={18}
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
                className="border-t-2 pt-3"
                style={{ borderColor: 'var(--mds-color-text-primary)' }}
              >
                <span
                  className="font-mono text-xs uppercase tracking-[0.18em]"
                  style={{ color: 'var(--mds-color-text-secondary)' }}
                >
                  EDITORIAL PRINCIPLES — 이 지면의 규칙
                </span>
                <ul className="mt-3 grid gap-4 sm:grid-cols-3 sm:gap-8">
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
