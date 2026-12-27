'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

type MediumId = 'product' | 'editorial' | 'vfx';

interface MediumSpec {
  id: MediumId;
  label: string;
  timing: string;
  curve: string;
  durationMs: number;
  summary: string;
}

const MEDIUMS: MediumSpec[] = [
  {
    id: 'product',
    label: 'Product UI',
    timing: '180ms',
    curve: 'cubic-bezier(0.2, 0, 0, 1)',
    durationMs: 180,
    summary:
      '예비동작과 반동 없이 180ms 안에 단정하게 정착합니다. 반복 입력 시 손맛과 피로도 억제가 최우선입니다.',
  },
  {
    id: 'editorial',
    label: 'Editorial Web',
    timing: '360ms · 85% Tension',
    curve: 'cubic-bezier(0.16, 1, 0.3, 1)',
    durationMs: 360,
    summary:
      '초반에 거리의 85%를 빠르게 치고 나간 뒤 긴 호흡으로 조용히 미끄러져 안착하는 지면 리듬입니다.',
  },
  {
    id: 'vfx',
    label: 'Game VFX',
    timing: '0ms Strike + 48ms Hold',
    curve: 'impact-hold → exp-decay',
    durationMs: 240,
    summary:
      '입력 즉시 0ms에 타격점에 도달하고 48ms 히트스톱으로 충격량을 각인한 뒤 지수 감쇠로 복귀합니다.',
  },
];

/** Evaluate 1D cubic bezier y(t) approximately for unit curve (0,0)-(x1,y1)-(x2,y2)-(1,1). */
function solveCubicBezier(
  u: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const clamped = Math.max(0, Math.min(1, u));
  // Newton-Raphson for parametric t given x = clamped
  let t = clamped;
  for (let i = 0; i < 6; i++) {
    const inv = 1 - t;
    const x =
      3 * inv * inv * t * x1 + 3 * inv * t * t * x2 + t * t * t - clamped;
    const dx =
      3 * inv * inv * x1 +
      6 * inv * t * (x2 - x1) +
      3 * t * t * (1 - x2);
    if (Math.abs(dx) < 1e-5) break;
    t = Math.max(0, Math.min(1, t - x / dx));
  }
  const inv = 1 - t;
  return 3 * inv * inv * t * y1 + 3 * inv * t * t * y2 + t * t * t;
}

/** Normalized progress [0..1] at elapsed ms for each medium. */
export function sampleMediumDisplacement(
  medium: MediumId,
  elapsedMs: number
): number {
  if (elapsedMs <= 0) return 0;
  if (medium === 'product') {
    const u = Math.min(1, elapsedMs / 180);
    return solveCubicBezier(u, 0.2, 0, 0, 1);
  }
  if (medium === 'editorial') {
    const u = Math.min(1, elapsedMs / 360);
    return solveCubicBezier(u, 0.16, 1, 0.3, 1);
  }
  // Game VFX: 0ms strike to 1.06 overshoot, 48ms hitstop hold, exponential decay settle to 1.0
  if (elapsedMs < 14) {
    return (elapsedMs / 14) * 1.06;
  }
  if (elapsedMs < 62) {
    return 1.06;
  }
  const decayT = Math.min(1, (elapsedMs - 62) / 178);
  return 1.0 + 0.06 * Math.exp(-5.5 * decayT) * (1 - decayT);
}

function buildCurvePath(medium: MediumId): string {
  const samples = 44;
  const maxMs = 400;
  const points: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const ms = (i / samples) * maxMs;
    const x = 32 + (ms / maxMs) * 236;
    const val = sampleMediumDisplacement(medium, ms);
    const y = 112 - val * 84;
    points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(' ');
}

const CURVE_PATHS: Record<MediumId, string> = {
  product: buildCurvePath('product'),
  editorial: buildCurvePath('editorial'),
  vfx: buildCurvePath('vfx'),
};

/**
 * Living Interactive Mini-Plate #2 (four-medium-design-grammar):
 * 3-Medium Motion Physics Comparator
 * (Product UI 180ms vs Editorial 360ms 85%-tension vs Game VFX impact-hold).
 */
export function MotionPhysicsComparatorPlate() {
  const [selected, setSelected] = useState<MediumId>('editorial');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef<number | null>(null);

  const stopPlayback = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setPlaying(false);
  }, []);

  const triggerCompare = useCallback(() => {
    stopPlayback();

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setElapsedMs(400);
      return;
    }

    setPlaying(true);
    setElapsedMs(0);
    const start = performance.now();

    const tick = (now: number) => {
      const dt = now - start;
      if (dt >= 400) {
        setElapsedMs(400);
        setPlaying(false);
        rafRef.current = null;
        return;
      }
      setElapsedMs(dt);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [stopPlayback]);

  const resetCompare = useCallback(() => {
    stopPlayback();
    setElapsedMs(0);
  }, [stopPlayback]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const activeSpec =
    MEDIUMS.find((m) => m.id === selected) ?? MEDIUMS[1];
  const playheadX = 32 + (Math.min(400, elapsedMs) / 400) * 236;

  return (
    <figure
      data-mini-plate=""
      data-interactive-plate="motion-physics-comparator"
      data-active-medium={selected}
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
          INTERACTIVE PLATE II · 3-MEDIUM MOTION PHYSICS
        </span>
        <span
          className="font-mono text-xs uppercase tabular-nums"
          style={{ color: 'var(--mds-color-text-secondary)' }}
        >
          T = {Math.round(elapsedMs)}MS / 400MS
        </span>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Medium selector tabs + Play/Reset controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="매체별 모션 곡선 선택"
            className="flex flex-wrap gap-2"
          >
            {MEDIUMS.map((m) => {
              const isSelected = m.id === selected;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelected(m.id)}
                  className="inline-flex items-center min-h-11 px-3 py-1.5 border-2 rounded-sm font-mono text-xs font-semibold cursor-pointer mds-focus-ring"
                  style={{
                    borderColor: isSelected
                      ? 'var(--mds-color-brand-primary)'
                      : 'var(--mds-color-border-default)',
                    backgroundColor: isSelected
                      ? 'var(--mds-color-brand-primary)'
                      : 'var(--mds-color-bg-base)',
                    color: isSelected
                      ? 'var(--mds-color-text-inverse)'
                      : 'var(--mds-color-text-primary)',
                  }}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerCompare}
              data-motion-play=""
              className="inline-flex items-center justify-center min-h-11 px-4 py-1.5 border-2 rounded-sm font-mono text-xs font-bold uppercase cursor-pointer mds-focus-ring"
              style={{
                borderColor: 'var(--mds-color-text-primary)',
                backgroundColor: 'var(--mds-color-text-primary)',
                color: 'var(--mds-color-text-inverse)',
              }}
            >
              {playing ? '재생 중…' : '▶ 3매체 비교 재생'}
            </button>
            <button
              type="button"
              onClick={resetCompare}
              className="inline-flex items-center justify-center min-h-11 px-3 py-1.5 border-2 rounded-sm font-mono text-xs font-semibold uppercase cursor-pointer mds-focus-ring"
              style={{
                borderColor: 'var(--mds-color-border-default)',
                backgroundColor: 'var(--mds-color-bg-base)',
                color: 'var(--mds-color-text-secondary)',
              }}
            >
              초기화
            </button>
          </div>
        </div>

        {/* Synchronized Curves + 3 Physics Tracks */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* SVG Displacement Graph */}
          <div
            className="lg:col-span-5 border p-2.5"
            style={{
              borderColor: 'var(--mds-color-border-subtle)',
              backgroundColor: 'var(--mds-color-bg-base)',
            }}
          >
            <svg
              viewBox="0 0 284 134"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="프로덕트 UI, 에디토리얼 웹, 게임 VFX의 시간 대비 변위 곡선 비교"
              className="w-full h-auto block"
            >
              {/* Axes & 100% target hairline */}
              <line
                x1="32"
                y1="28"
                x2="268"
                y2="28"
                stroke="var(--mds-color-border-subtle)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line
                x1="32"
                y1="112"
                x2="268"
                y2="112"
                stroke="var(--mds-color-border-default)"
                strokeWidth="1"
              />
              <line
                x1="32"
                y1="16"
                x2="32"
                y2="112"
                stroke="var(--mds-color-border-default)"
                strokeWidth="1"
              />

              {/* 3 Medium Displacement Curves */}
              {MEDIUMS.map((m) => {
                const isSelected = m.id === selected;
                return (
                  <path
                    key={m.id}
                    d={CURVE_PATHS[m.id]}
                    stroke={
                      isSelected
                        ? 'var(--mds-color-brand-primary)'
                        : 'var(--mds-color-text-muted)'
                    }
                    strokeWidth={isSelected ? '2.4' : '1.2'}
                    strokeLinecap="round"
                    opacity={isSelected ? 1 : 0.45}
                  />
                );
              })}

              {/* Playhead vertical cursor */}
              {elapsedMs > 0 && (
                <line
                  x1={playheadX.toFixed(1)}
                  y1="16"
                  x2={playheadX.toFixed(1)}
                  y2="112"
                  stroke="var(--mds-color-text-primary)"
                  strokeWidth="1.2"
                />
              )}

              <text
                x="32"
                y="126"
                fill="var(--mds-color-text-muted)"
                fontSize="8.5"
                fontFamily="var(--mds-font-mono, monospace)"
              >
                0MS
              </text>
              <text
                x="134"
                y="126"
                fill="var(--mds-color-text-muted)"
                fontSize="8.5"
                fontFamily="var(--mds-font-mono, monospace)"
              >
                180MS
              </text>
              <text
                x="234"
                y="126"
                fill="var(--mds-color-text-muted)"
                fontSize="8.5"
                fontFamily="var(--mds-font-mono, monospace)"
              >
                400MS
              </text>
            </svg>
          </div>

          {/* 3 Synchronized Tactile Rails */}
          <div className="lg:col-span-7 space-y-3">
            {MEDIUMS.map((m) => {
              const disp = sampleMediumDisplacement(m.id, elapsedMs);
              const clampedPercent = Math.max(0, Math.min(100, disp * 94));
              const isSelected = m.id === selected;
              return (
                <div
                  key={m.id}
                  data-motion-track={m.id}
                  className="p-3 border rounded-sm"
                  style={{
                    borderColor: isSelected
                      ? 'var(--mds-color-brand-primary)'
                      : 'var(--mds-color-border-subtle)',
                    backgroundColor: 'var(--mds-color-bg-base)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2 font-mono text-xs">
                    <span
                      className="font-bold"
                      style={{
                        color: isSelected
                          ? 'var(--mds-color-brand-primary)'
                          : 'var(--mds-color-text-primary)',
                      }}
                    >
                      {m.label}
                    </span>
                    <span
                      className="tabular-nums"
                      style={{ color: 'var(--mds-color-text-muted)' }}
                    >
                      {m.timing}
                    </span>
                  </div>
                  <div
                    className="relative w-full overflow-hidden rounded-sm"
                    style={{
                      height: '12px',
                      backgroundColor: 'var(--mds-color-bg-overlay)',
                      border: '1px solid var(--mds-color-border-default)',
                    }}
                  >
                    <div
                      className="h-full origin-left will-change-transform"
                      style={{
                        width: '100%',
                        transform: `scaleX(${Math.min(1, clampedPercent / 100)})`,
                        backgroundColor: isSelected
                          ? 'var(--mds-color-brand-primary)'
                          : 'var(--mds-color-text-primary)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Medium Readout */}
        <div
          aria-live="polite"
          className="pt-3 border-t flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
          style={{ borderColor: 'var(--mds-color-border-subtle)' }}
        >
          <p
            className="text-xs leading-relaxed keep-all m-0"
            style={{ color: 'var(--mds-color-text-secondary)' }}
          >
            <strong style={{ color: 'var(--mds-color-text-primary)' }}>
              {activeSpec.label}
            </strong>{' '}
            — {activeSpec.summary}
          </p>
          <code
            className="font-mono text-xs shrink-0"
            style={{ color: 'var(--mds-color-brand-primary)' }}
          >
            {activeSpec.curve}
          </code>
        </div>
      </div>
    </figure>
  );
}
