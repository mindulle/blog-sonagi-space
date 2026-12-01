'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { haptics } from '@/lib/haptics';

const SEEDS = [
  [118, 112, 74, 72],
  [118, 112, 92, 54],
  [118, 112, 118, 46],
  [118, 112, 144, 54],
  [118, 112, 162, 74],
  [118, 112, 166, 102],
  [118, 112, 156, 130],
  [118, 112, 82, 138],
  [118, 112, 68, 106],
] as const;

export function DandelionSpotIllustration() {
  const [dispersed, setDispersed] = useState(0);
  const allDispersed = dispersed >= SEEDS.length;

  useEffect(() => {
    if (!allDispersed) return;
    const timer = window.setTimeout(() => setDispersed(0), 6000);
    return () => window.clearTimeout(timer);
  }, [allDispersed]);

  const handleTap = () => {
    haptics.playDewTap();
    setDispersed((prev) => (prev >= SEEDS.length ? 0 : prev + 1));
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        data-motif="figure"
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="민들레 홀씨 1도 펜 선화 스팟 삽화"
        onClick={handleTap}
        className="mds-dandelion-figure w-32 h-32 md:w-36 md:h-36 mx-auto select-none cursor-pointer"
      >
        <g className="mds-dandelion-head">
          <path
            d="M112 222 C112 184, 114 152, 118 118"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle
            cx="118"
            cy="112"
            r="5"
            fill="var(--mds-color-bg-base)"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
          />
          {SEEDS.map(([x1, y1, x2, y2], idx) => (
            <g
              key={idx}
              className={
                idx < dispersed
                  ? 'mds-dandelion-seed-away pointer-events-none'
                  : 'mds-dandelion-attached'
              }
            >
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--mds-color-text-primary)"
                strokeWidth="1.25"
                strokeOpacity="0.85"
              />
              <path
                d={`M${x2 - 6} ${y2 - 5} Q${x2} ${y2 + 2} ${x2 + 6} ${y2 - 5}`}
                stroke="var(--mds-color-text-primary)"
                strokeWidth="1.25"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
        <g transform="translate(178, 42) rotate(22)">
          <g className="mds-dandelion-seed">
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="20"
              stroke="var(--mds-color-brand-primary)"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M-8 -5 Q0 2 8 -5"
              stroke="var(--mds-color-brand-primary)"
              strokeWidth="1.75"
              fill="none"
              strokeLinecap="round"
            />
            <ellipse
              cx="0"
              cy="23"
              rx="2.5"
              ry="4.5"
              fill="var(--mds-color-brand-primary)"
            />
          </g>
        </g>
      </svg>

      {allDispersed ? (
        <Link
          href="/notes"
          className="mt-2 text-xs font-mono tracking-wider uppercase mds-link"
          style={{ color: 'var(--mds-color-brand-primary-hover)' }}
        >
          모든 씨앗이 정원으로 날아갔습니다 →
        </Link>
      ) : (
        <span
          className="mt-2 text-xs font-mono tracking-wider uppercase"
          style={{ color: 'var(--mds-color-text-secondary)' }}
        >
          FIG. 01 — SEED DISPERSAL
        </span>
      )}
    </div>
  );
}
