import { getAllSeries } from '@/lib/series';
import { Container } from '@/components/ui/Container';
import { EditorialEndRule, EditorialPageHeader } from '@/components/editorial';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export const metadata = {
  title: '연재 기획 • Series',
  description: '하나의 주제로 깊고 길게 이어지는 사유의 연작들을 모아봅니다.',
};

export default function SeriesIndexPage() {
  const seriesList = getAllSeries();

  return (
    <div className="py-8 sm:py-12">
      <Container>
        <div className="max-w-5xl mx-auto">
          <EditorialPageHeader
            kicker="SPECIAL ISSUES • INDEX"
            metaRight={`TOTAL ${seriesList.length} SERIES`}
            title="연재 기획 (Series)"
            description="하나의 주제로 깊고 길게 이어지는 사유와 엔지니어링의 연작들을 신문 특집호 색인처럼 모아봅니다."
            className="mb-8"
          />

          {seriesList.length === 0 ? (
            <div
              className="border-y py-12 text-center font-mono text-xs uppercase tracking-[0.16em]"
              style={{
                borderColor: 'var(--mds-color-border-subtle)',
                color: 'var(--mds-color-text-muted)',
              }}
            >
              등록된 연재 기획이 없습니다.
            </div>
          ) : (
            <div
              className="border-t"
              style={{ borderColor: 'var(--mds-color-border-subtle)' }}
            >
              {seriesList.map((s, idx) => {
                const seriesUrl = `/series/${encodeURIComponent(s.series)}`;
                const issueNo = String(idx + 1).padStart(2, '0');

                return (
                  <Link
                    href={seriesUrl}
                    key={s.series}
                    className="group block border-b py-6 transition-colors hover:bg-[var(--mds-color-bg-surface)] px-2 -mx-2 select-text"
                    style={{
                      borderColor: 'var(--mds-color-border-subtle)',
                      textDecoration: 'none',
                    }}
                  >
                    <article className="grid md:grid-cols-12 gap-3 md:gap-6 items-baseline">
                      <div className="md:col-span-3 flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.16em]">
                        <span
                          className="font-bold tabular-nums"
                          style={{ color: 'var(--mds-color-brand-primary)' }}
                        >
                          ISSUE {issueNo}
                        </span>
                        <span
                          className="tabular-nums"
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          • {s.total} {s.total === 1 ? 'PART' : 'PARTS'}
                        </span>
                      </div>

                      <div className="md:col-span-8">
                        <h2
                          className="text-lg sm:text-xl font-bold font-serif tracking-tight keep-all group-hover:underline"
                          style={{ color: 'var(--mds-color-text-primary)' }}
                        >
                          {s.series}
                        </h2>
                        <p
                          className="mt-1.5 text-sm font-sans leading-relaxed line-clamp-2 keep-all"
                          style={{ color: 'var(--mds-color-text-secondary)' }}
                        >
                          총 {s.total}개의 파트로 구성된 연재 기획입니다.
                          1편부터 차례대로 읽어보세요.
                        </p>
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
          )}

          <EditorialEndRule />
        </div>
      </Container>
    </div>
  );
}
