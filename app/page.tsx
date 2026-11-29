import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { EndMark, HairlineRule } from '@/components/editorial';
import { getAllNotes } from '@/lib/notes';

function DandelionSpotIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="민들레 홀씨 1도 펜 선화 스팟 삽화"
      className={`select-none ${className}`}
    >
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
      <g transform="translate(178, 42) rotate(22)">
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
    </svg>
  );
}

export default function Home() {
  const allNotes = getAllNotes().filter((n) => n.published);
  const leadNote = allNotes[0];
  const recentNotes = allNotes.slice(1, 5);
  const archiveNotes = allNotes.slice(5, 10);

  const leadDate = (leadNote?.publishedDate || leadNote?.created || '').slice(
    0,
    10
  );

  return (
    <>
      {/* Front page: 마스트헤드 없이 좌측 리드 + 우측 도판의 비대칭 2단 */}
      <section
        className="pt-4 pb-10 md:pt-6 md:pb-16"
        style={{ backgroundColor: 'var(--mds-color-bg-base)' }}
      >
        <Container>
          <div className="max-w-5xl mx-auto">
            <div
              className="border-b-2 pb-4"
              style={{ borderColor: 'var(--mds-color-text-primary)' }}
            >
              <div className="flex items-end justify-between gap-6">
                <div className="flex items-center gap-3">
                  <DandelionSpotIllustration className="w-8 h-8 sm:w-10 sm:h-10 shrink-0" />
                  <div>
                    <div
                      className="font-mono text-[10px] uppercase tracking-[0.28em]"
                      style={{ color: 'var(--mds-color-text-muted)' }}
                    >
                      MINDULLE ATELIER
                    </div>
                    <div
                      className="font-editorial text-xl sm:text-3xl font-bold tracking-[0.08em] whitespace-nowrap"
                      style={{ color: 'var(--mds-color-text-primary)' }}
                    >
                      MINDULLE GARDEN
                    </div>
                  </div>
                </div>
                <div
                  className="hidden sm:block text-right font-mono text-[10px] uppercase tracking-[0.18em]"
                  style={{ color: 'var(--mds-color-text-muted)' }}
                >
                  <div style={{ color: 'var(--mds-color-brand-primary)' }}>
                    VOL. 01 · FRONT PAGE
                  </div>
                  <div className="mt-1">{leadDate || 'UNDATED'}</div>
                </div>
              </div>
            </div>
            <div
              className="h-[1px] mt-[3px]"
              style={{ backgroundColor: 'var(--mds-color-border-default)' }}
            />

            {leadNote ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-6 md:pt-10 pb-4 md:pb-8 items-start">
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.18em] uppercase mb-4">
                    <span
                      className="font-bold"
                      style={{ color: 'var(--mds-color-brand-primary)' }}
                    >
                      LEAD DISPATCH
                    </span>
                    {leadNote.category && (
                      <span
                        style={{ color: 'var(--mds-color-text-secondary)' }}
                      >
                        · {leadNote.category}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/notes/${leadNote.slug}`}
                    className="group block"
                  >
                    <h1
                      className="text-4xl sm:text-5xl lg:text-[56px] font-editorial font-bold leading-[1.12] tracking-tight keep-all group-hover:underline"
                      style={{ color: 'var(--mds-color-text-primary)' }}
                    >
                      {leadNote.title}
                    </h1>
                  </Link>

                  {leadNote.excerpt && (
                    <p
                      className="mt-6 max-w-[46ch] text-base sm:text-[17px] leading-[1.75] keep-all"
                      style={{ color: 'var(--mds-color-text-secondary)' }}
                    >
                      {leadNote.excerpt}
                    </p>
                  )}

                  <div className="mt-8 flex flex-wrap items-center gap-6">
                    <Link
                      href={`/notes/${leadNote.slug}`}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold transition-colors"
                      style={{
                        backgroundColor: 'var(--mds-color-brand-primary)',
                        color: 'var(--mds-color-text-inverse)',
                        borderRadius: 'var(--mds-radius-sm)',
                      }}
                    >
                      <span>기사 전문 읽기</span>
                      <ArrowRight size={16} />
                    </Link>
                    <Link
                      href="/about"
                      className="text-xs font-mono uppercase tracking-wider hover:underline"
                      style={{ color: 'var(--mds-color-text-secondary)' }}
                    >
                      정원 소개 →
                    </Link>
                  </div>
                </div>

                <div className="hidden lg:block lg:col-span-5">
                  <div
                    className="flex items-center justify-center border-2 p-8 md:p-10"
                    style={{
                      borderColor: 'var(--mds-color-border-strong)',
                      backgroundColor: 'var(--mds-color-bg-surface)',
                    }}
                  >
                    <DandelionSpotIllustration className="w-56 h-56 md:w-64 md:h-64" />
                  </div>
                  <div
                    className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]"
                    style={{ color: 'var(--mds-color-text-muted)' }}
                  >
                    <span>FIG. 01 — SEED DISPERSAL</span>
                    <span>MDS v0.1.0</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </Container>
      </section>

      {/* 최근 기록: 번호가 붙은 인덱스 목록 */}
      <section
        className="py-10 md:py-14 border-t"
        style={{
          backgroundColor: 'var(--mds-color-bg-base)',
          borderColor: 'var(--mds-color-border-subtle)',
        }}
      >
        <Container>
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span
                  className="text-xs font-mono font-bold tracking-[0.18em] uppercase"
                  style={{ color: 'var(--mds-color-brand-primary)' }}
                >
                  RECENT NOTES
                </span>
                <h2
                  className="text-2xl sm:text-3xl font-editorial font-bold tracking-tight mt-1"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  최근 기록
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold tracking-wider uppercase hover:underline"
                style={{ color: 'var(--mds-color-text-primary)' }}
              >
                <span>ALL NOTES</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {recentNotes.length > 0 && (
              <div
                className="border-t"
                style={{ borderColor: 'var(--mds-color-border-default)' }}
              >
                {recentNotes.map((note, index) => {
                  const dateLabel = (
                    note.publishedDate ||
                    note.created ||
                    ''
                  ).slice(0, 10);
                  return (
                    <Link
                      key={note.slug}
                      href={`/notes/${note.slug}`}
                      className="group grid md:grid-cols-12 gap-2 md:gap-6 items-baseline border-b py-5"
                      style={{
                        borderColor: 'var(--mds-color-border-subtle)',
                      }}
                    >
                      <span
                        className="md:col-span-1 font-mono text-xs tracking-[0.16em]"
                        style={{ color: 'var(--mds-color-text-muted)' }}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="md:col-span-8">
                        <div
                          className="font-mono text-[10px] tracking-[0.16em] uppercase mb-1.5"
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          {dateLabel || 'UNDATED'}
                          {note.category ? ` · ${note.category}` : ''}
                        </div>
                        <h3
                          className="text-lg sm:text-xl font-editorial font-bold leading-snug keep-all group-hover:underline"
                          style={{ color: 'var(--mds-color-text-primary)' }}
                        >
                          {note.title}
                        </h3>
                      </div>
                      <div className="hidden md:flex md:col-span-3 justify-end">
                        <ArrowUpRight
                          size={18}
                          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* 인용 지면 */}
      <section
        className="py-14 md:py-20 border-y"
        style={{
          backgroundColor: 'var(--mds-color-bg-surface)',
          borderColor: 'var(--mds-color-border-default)',
        }}
      >
        <Container>
          <div className="max-w-4xl mx-auto">
            <blockquote
              className="border-l-2 pl-6 md:pl-8 text-2xl sm:text-3xl font-editorial leading-[1.35] keep-all"
              style={{
                borderColor: 'var(--mds-color-brand-primary)',
                color: 'var(--mds-color-text-primary)',
              }}
            >
              정원은 완성을 목표로 하지 않는다. 그것은 지속적인 보살핌과 변화의
              과정 그 자체다.
            </blockquote>
            <p
              className="mt-5 pl-6 md:pl-8 font-mono text-[10px] uppercase tracking-[0.22em]"
              style={{ color: 'var(--mds-color-text-muted)' }}
            >
              THE GARDENER — 디지털 정원사의 철학과 집필 원칙
            </p>
          </div>
        </Container>
      </section>

      {/* 아카이브 인덱스 */}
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
                  style={{ color: 'var(--mds-color-brand-primary)' }}
                >
                  ARCHIVE &amp; BACK ISSUES
                </span>
                <h2
                  className="text-2xl sm:text-3xl font-editorial font-bold tracking-tight mt-1"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  지난 지면과 정원 기록
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold tracking-wider uppercase hover:underline"
                style={{ color: 'var(--mds-color-text-primary)' }}
              >
                <span>ALL DISPATCHES</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {archiveNotes.length > 0 && (
              <div
                className="border-t-2"
                style={{ borderColor: 'var(--mds-color-text-primary)' }}
              >
                <div
                  className="hidden md:grid grid-cols-12 gap-6 px-0 py-2 border-b font-mono text-[10px] tracking-[0.18em] uppercase"
                  style={{
                    borderColor: 'var(--mds-color-border-default)',
                    color: 'var(--mds-color-text-muted)',
                  }}
                >
                  <span className="col-span-3">DATE</span>
                  <span className="col-span-2">SECTION</span>
                  <span className="col-span-7">TITLE</span>
                </div>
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
                      className="group block border-b py-5 transition-colors"
                      style={{
                        borderColor: 'var(--mds-color-border-subtle)',
                      }}
                    >
                      <div className="grid md:grid-cols-12 gap-2 md:gap-6 items-baseline">
                        <div
                          className="md:col-span-3 font-mono text-xs"
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          {dateLabel || 'UNDATED'}
                        </div>

                        <div
                          className="md:col-span-2 font-mono text-[10px] uppercase tracking-wider"
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          {note.category || '—'}
                        </div>

                        <div className="md:col-span-6">
                          <h3
                            className="font-editorial font-bold tracking-tight keep-all group-hover:underline text-lg sm:text-xl"
                            style={{ color: 'var(--mds-color-text-primary)' }}
                          >
                            {note.title}
                          </h3>
                        </div>

                        <div className="hidden md:flex md:col-span-1 justify-end pr-2">
                          <ArrowUpRight
                            size={18}
                            className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            style={{ color: 'var(--mds-color-text-secondary)' }}
                          />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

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
