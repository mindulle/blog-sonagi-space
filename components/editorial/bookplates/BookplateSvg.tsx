import React from 'react';
import type { BookplateId } from './resolver';

export const BOOKPLATE_TRANSFORM = 'translate(0,1024) scale(0.05,-0.05)';

export interface BookplateSvgProps {
  id: BookplateId;
  pathD: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Pure presentational GP66 Art Nouveau monoline bookplate SVG (768x1024, 3:4).
 * Carries ZERO path data of its own so client bundles stay lean.
 * Automatically inverts across DAY (#161616) and NIGHT (#F5F2EB) via currentColor.
 */
export function BookplateSvg({
  id,
  pathD,
  className,
  style,
}: BookplateSvgProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 768 1024"
      fill="none"
      aria-hidden="true"
      data-artnouveau-bookplate={id}
      className={className}
      style={style}
    >
      <path
        transform={BOOKPLATE_TRANSFORM}
        fill="currentColor"
        d={pathD}
      />
    </svg>
  );
}
