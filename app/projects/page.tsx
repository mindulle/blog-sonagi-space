import Link from 'next/link';
import { RevealSection } from '@/components/common';
import { ArrowUpRight } from 'lucide-react';
import {
  EditorialEndRule,
  EditorialPageHeader,
  HairlineRule,
} from '@/components/editorial';
import { MindulleSymbol } from '@/components/ui';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  // 글로벌 공유(99designs/Upwork) 대상 지면이므로 템플릿의 한글 접미사를 붙이지 않는다.
  title: { absolute: 'Engineering Audits — Mindulle Journal' },
  description:
    'Three defect diagnoses, published in full: reproduction, fix diff, and the verification gate that passed.',
  alternates: { canonical: '/projects' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/projects',
    siteName: 'Mindulle Journal',
    title: 'Engineering Audits — Mindulle Journal',
    description:
      'Three defect diagnoses, published in full: reproduction, fix diff, and the verification gate that passed.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Engineering Audits — Mindulle Journal',
    description:
      'Three defect diagnoses, published in full: reproduction, fix diff, and the verification gate that passed.',
  },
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
    line: '293 W3C DTCG tokens, 22 UI primitives, and 25 monoline icons — live experiential ED. 06 specimen with interactive rules and errata.',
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
  {
    no: '03',
    name: 'Factcheck Workbench',
    line: 'Zero-AI bilingual fact-checking workbench on Cloudflare Workers with primary-source API proxies and deterministic style linting.',
    href: 'https://check.sonagi.space',
    label: 'check.sonagi.space',
  },
  {
    no: '04',
    name: 'Sonagi Draw',
    line: 'Hand-drawn whiteboard and Stage 3.5 motion-storyboard studio with .tldr file mode and silent loop clip playback.',
    href: 'https://draw.sonagi.space',
    label: 'draw.sonagi.space',
  },
];

const ELSEWHERE = [
  {
    no: '01',
    name: 'Atelier',
    line: '60fps 2D generative installation, three acts, zero UI chrome.',
    href: 'https://atelier.sonagi.space',
    label: 'atelier.sonagi.space',
  },
  {
    no: '02',
    name: 'Writing',
    line: 'Special Issues monographs, interactive craft plates, and reference essays.',
    href: '/series',
    label: '/series',
    internal: true,
  },
];

const STATE_COLOR: Record<string, string> = {
  warning: 'var(--mds-color-state-warning)',
  success: 'var(--mds-color-state-success)',
};

const MICRO = {
  fontFamily: 'var(--mds-font-mono, monospace)',
  letterSpacing: '0.18em',
};

const SECTION_RULE = {
  borderColor: 'var(--mds-color-text-primary)',
  color: 'var(--mds-color-text-secondary)',
  ...MICRO,
};

export default function ProjectsPage() {
  return (
    <main
      className="relative overflow-hidden py-8 sm:py-12 px-4 sm:px-6 select-text"
      // 콘텐츠 1024px + 좌우 패딩 48px. 다른 지면과 같은 컬럼을 쓴다.
      style={{ maxWidth: '1072px', margin: '0 auto' }}
    >
      <EditorialPageHeader
        kicker="ENGINEERING AUDIT ARCHIVE"
        metaRight={`TOTAL ${AUDITS.length} AUDITS`}
        title="What gets fixed, gets recorded"
        description="Only work that clears five gates is published. Each case ships its reproduction, the fix diff, and the record that it passed."
        action={
          <div className="flex justify-end">
            <MindulleSymbol size={32} aria-hidden="true" />
          </div>
        }
        className="mb-8 sm:mb-10"
      />

      {/* 게이트 — 5열 띠 */}
      <section className="mb-10 sm:mb-12">
        <div
          className="border-y-2"
          style={{ borderColor: 'var(--mds-color-text-primary)' }}
        >
          <div
            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 font-mono text-xs uppercase"
            style={{ ...MICRO, color: 'var(--mds-color-text-secondary)' }}
          >
            <h2>THE GATE — five rules before anything ships</h2>
            <span className="tabular-nums">{GATES.length} RULES</span>
          </div>

          <ol className="grid grid-cols-2 sm:grid-cols-5">
            {GATES.map((gate) => (
              <li
                key={gate.no}
                className="py-3 border-t sm:border-t-0 sm:border-l sm:pl-4 sm:first:border-l-0 sm:first:pl-0 pr-4"
                style={{
                  borderColor: 'var(--mds-color-border-subtle)',
                }}
              >
                <span
                  className="font-mono text-xs tabular-nums"
                  style={{ color: 'var(--mds-color-brand-primary-hover)' }}
                >
                  {gate.no}
                </span>
                <span
                  className="mt-1 block font-serif text-base font-bold keep-all"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  {gate.name}
                </span>
                <span
                  className="mt-1 block text-xs leading-relaxed keep-all"
                  style={{ color: 'var(--mds-color-text-secondary)' }}
                >
                  {gate.rule}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 감사 3건 — 3단 지면 */}
      <section className="mb-12 sm:mb-14">
        <div
          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 border-t-2 font-mono text-xs uppercase"
          style={SECTION_RULE}
        >
          <h2>AUDITS — three distinct defect classes</h2>
          <span className="tabular-nums">INDEX</span>
        </div>

        <ul className="grid gap-y-8 sm:grid-cols-3 sm:gap-x-8">
          {AUDITS.map((audit) => (
            <li
              key={audit.no}
              className="border-b pb-5 sm:border-b-0 sm:pb-0"
              style={{ borderColor: 'var(--mds-color-border-subtle)' }}
            >
              <div
                className="flex flex-wrap items-baseline justify-between gap-x-3 font-mono text-xs uppercase"
                style={{ ...MICRO, color: 'var(--mds-color-text-secondary)' }}
              >
                <span
                  className="tabular-nums"
                  style={{ color: 'var(--mds-color-brand-primary-hover)' }}
                >
                  NO.{audit.no}
                </span>
                <span style={{ color: 'var(--mds-color-text-muted)' }}>
                  {audit.className}
                </span>
              </div>

              <p
                className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-xs uppercase"
                style={{ ...MICRO, color: 'var(--mds-color-text-secondary)' }}
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-[7px] w-[7px] shrink-0"
                  style={{
                    backgroundColor: STATE_COLOR[audit.state],
                    borderRadius: '9999px',
                  }}
                />
                {audit.status}
              </p>

              <h3
                className="mt-2 font-serif text-lg sm:text-xl font-bold leading-snug tracking-tight keep-all"
                style={{ color: 'var(--mds-color-text-primary)' }}
              >
                <a
                  href={audit.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center mds-link"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  {audit.title}
                </a>
              </h3>

              <p
                className="mt-2 text-sm leading-relaxed"
                style={{ color: 'var(--mds-color-text-secondary)' }}
              >
                {audit.line}
              </p>

              <a
                href={audit.href}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-mono text-xs uppercase"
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

      <HairlineRule />

      {/* 시스템 */}
      <section className="mt-8 mb-4">
        <div
          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2 font-mono text-xs uppercase"
          style={{ ...MICRO, color: 'var(--mds-color-text-secondary)' }}
        >
          <h2>SYSTEMS — built the same way</h2>
          <span className="tabular-nums">{SYSTEMS.length}</span>
        </div>

        <div className="grid sm:grid-cols-2">
          {SYSTEMS.map((system, index) => (
            <div
              key={system.no}
              className={
                'py-5 border-b' +
                (index % 2 === 0 ? ' sm:border-r sm:pr-6' : ' sm:pl-6')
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
                className="mt-1.5 font-serif text-lg sm:text-xl font-bold keep-all"
                style={{ color: 'var(--mds-color-text-primary)' }}
              >
                <a
                  href={system.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center mds-link"
                  style={{ color: 'var(--mds-color-text-primary)' }}
                >
                  {system.name}
                </a>
              </h3>
              <p
                className="mt-1 text-sm leading-relaxed"
                style={{ color: 'var(--mds-color-text-secondary)' }}
              >
                {system.line}
              </p>
              <a
                href={system.href}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-mono text-xs"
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

      {/* 그 밖 */}
      <RevealSection className="mt-6">
        <section>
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
                <div className="keep-all flex flex-col sm:flex-row sm:items-baseline sm:gap-2 py-1">
                  <span
                    className="font-serif text-base font-bold shrink-0"
                    style={{ color: 'var(--mds-color-text-primary)' }}
                  >
                    {item.name}
                  </span>
                  <span
                    className="text-sm"
                    style={{ color: 'var(--mds-color-text-secondary)' }}
                  >
                    {item.line}
                  </span>
                </div>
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
      </RevealSection>

      <div className="mt-12">
        <EditorialEndRule />
      </div>
    </main>
  );
}
