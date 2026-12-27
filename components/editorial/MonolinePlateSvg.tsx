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
  /**
   * Optional series title or slug used to deterministically generate a unique
   * Swiss-editorial geometric composition whenever `variant === 'journal'`.
   */
  seedKey?: string;
  className?: string;
}

/**
 * Stable 32-bit FNV-1a hash for deterministic SSR/hydration-identical
 * generative SVG geometry (zero randomness).
 */
export function hashSeedKey(seedKey: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seedKey.length; i++) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function nextSeededUnit(state: { value: number }): number {
  // Mulberry32 step (pure deterministic PRNG)
  state.value = (state.value + 0x6d2b79f5) >>> 0;
  let t = state.value;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function renderGenerativeSwissPlate(seedKey: string) {
  const hash = hashSeedKey(seedKey || 'mindulle-journal');
  const rng = { value: hash };

  const motif = hash % 4; // 0: concentric rings, 1: nested Swiss columns, 2: twin arcs, 3: diagonal meridian + parallels
  const colSplit = Math.round(72 + nextSeededUnit(rng) * 96); // 72..168
  const rowSplit = Math.round(52 + nextSeededUnit(rng) * 52); // 52..104
  const ringCx = Math.round(88 + nextSeededUnit(rng) * 64); // 88..152
  const ringCy = Math.round(62 + nextSeededUnit(rng) * 32); // 62..94
  const primaryR = Math.round(28 + nextSeededUnit(rng) * 18); // 28..46
  const secondaryR = Math.max(12, primaryR - Math.round(10 + nextSeededUnit(rng) * 10));
  const parallelCount = 3 + (hash % 4); // 3..6
  const accentX = Math.round(54 + nextSeededUnit(rng) * 132);
  const accentY = Math.round(42 + nextSeededUnit(rng) * 72);
  const diagFlip = ((hash >>> 3) & 1) === 1;

  const parallelLines = Array.from({ length: parallelCount }, (_, idx) => {
    const offset = idx * 9;
    return {
      id: idx,
      y: Math.min(130, 40 + offset + (hash % 18)),
      x1: diagFlip ? 40 : 126,
      x2: diagFlip ? 114 : 200,
    };
  });

  return (
    <g data-generative-seed={seedKey || 'mindulle-journal'} data-generative-motif={motif}>
      {/* Deterministic 1px Swiss hairline grid guides */}
      <line
        x1={colSplit}
        y1="20"
        x2={colSplit}
        y2="136"
        stroke="var(--mds-color-border-default)"
        strokeWidth="1"
      />
      <line
        x1="28"
        y1={rowSplit}
        x2="212"
        y2={rowSplit}
        stroke="var(--mds-color-border-default)"
        strokeWidth="1"
      />

      {motif === 0 && (
        <>
          <circle
            cx={ringCx}
            cy={ringCy}
            r={primaryR}
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
          />
          <circle
            cx={ringCx}
            cy={ringCy}
            r={secondaryR}
            stroke="var(--mds-color-text-secondary)"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <line
            x1={ringCx - primaryR - 14}
            y1={ringCy}
            x2={ringCx + primaryR + 14}
            y2={ringCy}
            stroke="var(--mds-color-text-primary)"
            strokeWidth="1.6"
          />
        </>
      )}

      {motif === 1 && (
        <>
          <rect
            x="38"
            y="28"
            width={Math.max(54, colSplit - 38)}
            height="100"
            rx="2"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
          />
          <rect
            x={colSplit + 8}
            y="28"
            width={Math.max(36, 202 - colSplit - 8)}
            height={Math.max(32, rowSplit - 28)}
            rx="2"
            stroke="var(--mds-color-text-secondary)"
            strokeWidth="1.2"
          />
          {parallelLines.map((line) => (
            <line
              key={line.id}
              x1={line.x1}
              y1={line.y}
              x2={line.x2}
              y2={line.y}
              stroke="var(--mds-color-text-secondary)"
              strokeWidth="1.2"
            />
          ))}
        </>
      )}

      {motif === 2 && (
        <>
          <path
            d={`M 42 ${rowSplit} A ${primaryR} ${primaryR} 0 0 1 ${42 + primaryR * 2} ${rowSplit}`}
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d={`M ${200 - primaryR * 2} ${rowSplit} A ${primaryR} ${primaryR} 0 0 0 200 ${rowSplit}`}
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect
            x={ringCx - 24}
            y={rowSplit - 18}
            width="48"
            height="36"
            rx="2"
            stroke="var(--mds-color-text-secondary)"
            strokeWidth="1.2"
          />
        </>
      )}

      {motif === 3 && (
        <>
          <rect
            x="36"
            y="26"
            width="168"
            height="104"
            rx="2"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="2"
          />
          <line
            x1={diagFlip ? '36' : '204'}
            y1="26"
            x2={diagFlip ? '204' : '36'}
            y2="130"
            stroke="var(--mds-color-text-primary)"
            strokeWidth="1.8"
          />
          {parallelLines.map((line) => (
            <line
              key={line.id}
              x1={line.x1}
              y1={line.y}
              x2={line.x2}
              y2={line.y}
              stroke="var(--mds-color-text-secondary)"
              strokeWidth="1.2"
            />
          ))}
        </>
      )}

      {/* Single Amber Accent Point + Precision Caliper Rule */}
      <line
        x1={accentX}
        y1={Math.max(22, accentY - 18)}
        x2={accentX}
        y2={Math.min(134, accentY + 18)}
        stroke="var(--mds-color-brand-primary)"
        strokeWidth="1.2"
        strokeDasharray="2 3"
      />
      <circle
        cx={accentX}
        cy={accentY}
        r="4.5"
        fill="var(--mds-color-brand-primary)"
      />
    </g>
  );
}

/**
 * Pure monoline SVG cover/preview plates (2px structural strokes, 1px guides,
 * single amber accent point). 100% CSS-variable driven for DAY & NIGHT parity.
 */
export function MonolinePlateSvg({
  variant,
  seedKey,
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

      {variant === 'journal' &&
        renderGenerativeSwissPlate(seedKey || 'mindulle-journal')}
    </svg>
  );
}
