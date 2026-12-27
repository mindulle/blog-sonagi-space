import React from 'react';
import { BookplateSvg, BOOKPLATE_TRANSFORM } from './BookplateSvg';
import { getBookplatePath } from './registry';
import {
  resolveArtNouveauBookplate,
  resolveArticleBookplate,
  type BookplateId,
  type BookplateIssueKey,
  type ArticleBookplateInput,
  type ResolvedArticleBookplate,
} from './resolver';
import {
  SeriesBookplateFrame,
  type SeriesBookplateFrameProps,
} from './SeriesBookplateFrame';

export {
  resolveArtNouveauBookplate,
  resolveArticleBookplate,
  SeriesBookplateFrame,
};
export type {
  BookplateId,
  BookplateIssueKey,
  ArticleBookplateInput,
  ResolvedArticleBookplate,
  SeriesBookplateFrameProps,
};

export interface ArtNouveauBookplateSvgProps {
  /** Any of the 6 permanent GP66 Art Nouveau bookplates. */
  id?: BookplateId;
  /** Backward-compatible alias for `id`. */
  issue?: BookplateId;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Server-renderable GP66 Art Nouveau monoline bookplate SVG (768x1024, 3:4).
 * Automatically inverts across DAY (#161616) and NIGHT (#F5F2EB) via CSS
 * variables with zero external asset requests and zero raster artifacts.
 */
export function ArtNouveauBookplateSvg({
  id,
  issue,
  className,
  style,
}: ArtNouveauBookplateSvgProps) {
  const plateId: BookplateId = id ?? issue ?? 'essay';
  const pathD = getBookplatePath(plateId);
  return (
    <BookplateSvg
      id={plateId}
      pathD={pathD}
      className={className}
      style={style}
    />
  );
}

export interface SeriesMarginBackdropProps {
  series: string;
}

/**
 * Desktop-only (>= 1280px, hidden on < 1280px) Art Nouveau outer-margin
 * backdrop for serialized monograph reading pages.
 * Renders the issue's monoline bookplate softly in left & mirrored-right
 * margins (19% DAY / 16% NIGHT) with a smooth edge-to-prose alpha mask so
 * the centered 68ch reading column remains 100% crisp and untouched.
 */
export function SeriesMarginBackdrop({ series }: SeriesMarginBackdropProps) {
  const issue = resolveArtNouveauBookplate(series);
  if (!issue) return null;

  const pathId = `mds-series-bookplate-${issue}`;
  const pathD = getBookplatePath(issue);

  return (
    <div
      data-series-backdrop={issue}
      data-bookplate-id={issue}
      aria-hidden="true"
      className="mds-series-backdrop"
    >
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="mds-series-backdrop__defs"
      >
        <defs>
          <path id={pathId} transform={BOOKPLATE_TRANSFORM} d={pathD} />
        </defs>
      </svg>

      <div className="mds-series-backdrop__wing mds-series-backdrop__wing--left">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 768 1024"
          preserveAspectRatio="xMinYMid meet"
          fill="none"
          aria-hidden="true"
          className="mds-series-backdrop__svg"
        >
          <use href={`#${pathId}`} fill="currentColor" />
        </svg>
      </div>

      <div className="mds-series-backdrop__wing mds-series-backdrop__wing--right">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 768 1024"
          preserveAspectRatio="xMinYMid meet"
          fill="none"
          aria-hidden="true"
          className="mds-series-backdrop__svg"
        >
          <use href={`#${pathId}`} fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}
