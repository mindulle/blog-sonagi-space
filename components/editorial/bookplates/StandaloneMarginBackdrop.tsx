import React from 'react';
import { BOOKPLATE_TRANSFORM } from './BookplateSvg';
import { getBookplatePath } from './registry';
import type { BookplateId } from './resolver';

export interface StandaloneMarginBackdropProps {
  plateId?: BookplateId;
}

/**
 * Desktop-only (>= 1280px, completely hidden on < 1280px) topic-matched
 * GP66 Art Nouveau left-margin watermark for standalone articles.
 *
 * Positioned cleanly in the LEFT outer margin ONLY (`data-standalone-backdrop="left"`)
 * to balance the Right Sticky Rail without colliding with the 720px center prose column.
 * Rendered at softer opacity (13% DAY / 11% NIGHT via CSS tokens) with gentle edge fade.
 */
export function StandaloneMarginBackdrop({
  plateId = 'essay',
}: StandaloneMarginBackdropProps) {
  const pathD = getBookplatePath(plateId);

  return (
    <div
      data-standalone-backdrop="left"
      data-bookplate-id={plateId}
      aria-hidden="true"
      className="mds-standalone-backdrop"
    >
      <div className="mds-standalone-backdrop__wing">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 768 1024"
          preserveAspectRatio="xMinYMid meet"
          fill="none"
          aria-hidden="true"
          data-artnouveau-bookplate={plateId}
          className="mds-standalone-backdrop__svg"
        >
          <path
            transform={BOOKPLATE_TRANSFORM}
            fill="currentColor"
            d={pathD}
          />
        </svg>
      </div>
    </div>
  );
}
