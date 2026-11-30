import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import {
  EditorialEndRule,
  EditorialPageHeader,
  HairlineRule,
} from '@/components/editorial';
import { GrowthGlyph } from '@/components/blog/GrowthGlyph';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Engineering Audits • 민들레 정원',
  description:
    '세 건의 결함 진단 기록. 재현, 수정, 검증 게이트까지 공개된 엔지니어링 감사 아카이브.',
};

const GATES = [
  {
    no: '01',
    name: 'Reproduction',
    rule: 'A failing test first. No reproduction, no work.',
  },
  {
    no: '02',
    name: 'Scope',
    rule: 'A diff size limit decided up front. Exceed it, report before continuing.',
  },
  {
    no: '03',
    name: 'Cross-review',
    rule: 'A second pass reads the diff. On upstream work, that pass is the maintainer.',
  },
  {
    no: '04',
    name: 'Merge',
    rule: 'CI and tests green, or the work is not done.',
  },
  {
    no: '05',
    name: 'Record',
    rule: 'Every change is logged, including the ones deliberately not made.',
  },
];

const AUDITS = [
  {
    no: '01',
    className: 'Concurrency',
    title: 'Parallel npm version corrupts workspace manifests',
    line: 'Two layers were broken: the command reified the whole project, and config loading read every workspace manifest before the command existed.',
    status: 'Open PRs · review public',
    state: 'warning' as const,
    href: 'https://github.com/mindulle/engineering-audits/blob/main/audits/0001-npm-workspace-version-race.md',
  },
  {
    no: '02',
    className: 'Environment parity',
    title: 'Local dev sends a different object shape than production',
    line: 'A missing property on the local runtime shim meant handlers took a different branch locally than in production. Nothing threw. Tests were green.',
    status: 'Merged · approved',
    state: 'success' as const,
    href: 'https://github.com/mindulle/engineering-audits/blob/main/audits/0002-miniflare-email-parity.md',
  },
  {
    no: '03',
    className: 'UI state lifecycle',
    title: 'Form fields that unmount silently discard input',
    line: 'A permission check implemented as conditional mounting. The user’s selection was destroyed with the component, and the submit payload changed shape.',
    status: 'Merged · approved',
    state: 'success' as const,
    href: 'https://github.com/mindulle/engineering-audits/blob/main/audits/0003-mattermost-form-unmount.md',
  },
];

const SYSTEMS = [
  {
    no: '01',
    name: 'Design system pipeline',
    line: 'W3C design tokens → CSS variables → Figma variables, synchronised in one direction. Page hierarchy, component sections and naming enforced by spec.',
    href: 'https://design.sonagi.space',
    label: 'design.sonagi.space',
  },
  {
    no: '02',
    name: 'Agent gates',
    line: 'The workflow these audits came from: scoped agent runs, a diff size limit, cross-review, CI before handoff, and a ledger of every change.',
    href: 'https://github.com/mindulle/engineering-audits',
    label: 'engineering-audits',
  },
];

const ELSEWHERE = [
  {
    no: '01',
    name: 'Showreel',
    line: '3D cinematic portfolio, winter into spring.',
    href: 'https://sonagi.space',
    label: 'sonagi.space',
  },
  {
    no: '02',
    name: 'Writing',
    line: 'Design system notes, handoff essays, and the garden archive.',
    href: '/notes',
    label: '/notes',
    internal: true,
  },
  {
    no: '03',
    name: 'About',
    line: 'Who writes this, and why the garden.',
    href: '/about',
    label: '/about',
    internal: true,
  },
];

const STATE_COLOR: Record<string, string> = {
  warning: 'var(--color-state-warning)',
  success: 'var(--color-state-success)',
};

const MICRO = {
  fontFamily: 'var(--font-mono, monospace)',
  letterSpacing: '0.18em',
};

export default function ProjectsPage() {
  return (
    <main
      className="relative overflow-hidden py-8 sm:py-12 px-4 sm:px-6 select-text"
      style={{ maxWidth: '1080px', margin: '0 auto' }}
    >
      <div className="mb-2 flex justify-end">
        <GrowthGlyph stage="rosette" size={30} />
      </div>

      <EditorialPageHeader
        kicker="ENGINEERING AUDIT ARCHIVE"
        metaRight={`TOTAL ${AUDITS.length} AUDITS`}
        title="감사는 기록으로 남는다"
        description="결함을 찾는 일보다 중요한 건, 찾은 결함을 검증 가능한 형태로 남기는 일입니다. 아래 세 건은 모두 재현 절차와 수정 diff, 통과 기록을 함께 공개합니다."
        className="mb-10 sm:mb-14"
      />

      <p
        className="-mt-4 mb-10 font-serif text-base sm:text-lg italic leading-relaxed keep-all"
        style={{ color: 'var(--mds-color-text-secondary)' }}
      >
        Three defects · reproduced, fixed, verified. 증거 원본은{' '}
        <a
          href="https://github.com/mindulle/engineering-audits"
          className="underline underline-offset-4"
          style={{ color: 'var(--mds-color-brand-primary-hover)' }}
          target="_blank"
          rel="noreferrer"
        >
          engineering-audits
        </a>
        에 있습니다.
      </p>

      {/* 게이트 */}
      <section className="mb-12 sm:mb-16">
        <div
          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 border-t-2 font-mono text-xs uppercase"
          style={{
            borderColor: 'var(--mds-color-text-primary)',
            color: 'var(--mds-color-text-secondary)',
            ...MICRO,
          }}
        >
          <h2>THE GATE — 무엇을 통과해야 공개하는가</h2>
          <span className="tabular-nums">{GATES.length} RULES</span>
        </div>

        <div>
          {GATES.map((gate) => (
            <div
              key={gate.no}
              className="grid grid-cols-[2.5rem_1fr] sm:grid-cols-[2.5rem_10rem_1fr] items-baseline gap-x-4 gap-y-1 py-3 border-b"
              style={{ borderColor: 'var(--mds-color-border-subtle)' }}
            >
              <span
                className="font-mono text-xs tabular-nums"
                style={{ color: 'var(--mds-color-brand-primary-hover)' }}
              >
                {gate.no}
              </span>
              <span
                className="font-serif text-base font-bold keep-all"
                style={{ color: 'var(--mds-color-text-primary)' }}
              >
                {gate.name}
              </span>
              <span
                className="text-sm leading-relaxed col-start-2 sm:col-start-3 keep-all"
                style={{ color: 'var(--mds-color-text-secondary)' }}
              >
                {gate.rule}
              </span>
            </div>
          ))}
        </div>

        <p
          className="mt-5 font-serif text-sm italic leading-relaxed keep-all"
          style={{ color: 'var(--mds-color-text-secondary)' }}
        >
          The agent writes; the gates decide. Nothing reaches a client without a
          failing test that now passes.
        </p>
      </section>

      {/* 감사 3건 */}
      <section className="mb-12 sm:mb-16">
        <div
          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 border-t-2 font-mono text-xs uppercase"
          style={{
            borderColor: 'var(--mds-color-text-primary)',
            color: 'var(--mds-color-text-secondary)',
            ...MICRO,
          }}
        >
          <h2>AUDITS — 서로 다른 세 가지 결함 클래스</h2>
          <span className="tabular-nums">INDEX</span>
        </div>

        <ul>
          {AUDITS.map((audit) => (
            <li
              key={audit.no}
              className="py-6 border-b"
              style={{ borderColor: 'var(--mds-color-border-subtle)' }}
            >
              <div
                className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase"
                style={{ ...MICRO, color: 'var(--mds-color-text-secondary)' }}
              >
                <span className="tabular-nums">{audit.no}</span>
                <span aria-hidden="true">·</span>
                <span style={{ color: 'var(--mds-color-brand-primary-hover)' }}>
                  {audit.className}
                </span>
                <span className="inline-flex items-center gap-1.5 sm:ml-auto">
                  <span
                    aria-hidden="true"
                    className="inline-block h-[7px] w-[7px]"
                    style={{
                      backgroundColor: STATE_COLOR[audit.state],
                      borderRadius: '9999px',
                    }}
                  />
                  {audit.status}
                </span>
              </div>

              <h3
                className="mt-2 font-serif text-xl sm:text-2xl font-bold leading-snug tracking-tight keep-all"
                style={{ color: 'var(--mds-color-text-primary)' }}
              >
                <a
                  href={audit.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center hover:underline"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  {audit.title}
                </a>
              </h3>

              <p
                className="mt-2 max-w-3xl text-sm leading-relaxed"
                style={{ color: 'var(--mds-color-text-secondary)' }}
              >
                {audit.line}
              </p>

              <a
                href={audit.href}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-mono text-xs uppercase"
                style={{
                  ...MICRO,
                  color: 'var(--mds-color-brand-primary-hover)',
                }}
              >
                READ THE AUDIT
                <ArrowUpRight size={13} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 시스템 */}
      <section className="mb-12 sm:mb-16">
        <div
          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 border-t-2 font-mono text-xs uppercase"
          style={{
            borderColor: 'var(--mds-color-text-primary)',
            color: 'var(--mds-color-text-secondary)',
            ...MICRO,
          }}
        >
          <h2>SYSTEMS — 같은 방식으로 만든 것들</h2>
          <span className="tabular-nums">{SYSTEMS.length}</span>
        </div>

        <div className="grid sm:grid-cols-2">
          {SYSTEMS.map((system, index) => (
            <div
              key={system.no}
              className={
                'py-6 border-b' +
                (index === 0 ? ' sm:border-r sm:pr-6' : ' sm:pl-6')
              }
              style={{ borderColor: 'var(--mds-color-border-subtle)' }}
            >
              <span
                className="font-mono text-xs tabular-nums"
                style={{
                  ...MICRO,
                  color: 'var(--mds-color-brand-primary-hover)',
                }}
              >
                {system.no}
              </span>
              <h3
                className="mt-2 font-serif text-lg sm:text-xl font-bold keep-all"
                style={{ color: 'var(--mds-color-text-primary)' }}
              >
                <a
                  href={system.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center hover:underline"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  {system.name}
                </a>
              </h3>
              <p
                className="mt-2 text-sm leading-relaxed"
                style={{ color: 'var(--mds-color-text-secondary)' }}
              >
                {system.line}
              </p>
              <a
                href={system.href}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-mono text-xs"
                style={{
                  ...MICRO,
                  color: 'var(--mds-color-brand-primary-hover)',
                }}
              >
                {system.label}
                <ArrowUpRight size={13} aria-hidden />
              </a>
            </div>
          ))}
        </div>
      </section>

      <HairlineRule />

      {/* 그 밖 */}
      <section className="mt-8">
        <div
          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 font-mono text-xs uppercase"
          style={{ ...MICRO, color: 'var(--mds-color-text-secondary)' }}
        >
          <h2>ELSEWHERE</h2>
          <span className="tabular-nums">{ELSEWHERE.length}</span>
        </div>

        <ul className="grid gap-0">
          {ELSEWHERE.map((item) => (
            <li
              key={item.no}
              className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 py-1 border-b"
              style={{ borderColor: 'var(--mds-color-border-subtle)' }}
            >
              <span
                className="font-mono text-xs tabular-nums"
                style={{ color: 'var(--mds-color-text-muted)' }}
              >
                {item.no}
              </span>
              <span className="keep-all">
                <span
                  className="font-serif text-base font-bold"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  {item.name}
                </span>
                <span
                  className="ml-2 text-sm"
                  style={{ color: 'var(--mds-color-text-secondary)' }}
                >
                  {item.line}
                </span>
              </span>
              {item.internal ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center font-mono text-xs underline underline-offset-4"
                  style={{
                    ...MICRO,
                    color: 'var(--mds-color-brand-primary-hover)',
                  }}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center font-mono text-xs underline underline-offset-4"
                  style={{
                    ...MICRO,
                    color: 'var(--mds-color-brand-primary-hover)',
                  }}
                >
                  {item.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-12">
        <EditorialEndRule />
      </div>
    </main>
  );
}
