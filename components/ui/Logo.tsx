import type { HTMLAttributes, SVGProps } from 'react';

export interface MindulleSymbolProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * Mindulle Canonical Master Symbol — Option 1: THE SINGLE SEED
 * Mirrors mindulle/mindulle-brand assets/svg/brand/mindulle-symbol-master.svg
 * (120x120 canonical grid: outer open arc, inner hairline echo arc,
 * architectural vertical stem, burnished amber seed dot).
 */
export function MindulleSymbol({
  size = 28,
  className = '',
  ...props
}: MindulleSymbolProps) {
  const isCompact = size <= 36;
  const mainStroke = isCompact ? 5.2 : 3.6;
  const echoStroke = isCompact ? 3.2 : 2.4;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      fill="none"
      data-brand-symbol="option-1-single-seed"
      className={`shrink-0 ${className}`}
      {...props}
    >
      {/* 1. Outer Open Arc (Parachute Canopy / Sonagi Parasol) */}
      <path
        d="M 27 38 A 36 36 0 0 1 93 38"
        stroke="var(--mds-color-text-primary)"
        strokeWidth={mainStroke}
        strokeLinecap="round"
      />

      {/* 2. Inner Hairline Echo Arc */}
      <path
        d="M 42 53 A 21 21 0 0 1 78 53"
        stroke="var(--mds-color-text-primary)"
        strokeWidth={echoStroke}
        strokeLinecap="round"
        opacity={0.5}
      />

      {/* 3. Architectural Vertical Stem */}
      <line
        x1="60"
        y1="29"
        x2="60"
        y2="89"
        stroke="var(--mds-color-text-primary)"
        strokeWidth={mainStroke}
        strokeLinecap="round"
      />

      {/* 4. Burnished Amber Seed Dot */}
      <circle
        cx="60"
        cy="99.5"
        r="6.75"
        fill="var(--mds-color-brand-primary)"
      />
    </svg>
  );
}

export interface LogoProps extends HTMLAttributes<HTMLSpanElement> {
  height?: number;
}

export function Logo({ height = 28, className = '', style, ...props }: LogoProps) {
  return (
    <span
      className={`mds-logo inline-flex items-center gap-2.5 select-none ${className}`}
      style={style}
      {...props}
    >
      <MindulleSymbol
        size={height}
        className="mds-logo__symbol"
        aria-hidden="true"
      />
      <span
        className="mds-logo__wordmark font-bold tracking-[0.22em] uppercase text-[var(--mds-color-text-primary)] leading-none"
        style={{
          fontFamily: 'var(--font-cinematic, serif)',
          fontSize: `var(--mds-logo-wordmark-size, ${Math.round(height * 0.68)}px)`,
        }}
      >
        MINDULLE
      </span>
    </span>
  );
}
