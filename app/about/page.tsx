import Link from 'next/link';
import { ArrowUpRight, Mail, Rss, Github } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { EditorialEndRule, EditorialPageHeader } from '@/components/editorial';
import { GrowthGlyph } from '@/components/blog/GrowthGlyph';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '발행 정보 • 민들레 정원',
  description:
    '민들레 정원을 만드는 사람과 규칙. 발행 정보, 편집 원칙, 공방이 만드는 것, 지면 색인과 연락 채널을 한 자리에 모았습니다.',
};

const IMPRINT = [
  { label: '발행인', value: '정원사 (Mindulle)' },
  { label: '지면', value: 'Mindulle Garden — blog.sonagi.space' },
  { label: '기반', value: 'MDS v0.1.0 · The True 2px Stem' },
  { label: '팔레트', value: 'Ink & Newsprint' },
  {
    label: '조판',
    value: 'Cormorant Garamond · Noto Serif KR · Pretendard · JetBrains Mono',
  },
  { label: '괘선', value: '85% 조판 그리드 · 15% 보태니컬 선화' },
  { label: '최종 수정', value: '2026-11-30' },
];

const ECOSYSTEM_WORKS = [
  {
    no: '01',
    name: 'Mindulle Atelier',
    role: '겨울에서 봄으로 이어지는 3D 시네마틱 포트폴리오 쇼릴',
    href: 'https://sonagi.space',
    label: 'sonagi.space',
    external: true,
  },
  {
    no: '02',
    name: 'Mindulle Design System',
    role: 'W3C 디자인 토큰 기반 리액트 UI 컴포넌트 및 조형 규격(SSOT)',
    href: 'https://design.sonagi.space',
    label: 'design.sonagi.space',
    external: true,
  },
  {
    no: '03',
    name: 'Mindulle Garden',
    role: 'Next.js + MDX 디지털 가든 및 신문지 에디토리얼 지면',
    href: '/notes',
    label: '현재 지면 · /notes',
    external: false,
  },
  {
    no: '04',
    name: 'Sonagi Draw',
    role: '실시간 협업 화이트보드 및 AI 에이전트 드로잉 브릿지',
    href: 'https://draw.sonagi.space',
    label: 'draw.sonagi.space',
    external: true,
  },
];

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

const INDEX = [
  { label: '정원 전체', href: '/notes', note: '성장 단계별 노트 아카이브' },
  { label: '연재 기획', href: '/series', note: '주제로 묶은 시리즈' },
  {
    label: '감사 기록',
    href: '/projects',
    note: '엔지니어링 결함 진단 아카이브',
  },
  { label: '지면 검색', href: '/search', note: '본문·태그 전문 검색' },
  { label: 'RSS', href: '/rss.xml', note: '구독 피드' },
  {
    label: '개인정보처리방침',
    href: '/privacy',
    note: '수집 항목과 처리 방침',
  },
];

const MICRO = {
  fontFamily: 'var(--mds-font-mono, monospace)',
  letterSpacing: '0.18em',
};

const SECTION_RULE = {
  borderColor: 'var(--mds-color-text-primary)',
  color: 'var(--mds-color-text-secondary)',
  ...MICRO,
};

const CONTACT_LINK = {
  borderColor: 'var(--mds-color-border-default)',
  backgroundColor: 'var(--mds-color-bg-base)',
  color: 'var(--mds-color-text-primary)',
};

export default function AboutPage() {
  return (
    <main className="py-8 sm:py-12 px-4 sm:px-6 select-text">
      <Container className="max-w-[1000px] mx-auto">
        <EditorialPageHeader
          kicker="COLOPHON"
          metaRight="LAST UPDATED 2026-11-30"
          title="발행 정보"
          description="누가 쓰고, 무엇으로 조판하고, 어디로 이어지는지. 이 지면의 조건을 표로 적어 둡니다."
          action={
            <div className="flex justify-end">
              <GrowthGlyph stage="pappus" size={34} />
            </div>
          }
          className="mb-10 sm:mb-12"
        />

        {/* IMPRINT — 지면 명세 */}
        <section className="mb-12 sm:mb-14">
          <div
            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 border-t-2 font-mono text-xs uppercase"
            style={SECTION_RULE}
          >
            <h2>IMPRINT — 이 지면을 만드는 조건</h2>
            <span className="tabular-nums">{IMPRINT.length} ITEMS</span>
          </div>

          <dl className="grid sm:grid-cols-2 sm:gap-x-10">
            {IMPRINT.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[5.5rem_1fr] items-baseline gap-x-4 py-2.5 border-b"
                style={{ borderColor: 'var(--mds-color-border-subtle)' }}
              >
                <dt
                  className="font-mono text-xs uppercase"
                  style={{
                    color: 'var(--mds-color-text-muted)',
                    letterSpacing: '0.14em',
                  }}
                >
                  {row.label}
                </dt>
                <dd
                  className="text-sm leading-relaxed keep-all"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <p
            className="mt-5 font-serif text-sm italic leading-relaxed keep-all"
            style={{ color: 'var(--mds-color-text-secondary)' }}
          >
            완성을 목표로 하지 않는 지면입니다. 씨앗으로 공개하고, 검증을 거쳐
            단단한 지식으로 키웁니다.
          </p>
        </section>

        {/* PRINCIPLES */}
        <section className="mb-12 sm:mb-14">
          <div
            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 border-t-2 font-mono text-xs uppercase"
            style={SECTION_RULE}
          >
            <h2>PRINCIPLES — 편집 원칙</h2>
            <span className="tabular-nums">{PRINCIPLES.length} RULES</span>
          </div>

          <ol>
            {PRINCIPLES.map((row) => (
              <li
                key={row.no}
                className="grid grid-cols-[2.5rem_1fr] sm:grid-cols-[2.5rem_9rem_1fr] items-baseline gap-x-4 gap-y-1 py-3 border-b"
                style={{ borderColor: 'var(--mds-color-border-subtle)' }}
              >
                <span
                  className="font-mono text-xs tabular-nums"
                  style={{ color: 'var(--mds-color-brand-primary-hover)' }}
                >
                  {row.no}
                </span>
                <span
                  className="font-serif text-base font-bold keep-all"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  {row.name}
                </span>
                <span
                  className="col-start-2 sm:col-start-3 text-sm leading-relaxed keep-all"
                  style={{ color: 'var(--mds-color-text-secondary)' }}
                >
                  {row.line}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* ATELIER */}
        <section className="mb-12 sm:mb-14">
          <div
            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 border-t-2 font-mono text-xs uppercase"
            style={SECTION_RULE}
          >
            <h2>IN THE ATELIER — 공방에서 짓는 것</h2>
            <span className="tabular-nums">{ECOSYSTEM_WORKS.length} WORKS</span>
          </div>

          <ul>
            {ECOSYSTEM_WORKS.map((work) => (
              <li
                key={work.no}
                className="grid grid-cols-[2.5rem_1fr] sm:grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 py-1 border-b"
                style={{ borderColor: 'var(--mds-color-border-subtle)' }}
              >
                <span
                  className="font-mono text-xs tabular-nums"
                  style={{ color: 'var(--mds-color-brand-primary-hover)' }}
                >
                  {work.no}
                </span>
                <span className="keep-all">
                  <span
                    className="font-serif text-base font-bold"
                    style={{ color: 'var(--mds-color-text-primary)' }}
                  >
                    {work.name}
                  </span>
                  <span
                    className="ml-2 text-sm"
                    style={{ color: 'var(--mds-color-text-secondary)' }}
                  >
                    {work.role}
                  </span>
                </span>
                {work.external ? (
                  <a
                    href={work.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="col-start-2 sm:col-start-3 inline-flex min-h-11 items-center gap-1 font-mono text-xs"
                    style={{
                      ...MICRO,
                      color: 'var(--mds-color-brand-primary-hover)',
                    }}
                  >
                    {work.label}
                    <ArrowUpRight size={12} aria-hidden />
                  </a>
                ) : (
                  <Link
                    href={work.href}
                    className="col-start-2 sm:col-start-3 inline-flex min-h-11 items-center gap-1 font-mono text-xs"
                    style={{
                      ...MICRO,
                      color: 'var(--mds-color-brand-primary-hover)',
                    }}
                  >
                    {work.label}
                    <ArrowUpRight size={12} aria-hidden />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* INDEX */}
        <section className="mb-12 sm:mb-14">
          <div
            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 border-t-2 font-mono text-xs uppercase"
            style={SECTION_RULE}
          >
            <h2>INDEX — 이 지면의 갈래</h2>
            <span className="tabular-nums">{INDEX.length} ROUTES</span>
          </div>

          <ul className="grid sm:grid-cols-2 sm:gap-x-10">
            {INDEX.map((entry) => (
              <li
                key={entry.href}
                className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 py-2 border-b"
                style={{ borderColor: 'var(--mds-color-border-subtle)' }}
              >
                <span className="keep-all">
                  <Link
                    href={entry.href}
                    className="font-serif text-base font-bold hover:underline"
                    style={{ color: 'var(--mds-color-text-primary)' }}
                  >
                    {entry.label}
                  </Link>
                  <span
                    className="ml-2 text-sm"
                    style={{ color: 'var(--mds-color-text-secondary)' }}
                  >
                    {entry.note}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex min-h-11 items-center font-mono text-xs"
                  style={{
                    ...MICRO,
                    color: 'var(--mds-color-text-muted)',
                  }}
                >
                  {entry.href}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* CONTACT */}
        <section className="mb-4">
          <div
            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 border-t-2 font-mono text-xs uppercase"
            style={SECTION_RULE}
          >
            <h2>CONTACT — 대화는 열려 있습니다</h2>
            <span
              className="inline-flex items-center gap-1.5"
              style={{ color: 'var(--mds-color-brand-primary-hover)' }}
            >
              <span
                aria-hidden="true"
                className="inline-block h-[7px] w-[7px]"
                style={{
                  backgroundColor: 'var(--mds-color-state-success)',
                  borderRadius: '9999px',
                }}
              />
              ACTIVE IN THE ATELIER
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4">
            <p
              className="text-sm keep-all"
              style={{ color: 'var(--mds-color-text-secondary)' }}
            >
              정원의 사유에 대한 대화, 기술 교류, 질문은 언제나 열려 있습니다.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="mailto:mindulle@sonagi.space"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 px-3 py-1.5 text-xs border transition-colors"
                style={CONTACT_LINK}
              >
                <Mail size={13} aria-hidden />
                <span>메일 보내기</span>
              </a>

              <a
                href="https://github.com/mindulle"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 px-3 py-1.5 text-xs border transition-colors"
                style={CONTACT_LINK}
              >
                <Github size={13} aria-hidden />
                <span>GitHub</span>
              </a>

              <Link
                href="/rss.xml"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 px-3 py-1.5 text-xs border transition-colors"
                style={CONTACT_LINK}
              >
                <Rss size={13} aria-hidden />
                <span>RSS 구독</span>
              </Link>
            </div>
          </div>
        </section>

        <EditorialEndRule />
      </Container>
    </main>
  );
}
