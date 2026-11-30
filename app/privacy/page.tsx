import Link from 'next/link';
import { EditorialEndRule, EditorialPageHeader } from '@/components/editorial';
import { Container } from '@/components/ui/Container';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '개인정보처리방침 • 민들레 정원',
  description:
    '민들레 정원이 수집하는 정보, 이용 목적, 보유 기간, 쿠키 운용과 문의처를 정리한 개인정보처리방침입니다.',
};

const LAST_UPDATED = '2026-11-30';

const CLAUSES = [
  {
    no: '01',
    title: '수집하는 개인정보 항목',
    body: '민들레 정원은 별도의 회원가입 없이 이용할 수 있습니다. 다만 서비스 이용 과정에서 아래 정보가 자동으로 생성되어 수집될 수 있습니다.',
    items: ['IP 주소, 쿠키, 방문 일시', '서비스 이용 기록, 기기 정보'],
  },
  {
    no: '02',
    title: '개인정보의 수집 및 이용 목적',
    body: '수집된 정보는 다음 목적으로만 이용합니다.',
    items: [
      '서비스 운영 및 개선',
      '접속 빈도 파악과 이용 통계 분석',
      '보안 및 부정 이용 방지',
    ],
  },
  {
    no: '03',
    title: '개인정보의 보유 및 이용 기간',
    body: '이용자의 개인정보는 수집 및 이용 목적이 달성되면 지체 없이 파기합니다. 관련 법령에 따라 보존이 필요한 경우에는 해당 법령이 정한 기간 동안 보관합니다.',
    items: [],
  },
  {
    no: '04',
    title: '쿠키(Cookie)의 운용 및 거부',
    body: '개인화된 지면을 제공하기 위해 쿠키를 사용합니다. 쿠키는 서버가 이용자의 브라우저로 보내는 작은 텍스트 파일로, 기기에 저장됩니다.',
    items: [
      '브라우저 설정에서 모든 쿠키를 허용하거나',
      '저장 시마다 확인을 거치거나',
      '모든 쿠키의 저장을 거부할 수 있습니다',
    ],
  },
  {
    no: '05',
    title: '제3자 서비스 및 API 이용',
    body: '기능 제공을 위해 Pinterest API 등 제3자 서비스를 이용할 수 있습니다. 이 과정에서 해당 사업자의 정책에 따라 정보가 처리될 수 있으며, 자세한 내용은 각 서비스의 공식 정책을 참조하시기 바랍니다.',
    items: [],
  },
  {
    no: '06',
    title: '문의처',
    body: '개인정보보호와 관련한 문의는 아래 주소로 보내 주시기 바랍니다.',
    items: [],
  },
];

const MICRO = {
  fontFamily: 'var(--mds-font-mono, monospace)',
  letterSpacing: '0.18em',
};

export default function PrivacyPage() {
  return (
    <main className="py-8 sm:py-12 px-4 sm:px-6 select-text">
      <Container className="max-w-[1000px] mx-auto">
        <EditorialPageHeader
          kicker="PRIVACY — 개인정보처리방침"
          metaRight={`LAST UPDATED ${LAST_UPDATED}`}
          title="개인정보처리방침"
          description="민들레 정원이 어떤 정보를 받고, 무엇에 쓰고, 얼마나 두는지를 조항으로 남깁니다."
          className="mb-10 sm:mb-14"
        />

        <ol>
          {CLAUSES.map((clause) => (
            <li
              key={clause.no}
              className="grid grid-cols-[2.5rem_1fr] sm:grid-cols-[3rem_1fr] gap-x-4 py-6 border-b"
              style={{ borderColor: 'var(--mds-color-border-subtle)' }}
            >
              <span
                className="font-mono text-xs tabular-nums pt-1"
                style={{
                  ...MICRO,
                  color: 'var(--mds-color-brand-primary-hover)',
                }}
              >
                {clause.no}
              </span>
              <div>
                <h2
                  className="font-serif text-xl sm:text-2xl font-bold tracking-tight keep-all"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  {clause.title}
                </h2>
                <p
                  className="mt-2 text-sm sm:text-base leading-relaxed keep-all"
                  style={{ color: 'var(--mds-color-text-secondary)' }}
                >
                  {clause.body}
                </p>
                {clause.items.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {clause.items.map((item) => (
                      <li
                        key={item}
                        className="flex gap-2 text-sm leading-relaxed keep-all"
                        style={{ color: 'var(--mds-color-text-secondary)' }}
                      >
                        <span
                          aria-hidden="true"
                          style={{ color: 'var(--mds-color-text-muted)' }}
                        >
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {clause.no === '06' && (
                  <a
                    href="mailto:mindulle@sonagi.space"
                    className="mt-3 inline-flex min-h-11 items-center font-mono text-xs underline underline-offset-4"
                    style={{
                      ...MICRO,
                      color: 'var(--mds-color-brand-primary-hover)',
                    }}
                  >
                    mindulle@sonagi.space
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
          <p
            className="font-mono text-xs uppercase"
            style={{ ...MICRO, color: 'var(--mds-color-text-secondary)' }}
          >
            발행인 · 정원사 (Mindulle)
          </p>
          <Link
            href="/about"
            className="inline-flex min-h-11 items-center font-mono text-xs uppercase underline underline-offset-4"
            style={{ ...MICRO, color: 'var(--mds-color-text-secondary)' }}
          >
            발행 정보에서 전체 색인 보기
          </Link>
        </div>

        <div className="mt-10">
          <EditorialEndRule />
        </div>
      </Container>
    </main>
  );
}
