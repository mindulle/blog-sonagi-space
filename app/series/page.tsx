import { getAllSeries } from '@/lib/series';
import { Container } from '@/components/ui/Container';
import { EditorialEndRule, EditorialPageHeader } from '@/components/editorial';
import { GrowthGlyph } from '@/components/blog/GrowthGlyph';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export const metadata = {
  title: '연재 기획 • Series',
  description: '하나의 주제로 깊고 길게 이어지는 사유의 연작들을 모아봅니다.',
};

const MICRO = {
  fontFamily: 'var(--mds-font-mono, monospace)',
  letterSpacing: '0.18em',
};

export default function SeriesIndexPage() {
  const seriesList = getAllSeries();
  // 7호를 넘으면 파트 미리보기를 한 줄로 접어 리듬을 유지한다.
  const compact = seriesList.length > 6;

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6">
      <Container className="max-w-[1000px] mx-auto">
        <div className="max-w-5xl">
          <EditorialPageHeader
            kicker="SPECIAL ISSUES • INDEX"
            metaRight={`TOTAL ${seriesList.length} SERIES`}
            title="연재 기획 (Series)"
            description="하나의 주제로 깊고 길게 이어지는 연작들을 특집호 표지로 모았습니다."
            className="mb-10 sm:mb-14"
          />

          {seriesList.length === 0 ? (
            <div
              className="border-y py-12 text-center font-mono text-xs uppercase"
              style={{
                borderColor: 'var(--mds-color-border-subtle)',
                color: 'var(--mds-color-text-muted)',
                ...MICRO,
              }}
            >
              등록된 연재 기획이 없습니다.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {seriesList.map((s, idx) => {
                const seriesUrl = `/series/${encodeURIComponent(s.series)}`;
                const issueNo = String(idx + 1).padStart(2, '0');
                return (
                  <Link
                    key={s.series}
                    href={seriesUrl}
                    className="group block border-t-2 pt-4 pb-5"
                    style={{ borderColor: 'var(--mds-color-text-primary)' }}
                  >
                    <div
                      className="flex items-baseline justify-between font-mono text-xs uppercase"
                      style={{
                        ...MICRO,
                        color: 'var(--mds-color-text-secondary)',
                      }}
                    >
                      <span
                        className="tabular-nums"
                        style={{
                          color: 'var(--mds-color-brand-primary-hover)',
                        }}
                      >
                        ISSUE {issueNo}
                      </span>
                      <span className="tabular-nums">
                        {s.total} {s.total === 1 ? 'PART' : 'PARTS'}
                      </span>
                      <GrowthGlyph
                        stage={
                          s.total <= 1
                            ? 'seed'
                            : s.total <= 3
                              ? 'rosette'
                              : 'pappus'
                        }
                        size={18}
                        className="shrink-0"
                      />
                    </div>

                    <h2
                      className="mt-3 font-serif text-2xl font-bold leading-snug tracking-tight keep-all group-hover:underline"
                      style={{ color: 'var(--mds-color-text-primary)' }}
                    >
                      {s.series}
                    </h2>

                    {compact ? (
                      <p
                        className="mt-3 text-sm leading-relaxed keep-all"
                        style={{ color: 'var(--mds-color-text-secondary)' }}
                      >
                        {s.entries.length}편 · 최근: {s.entries[0]?.title}
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-1">
                        {s.entries.slice(0, 3).map((entry, i) => (
                          <li
                            key={entry.slug}
                            className="flex gap-2 text-sm leading-relaxed keep-all"
                            style={{ color: 'var(--mds-color-text-secondary)' }}
                          >
                            <span
                              className="font-mono text-xs tabular-nums shrink-0 pt-0.5"
                              style={{
                                ...MICRO,
                                color: 'var(--mds-color-text-muted)',
                              }}
                            >
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span>{entry.title}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <span
                      className="mt-3 inline-flex min-h-11 items-center gap-1 font-mono text-xs uppercase"
                      style={{
                        ...MICRO,
                        color: 'var(--mds-color-brand-primary-hover)',
                      }}
                    >
                      {s.entries.length > 3
                        ? `${s.entries.length - 3}편 더 보기`
                        : '호 전체 보기'}
                      <ArrowUpRight size={12} aria-hidden />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          <EditorialEndRule />
        </div>
      </Container>
    </div>
  );
}
