import React from 'react';

export interface EndMarkProps {
  className?: string;
  size?: number;
}

/**
 * EndMark — Option 1: THE SINGLE SEED (Monochrome Editorial Mark)
 *
 * 기사 본문 종결부에 툭 얹히는 1도 모노크롬 THE SINGLE SEED 활판 인쇄 종결 표식.
 */
export function EndMark({ className = '', size = 18 }: EndMarkProps) {
  return (
    <span
      className={`inline-flex items-center justify-center align-middle ml-2 text-[var(--mds-color-brand-primary)] select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        data-motif="endmark"
        data-brand-symbol="option-1-single-seed"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 1. Outer Open Arc (Parachute Canopy) */}
        <path
          d="M 5.4 7.6 A 7.2 7.2 0 0 1 18.6 7.6"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        />
        {/* 2. Inner Hairline Echo Arc */}
        <path
          d="M 8.4 10.6 A 4.2 4.2 0 0 1 15.6 10.6"
          stroke="currentColor"
          strokeWidth={1.25}
          strokeLinecap="round"
          opacity={0.5}
        />
        {/* 3. Architectural Vertical Stem */}
        <line
          x1="12"
          y1="5.8"
          x2="12"
          y2="17.4"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        />
        {/* 4. Monochrome Seed Dot */}
        <circle cx="12" cy="20.2" r="1.5" fill="currentColor" />
      </svg>
    </span>
  );
}
