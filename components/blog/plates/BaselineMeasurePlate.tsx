'use client';

import React, { useState } from 'react';

type MeasureMode = '68ch' | 'wide' | 'narrow';

const MEASURE_OPTIONS: {
  id: MeasureMode;
  label: string;
  maxWidth: string;
  caption: string;
}[] = [
  {
    id: '68ch',
    label: '68ch 정본',
    maxWidth: '68ch',
    caption: '한 줄 34~40음절(한글 기준)로 시선 회귀 거리가 가장 안정적입니다.',
  },
  {
    id: 'wide',
    label: '100% 과폭 (파괴)',
    maxWidth: '100%',
    caption: '행 길이가 과도하게 늘어나 줄바꿈 시 다음 줄 첫머리를 놓치기 쉽습니다.',
  },
  {
    id: 'narrow',
    label: '32ch 과협 (파괴)',
    maxWidth: '32ch',
    caption: '어절이 잦게 끊기며 행 끝 요철(Rag)과 고아줄이 급증합니다.',
  },
];

/**
 * Living Interactive Mini-Plate #3 (case-study-editorial-system):
 * 6px Baseline & 68ch Measure Breaker toggle.
 * Lets readers break and restore the 6px vertical rhythm and 68ch measure live.
 */
export function BaselineMeasurePlate() {
  const [baselineAligned, setBaselineAligned] = useState(true);
  const [showGridLines, setShowGridLines] = useState(true);
  const [measureMode, setMeasureMode] = useState<MeasureMode>('68ch');

  const activeMeasure =
    MEASURE_OPTIONS.find((m) => m.id === measureMode) ?? MEASURE_OPTIONS[0];
  const isSpecPassing = baselineAligned && measureMode === '68ch';
  const lineHeightPx = baselineAligned ? 24 : 21;

  return (
    <figure
      data-mini-plate=""
      data-interactive-plate="baseline-measure-breaker"
      data-baseline-aligned={baselineAligned ? 'true' : 'false'}
      data-measure-mode={measureMode}
      className="mds-mini-plate not-prose"
    >
      <div className="mds-mini-plate__header">
        <span
          className="font-mono text-xs font-bold uppercase"
          style={{
            color: 'var(--mds-color-brand-primary)',
            letterSpacing: '0.14em',
          }}
        >
          INTERACTIVE PLATE III · 6PX BASELINE &amp; 68CH MEASURE
        </span>
        <span
          data-spec-status={isSpecPassing ? 'pass' : 'broken'}
          className="font-mono text-xs font-bold uppercase px-2 py-0.5 border rounded-sm"
          style={{
            borderColor: isSpecPassing
              ? 'var(--mds-color-brand-primary)'
              : 'var(--mds-color-state-error)',
            color: isSpecPassing
              ? 'var(--mds-color-brand-primary)'
              : 'var(--mds-color-state-error)',
          }}
        >
          {isSpecPassing ? 'SPEC PASS · 6PX LOCKED' : 'SPEC BROKEN · DRIFT'}
        </span>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Interactive Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBaselineAligned((prev) => !prev)}
            aria-pressed={baselineAligned}
            data-toggle-baseline=""
            className="inline-flex items-center min-h-11 px-3 py-1.5 border-2 rounded-sm font-mono text-xs font-semibold cursor-pointer mds-focus-ring"
            style={{
              borderColor: baselineAligned
                ? 'var(--mds-color-brand-primary)'
                : 'var(--mds-color-state-error)',
              backgroundColor: baselineAligned
                ? 'var(--mds-color-brand-primary)'
                : 'var(--mds-color-bg-base)',
              color: baselineAligned
                ? 'var(--mds-color-text-inverse)'
                : 'var(--mds-color-state-error)',
            }}
          >
            {baselineAligned
              ? '행간 24px (4×6px 정본)'
              : '행간 21px (기준선 이탈)'}
          </button>

          <button
            type="button"
            onClick={() => setShowGridLines((prev) => !prev)}
            aria-pressed={showGridLines}
            className="inline-flex items-center min-h-11 px-3 py-1.5 border-2 rounded-sm font-mono text-xs font-semibold cursor-pointer mds-focus-ring"
            style={{
              borderColor: 'var(--mds-color-border-default)',
              backgroundColor: 'var(--mds-color-bg-base)',
              color: 'var(--mds-color-text-primary)',
            }}
          >
            6px 격자선 {showGridLines ? 'ON' : 'OFF'}
          </button>

          <div
            role="group"
            aria-label="본문 행 폭(Measure) 비교"
            className="flex flex-wrap gap-2"
          >
            {MEASURE_OPTIONS.map((opt) => {
              const isSelected = opt.id === measureMode;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMeasureMode(opt.id)}
                  aria-pressed={isSelected}
                  data-measure-btn={opt.id}
                  className="inline-flex items-center min-h-11 px-3 py-1.5 border-2 rounded-sm font-mono text-xs font-semibold cursor-pointer mds-focus-ring"
                  style={{
                    borderColor: isSelected
                      ? 'var(--mds-color-text-primary)'
                      : 'var(--mds-color-border-default)',
                    backgroundColor: isSelected
                      ? 'var(--mds-color-text-primary)'
                      : 'var(--mds-color-bg-base)',
                    color: isSelected
                      ? 'var(--mds-color-text-inverse)'
                      : 'var(--mds-color-text-secondary)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Typographic Proof Box */}
        <div
          className="relative border p-4 overflow-hidden"
          style={{
            borderColor: 'var(--mds-color-border-default)',
            backgroundColor: 'var(--mds-color-bg-base)',
            backgroundImage: showGridLines
              ? 'repeating-linear-gradient(to bottom, color-mix(in srgb, var(--mds-color-brand-primary) 26%, transparent) 0px, color-mix(in srgb, var(--mds-color-brand-primary) 26%, transparent) 1px, transparent 1px, transparent 6px)'
              : 'none',
          }}
        >
          <div
            className="mx-auto border-x border-dashed px-3"
            style={{
              maxWidth: activeMeasure.maxWidth,
              borderColor:
                measureMode === '68ch'
                  ? 'var(--mds-color-brand-primary)'
                  : 'var(--mds-color-state-error)',
            }}
          >
            <p
              className="m-0 text-sm"
              style={{
                lineHeight: `${lineHeightPx}px`,
                color: 'var(--mds-color-text-primary)',
                wordBreak: measureMode === 'narrow' ? 'break-all' : 'keep-all',
              }}
            >
              규칙이 문서에만 머물면 지면은 세 번째 글부터 서서히 무너집니다.
              6px 기준선(Baseline) 위에 24px 행간을 앉히고 68ch 행 폭을 잠그면,
              한글과 영문 숫자가 섞인 기술 산문도 흔들림 없는 회색 덩어리감을
              유지합니다.
            </p>
          </div>
        </div>

        {/* Live Telemetry Readout */}
        <div
          aria-live="polite"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t font-mono text-xs"
          style={{ borderColor: 'var(--mds-color-border-subtle)' }}
        >
          <div>
            <span style={{ color: 'var(--mds-color-text-muted)' }}>
              LEADING:{' '}
            </span>
            <strong style={{ color: 'var(--mds-color-text-primary)' }}>
              {lineHeightPx}px ({baselineAligned ? '0px drift' : '+3px drift'})
            </strong>
          </div>
          <div>
            <span style={{ color: 'var(--mds-color-text-muted)' }}>
              MEASURE:{' '}
            </span>
            <strong style={{ color: 'var(--mds-color-text-primary)' }}>
              {activeMeasure.label}
            </strong>
          </div>
          <div
            className="font-sans keep-all"
            style={{ color: 'var(--mds-color-text-secondary)' }}
          >
            {activeMeasure.caption}
          </div>
        </div>
      </div>
    </figure>
  );
}
