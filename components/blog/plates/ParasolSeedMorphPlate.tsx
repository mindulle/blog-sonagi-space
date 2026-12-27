'use client';

import React, { useId, useState } from 'react';

const PRESETS = [
  { label: '파라솔 (⌢)', value: 0 },
  { label: '전환축 (—)', value: 50 },
  { label: '민들레 홀씨 (⌣)', value: 100 },
] as const;

/**
 * Living Interactive Mini-Plate #1 (mindulle-single-seed-symbol):
 * Parasol (⌢) <-> Dandelion Seed (⌣) interactive arc morph slider.
 * Pure React + SVG, zero external dependencies, keyboard operable, CSS-variable driven.
 */
export function ParasolSeedMorphPlate() {
  const [morph, setMorph] = useState(0);
  const sliderId = useId();

  const t = morph / 100;
  // Outer arc control point: 14 (parasol dome ⌢) -> 130 (dandelion cup ⌣)
  const outerCtrlY = 14 + t * 116;
  // Inner echo arc control point: 46 -> 118
  const innerCtrlY = 46 + t * 72;
  // Stem top tracks the arc midpoint so the canopy stays anchored cleanly
  const outerMidY = 0.25 * 72 + 0.5 * outerCtrlY + 0.25 * 72;
  const stemTopY = Math.max(40, Math.min(92, outerMidY));

  const rainOpacity = Math.max(0, 1 - t * 2.4);
  const windOpacity = Math.max(0, (t - 0.58) * 2.38);

  const stageLabel =
    morph <= 30
      ? 'PARASOL · 비 오면 파라솔 (⌢)'
      : morph >= 70
        ? 'DANDELION SEED · 바람 불면 홀씨 (⌣)'
        : 'INFLECTION AXIS · 기하학적 전환점';

  const stageCaption =
    morph <= 30
      ? '열린 호가 아래를 감싸 빗줄기를 받아내는 소나기 파라솔 형태입니다.'
      : morph >= 70
        ? '같은 4개의 획이 위로 뒤집혀 바람을 타고 날아오르는 민들레 홀씨가 됩니다.'
        : '외곽 호의 곡률이 0을 통과하며 두 은유(소나기 ↔ 민들레)가 교차합니다.';

  return (
    <figure
      data-mini-plate=""
      data-interactive-plate="parasol-seed-morph"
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
          INTERACTIVE PLATE I · ARC MORPH
        </span>
        <span
          className="font-mono text-xs uppercase tabular-nums"
          style={{ color: 'var(--mds-color-text-secondary)' }}
        >
          MORPH {morph}%
        </span>
      </div>

      <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* SVG Stage */}
        <div
          className="md:col-span-6 border p-3 flex items-center justify-center"
          style={{
            borderColor: 'var(--mds-color-border-subtle)',
            backgroundColor: 'var(--mds-color-bg-base)',
          }}
        >
          <svg
            viewBox="0 0 280 184"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label={`파라솔에서 민들레 홀씨로 변환되는 단일 씨앗 심볼 도판 (${morph}%)`}
            className="w-full h-auto block"
            style={{ maxWidth: '280px' }}
          >
            {/* 1px Registration Crosshair & Open Dial Circle */}
            <circle
              cx="140"
              cy="94"
              r="72"
              stroke="var(--mds-color-border-default)"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <line
              x1="44"
              y1="72"
              x2="236"
              y2="72"
              stroke="var(--mds-color-border-subtle)"
              strokeWidth="1"
            />

            {/* Rain streaks (visible in Parasol phase) */}
            <g opacity={rainOpacity}>
              <line
                x1="78"
                y1="16"
                x2="70"
                y2="34"
                stroke="var(--mds-color-text-muted)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <line
                x1="140"
                y1="8"
                x2="132"
                y2="24"
                stroke="var(--mds-color-brand-primary)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <line
                x1="204"
                y1="16"
                x2="196"
                y2="34"
                stroke="var(--mds-color-text-muted)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </g>

            {/* Wind release rays (visible in Dandelion Seed phase) */}
            <g opacity={windOpacity}>
              <line
                x1="196"
                y1="44"
                x2="226"
                y2="16"
                stroke="var(--mds-color-brand-primary)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <line
                x1="206"
                y1="62"
                x2="232"
                y2="46"
                stroke="var(--mds-color-text-muted)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </g>

            {/* 1. Outer Open Arc */}
            <path
              data-morph-arc="outer"
              d={`M 74 72 Q 140 ${outerCtrlY.toFixed(1)} 206 72`}
              stroke="var(--mds-color-text-primary)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            {/* 2. Inner Echo Arc */}
            <path
              data-morph-arc="inner"
              d={`M 98 82 Q 140 ${innerCtrlY.toFixed(1)} 182 82`}
              stroke="var(--mds-color-text-secondary)"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.65"
            />

            {/* 3. Architectural Vertical Stem */}
            <line
              x1="140"
              y1={stemTopY.toFixed(1)}
              x2="140"
              y2="146"
              stroke="var(--mds-color-text-primary)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            {/* 4. Burnished Amber Seed Dot */}
            <circle
              cx="140"
              cy="158"
              r="6.5"
              fill="var(--mds-color-brand-primary)"
            />
          </svg>
        </div>

        {/* Interactive Controls */}
        <div className="md:col-span-6 space-y-4">
          <div aria-live="polite" className="space-y-1.5">
            <div
              className="font-mono text-xs font-bold uppercase"
              style={{
                color: 'var(--mds-color-brand-primary)',
                letterSpacing: '0.12em',
              }}
            >
              {stageLabel}
            </div>
            <p
              className="text-sm leading-relaxed keep-all m-0"
              style={{ color: 'var(--mds-color-text-secondary)' }}
            >
              {stageCaption}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between font-mono text-xs">
              <label
                htmlFor={sliderId}
                style={{ color: 'var(--mds-color-text-primary)' }}
              >
                곡률 변환 (⌢ → ⌣)
              </label>
              <span
                className="tabular-nums"
                style={{ color: 'var(--mds-color-text-muted)' }}
              >
                Q.y = {outerCtrlY.toFixed(0)}px
              </span>
            </div>
            <input
              id={sliderId}
              type="range"
              min={0}
              max={100}
              step={1}
              value={morph}
              onChange={(e) => setMorph(Number(e.target.value))}
              aria-label="파라솔에서 민들레 홀씨로 호 곡률 변환"
              className="mds-mini-plate__range mds-focus-ring"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {PRESETS.map((preset) => {
              const isSelected = morph === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setMorph(preset.value)}
                  aria-pressed={isSelected}
                  className="inline-flex items-center justify-center min-h-11 px-2.5 py-1.5 border-2 rounded-sm font-mono text-xs font-semibold whitespace-nowrap cursor-pointer mds-focus-ring"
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
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </figure>
  );
}
