import { notFound } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { EditorialPageHeader, HairlineRule } from '@/components/editorial';
import { MotionLab } from '@/components/lab/MotionLab';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '모션 랩 • 민들레 정원',
  description: '이징 커브와 지속시간을 눈으로 비교하는 개발용 실험실.',
  robots: { index: false, follow: false },
};

const MICRO = {
  fontFamily: 'var(--mds-font-mono, monospace)',
  letterSpacing: '0.18em',
};

export default function MotionLabPage() {
  // 프로덕션에서는 404. 프리뷰·로컬에서만 연다.
  if (process.env.VERCEL_ENV === 'production') notFound();

  return (
    <main className="py-8 sm:py-12 select-text">
      <Container>
        <div className="max-w-5xl mx-auto">
          <EditorialPageHeader
            kicker="MOTION LAB • INTERNAL"
            metaRight="NOT INDEXED"
            title="모션 랩"
            description="커브를 끌어 옮기고 지속시간을 바꿔 링크·카드·패널에 바로 적용해 봅니다. 확정한 값은 토큰으로 옮깁니다."
            className="mb-10"
          />

          <MotionLab />

          <HairlineRule className="my-10" />

          <section>
            <h2
              className="font-mono text-xs uppercase"
              style={{ ...MICRO, color: 'var(--mds-color-text-secondary)' }}
            >
              기준 정리
            </h2>
            <ul
              className="mt-3 space-y-2 text-sm leading-relaxed keep-all"
              style={{ color: 'var(--mds-color-text-secondary)' }}
            >
              <li>
                색·투명도는{' '}
                <code className="font-mono">--mds-duration-base</code>
                (150ms)와 <code className="font-mono">--mds-ease-default</code>.
              </li>
              <li>
                이동·확대는{' '}
                <code className="font-mono">--mds-duration-slow</code>
                (250ms)와 골든스냅.
              </li>
              <li>
                나타남·사라짐은 150ms{' '}
                <code className="font-mono">--mds-ease-out</code>.
              </li>
              <li>포커스는 지연 없이 즉시, 2px 아웃라인.</li>
            </ul>
          </section>
        </div>
      </Container>
    </main>
  );
}
