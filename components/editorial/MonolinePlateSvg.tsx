import React from 'react';

export type PlateVariant =
  | 'seed'
  | 'motion'
  | 'specimen'
  | 'vernacular'
  | 'grid'
  | 'journal';

export function resolvePlateVariant(slugOrSeries: string): PlateVariant {
  const key = slugOrSeries.toLowerCase();
  if (
    key.includes('single-seed') ||
    key.includes('parasol') ||
    key.includes('시각 언어와 설치작품')
  ) {
    return 'seed';
  }
  if (key.includes('four-medium') || key.includes('motion')) {
    return 'motion';
  }
  if (
    key.includes('mds-ed06') ||
    key.includes('specimen') ||
    key.includes('case-study') ||
    key.includes('sonagi-design-system') ||
    key.includes('shape-color') ||
    key.includes('소나기 디자인 시스템')
  ) {
    return 'specimen';
  }
  if (key.includes('vernacular') || key.includes('typography')) {
    return 'vernacular';
  }
  if (
    key.includes('pixel-perfect') ||
    key.includes('flexbox') ||
    key.includes('token-variables') ||
    key.includes('handoff') ||
    key.includes('픽셀 퍼펙트')
  ) {
    return 'grid';
  }
  return 'journal';
}

export function getPlateCode(variant: PlateVariant): string {
  switch (variant) {
    case 'seed':
      return 'PLATE I · SINGLE SEED';
    case 'motion':
      return 'PLATE II · MOTION GRAMMAR';
    case 'specimen':
      return 'PLATE III · ED. 06 SPECIMEN';
    case 'vernacular':
      return 'PLATE IV · LEXICON TYPE';
    case 'grid':
      return 'PLATE V · PIXEL SYSTEM';
    default:
      return 'PLATE VI · FOLIO';
  }
}

export interface MonolinePlateSvgProps {
  variant: PlateVariant;
  className?: string;
}

/**
 * Pure monoline SVG cover/preview plates (2px structural strokes, 1px guides,
 * single amber accent point). 100% CSS-variable driven for DAY & NIGHT parity.
 */
export function MonolinePlateSvg({
  variant,
  className = '',
}: MonolinePlateSvgProps) {
  return (
    <svg
      viewBox="0 0 240 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      data-plate-variant={variant}
      className={`w-full h-auto block ${className}`}
    >
      {/* Subtle 1px corner registration ticks */}
      <path
        d="M 10 18 V 10 H 18 M 222 10 H 230 V 18 M 10 138 V 146 H 18 M 222 146 H 230 V 138"
        stroke="var(--mds-color-border-default)"
        strokeWidth="1"
      />

      {variant === 'seed' && (
        <g>
          {/* Open Dial outer hairline ring */}
          <circle
            cx="120"
            cy="78"
            r="52"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          {/* Parasol / Seed outer open arc */}
          <path
            d="M 86 64 A 36 36 0 0 1 154 64"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Inner echo arc */}
          <path
            d="M 100 76 A 21 21 0 0 1 140 76"
            stroke="var(--mds-color-text-secondary)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Architectural vertical stem */}
          <line
            x1="120"
            y1="52"
            x2="120"
            y2="106"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Release ray at -45deg */}
          <line
            x1="154"
            y1="44"
            x2="176"
            y2="22"
            stroke="var(--mds-color-brand-primary)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Amber seed dot */}
          <circle
            cx="120"
            cy="115"
            r="5.5"
            fill="var(--mds-color-brand-primary)"
          />
        </g>
      )}

      {variant === 'motion' && (
        <g>
          {/* Axes */}
          <line
            x1="36"
            y1="126"
            x2="206"
            y2="126"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
          />
          <line
            x1="36"
            y1="30"
            x2="36"
            y2="126"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
          />
          {/* Linear reference */}
          <line
            x1="36"
            y1="126"
            x2="200"
            y2="34"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          {/* 85% tension bezier curve */}
          <path
            d="M 36 126 C 62 44, 82 34, 200 34"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Product UI curve */}
          <path
            d="M 36 126 C 90 124, 118 44, 200 34"
            stroke="var(--mds-color-text-secondary)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* 85% apex marker */}
          <line
            x1="78"
            y1="44"
            x2="78"
            y2="126"
            stroke="var(--mds-color-brand-primary)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <circle
            cx="78"
            cy="44"
            r="4.5"
            fill="var(--mds-color-brand-primary)"
          />
        </g>
      )}

      {variant === 'specimen' && (
        <g>
          {/* 12-col asymmetric poster bento wireframe */}
          <rect
            x="28"
            y="24"
            width="92"
            height="54"
            rx="3"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
          />
          <rect
            x="128"
            y="24"
            width="84"
            height="54"
            rx="3"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
          />
          {/* Amber 15% accent column */}
          <rect
            x="128"
            y="24"
            width="18"
            height="54"
            fill="var(--mds-color-brand-primary)"
            opacity="0.9"
          />
          <rect
            x="28"
            y="86"
            width="54"
            height="46"
            rx="3"
            stroke="var(--mds-color-text-secondary)"
            strokeWidth="1.2"
          />
          <rect
            x="90"
            y="86"
            width="122"
            height="46"
            rx="3"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
          />
          {/* Curve inside primary tile */}
          <path
            d="M 40 66 C 58 34, 78 36, 108 36"
            stroke="var(--mds-color-brand-primary)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Baseline ticks inside bottom tile */}
          <line
            x1="104"
            y1="102"
            x2="196"
            y2="102"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
          />
          <line
            x1="104"
            y1="114"
            x2="174"
            y2="114"
            stroke="var(--mds-color-text-secondary)"
            strokeWidth="1.2"
          />
        </g>
      )}

      {variant === 'vernacular' && (
        <g>
          {/* 6px baseline horizontal guides */}
          <line
            x1="28"
            y1="44"
            x2="212"
            y2="44"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
          />
          <line
            x1="28"
            y1="78"
            x2="212"
            y2="78"
            stroke="var(--mds-color-brand-primary)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1="28"
            y1="112"
            x2="212"
            y2="112"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="1.5"
          />
          {/* Architectural typography glyph silhouettes */}
          <path
            d="M 46 112 L 66 44 L 86 112 M 53 90 H 79"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="114"
            cy="96"
            r="16"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
          />
          <line
            x1="130"
            y1="80"
            x2="130"
            y2="112"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Hangul proportion block (가 geometric frame) */}
          <path
            d="M 152 54 H 178 V 76 C 178 92, 168 104, 152 110 M 192 48 V 112 M 192 78 H 204"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="204"
            cy="78"
            r="3.5"
            fill="var(--mds-color-brand-primary)"
          />
        </g>
      )}

      {variant === 'grid' && (
        <g>
          {/* Modular 6px/8px structural grid */}
          <rect
            x="32"
            y="26"
            width="176"
            height="104"
            rx="3"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
          />
          <line
            x1="90"
            y1="26"
            x2="90"
            y2="130"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
          />
          <line
            x1="150"
            y1="26"
            x2="150"
            y2="130"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
          />
          <line
            x1="32"
            y1="62"
            x2="208"
            y2="62"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
          />
          <line
            x1="32"
            y1="96"
            x2="208"
            y2="96"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
          />
          {/* Highlighted flex child */}
          <rect
            x="96"
            y="68"
            width="48"
            height="22"
            rx="2"
            stroke="var(--mds-color-brand-primary)"
            strokeWidth="2"
          />
          <circle
            cx="120"
            cy="79"
            r="3"
            fill="var(--mds-color-brand-primary)"
          />
          {/* Dimension caliper top */}
          <path
            d="M 90 18 H 150 M 90 15 V 21 M 150 15 V 21"
            stroke="var(--mds-color-brand-primary)"
            strokeWidth="1.4"
          />
        </g>
      )}

      {variant === 'journal' && (
        <g>
          {/* Broadsheet front page wire */}
          <rect
            x="40"
            y="22"
            width="160"
            height="112"
            rx="3"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
          />
          <line
            x1="54"
            y1="38"
            x2="186"
            y2="38"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
          />
          <line
            x1="54"
            y1="44"
            x2="186"
            y2="44"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
          />
          <line
            x1="132"
            y1="54"
            x2="132"
            y2="122"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
          />
          <rect
            x="54"
            y="56"
            width="66"
            height="28"
            stroke="var(--mds-color-text-secondary)"
            strokeWidth="1.2"
          />
          <line
            x1="54"
            y1="96"
            x2="120"
            y2="96"
            stroke="var(--mds-color-text-secondary)"
            strokeWidth="1.2"
          />
          <line
            x1="54"
            y1="108"
            x2="110"
            y2="108"
            stroke="var(--mds-color-border-default)"
            strokeWidth="1"
          />
          <circle
            cx="159"
            cy="88"
            r="14"
            stroke="var(--mds-color-brand-primary)"
            strokeWidth="1.8"
          />
          <circle
            cx="159"
            cy="88"
            r="3.5"
            fill="var(--mds-color-brand-primary)"
          />
        </g>
      )}
    </svg>
  );
}
