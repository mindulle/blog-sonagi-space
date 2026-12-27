import { getAllSeries } from '@/lib/series';
import { Container } from '@/components/ui/Container';
import { HairlineRule } from '@/components/editorial';
import {
  MonolinePlateSvg,
  resolvePlateVariant,
} from '@/components/editorial/MonolinePlateSvg';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const seriesList = getAllSeries();
  return seriesList.map((s) => ({
    id: s.series,
  }));
}

export default async function SeriesDetailPage({ params }: Props) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  const seriesList = getAllSeries();
  const seriesData = seriesList.find((s) => s.series === decodedId);

  if (!seriesData) {
    return (
      <Container className="py-20 text-center">
        <h1
          className="text-3xl font-bold mb-6"
          style={{
            color: 'var(--mds-color-text-primary)',
            fontFamily: 'var(--font-cinematic, serif)',
          }}
        >
          특집호를 찾을 수 없습니다.
        </h1>
        <Link
          href="/series"
          className="inline-flex items-center min-h-11 gap-2 px-4 py-2 border-2 rounded-sm font-mono text-xs uppercase tracking-wider transition-colors hover:bg-bg-surface"
          style={{
            borderColor: 'var(--mds-color-border-default)',
            color: 'var(--mds-color-text-primary)',
          }}
        >
          ← 특집호 책장으로 돌아가기
        </Link>
      </Container>
    );
  }

  const { series, total, entries, issueNumber, subtitle, editionTag } =
    seriesData;
  const firstPostUrl = entries.length > 0 ? `/notes/${entries[0].slug}` : '#';
  const plateVariant = resolvePlateVariant(series);

  return (
    <Container className="py-12 md:py-16">
      <div className="max-w-5xl mx-auto">
        {/* 시리즈 헤더 */}
        <header className="mb-10">
          <div
            className="flex flex-col mb-5"
            style={{ gap: '3px' }}
            aria-hidden="true"
          >
            <div
              className="w-full"
              style={{
                height: '2px',
                backgroundColor: 'var(--mds-color-text-primary)',
              }}
            />
            <div
              className="w-full"
              style={{
                height: '1px',
                backgroundColor: 'var(--mds-color-border-default)',
              }}
            />
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs uppercase tracking-widest mb-4"
            style={{ color: 'var(--mds-color-text-secondary)' }}
          >
            <Link
              href="/series"
              className="inline-flex items-center min-h-11 mds-link"
              style={{ color: 'var(--mds-color-text-secondary)' }}
            >
              ← SPECIAL ISSUES
            </Link>
            <span
              className="font-semibold tabular-nums"
              style={{ color: 'var(--mds-color-brand-primary)' }}
            >
              ISSUE {issueNumber} • {editionTag} • TOTAL {total} EPISODES
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8">
              <h1
                className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-3 break-keep"
                style={{
                  color: 'var(--mds-color-text-primary)',
                  fontFamily: 'var(--font-cinematic, serif)',
                }}
              >
                {series}
              </h1>
              <p
                className="text-sm sm:text-base max-w-2xl leading-relaxed mb-6 keep-all"
                style={{ color: 'var(--mds-color-text-secondary)' }}
              >
                {subtitle}
              </p>

              {series === '소나기 디자인 시스템 만들기' && (
                <aside
                  className="mb-6 border-l-2 px-4 py-3 text-sm leading-relaxed break-keep"
                  style={{
                    borderColor: 'var(--mds-color-brand-primary)',
                    backgroundColor: 'var(--mds-color-bg-surface)',
                    color: 'var(--mds-color-text-secondary)',
                  }}
                >
                  <p>
                    <strong style={{ color: 'var(--mds-color-text-primary)' }}>
                      완결편 수록 안내
                    </strong>{' '}
                    — 2025년 초기 구축 기록부터 293개 정본 토큰·22종 컴포넌트·
                    체험형 표본집(ED. 06)으로 다시 지은{' '}
                    <a
                      href="https://design.sonagi.space/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 font-medium"
                      style={{ color: 'var(--mds-color-brand-primary-hover)' }}
                    >
                      민들레 디자인 시스템(MDS)
                    </a>{' '}
                    최종 완결편까지 전편을 순서대로 읽을 수 있습니다.
                  </p>
                </aside>
              )}

              <Link
                href={firstPostUrl}
                className="inline-flex items-center min-h-11 gap-2 px-5 py-2.5 rounded-sm font-mono text-xs font-bold uppercase tracking-wider transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--mds-color-text-primary)',
                  color: 'var(--mds-color-text-inverse)',
                }}
              >
                <span>1편부터 정주행 시작하기</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="md:col-span-4">
              <div
                className="border-2 rounded-sm p-3"
                style={{
                  borderColor: 'var(--mds-color-text-primary)',
                  backgroundColor: 'var(--mds-color-bg-surface)',
                }}
              >
                <MonolinePlateSvg variant={plateVariant} seedKey={series} />
              </div>
            </div>
          </div>

          <HairlineRule className="mt-8" />
        </header>

        {/* 에피소드 리스트 (1px 헤어라인 색인형) */}
        <section aria-label="에피소드 목록">
          <div
            className="font-mono text-xs uppercase tracking-widest mb-2"
            style={{ color: 'var(--mds-color-text-muted)' }}
          >
            EPISODES • 에피소드 목록
          </div>

          <div
            className="divide-y border-b"
            style={{ borderColor: 'var(--mds-color-border-default)' }}
          >
            {entries.map((entry, idx) => (
              <Link
                key={entry.slug}
                href={`/notes/${entry.slug}`}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6 py-5 transition-colors hover:bg-bg-surface px-2 -mx-2"
                style={{ borderColor: 'var(--mds-color-border-subtle)' }}
              >
                <div className="flex items-baseline gap-4">
                  <span
                    className="font-mono text-xs font-bold tabular-nums shrink-0"
                    style={{ color: 'var(--mds-color-brand-primary)' }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2
                    className="text-lg sm:text-xl font-bold font-serif transition-colors break-keep"
                    style={{ color: 'var(--mds-color-text-primary)' }}
                  >
                    <span className="mds-link">{entry.title}</span>
                  </h2>
                </div>

                <span
                  className="inline-flex items-center gap-1.5 font-mono text-xs shrink-0 pl-8 sm:pl-0"
                  style={{ color: 'var(--mds-color-text-muted)' }}
                >
                  <span>READ</span>
                  <ArrowRight
                    size={14}
                    aria-hidden="true"
                    className="mds-nudge group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </Container>
  );
}
