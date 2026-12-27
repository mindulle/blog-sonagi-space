import React from 'react';
import { ISSUE_01_BOOKPLATE_PATH } from './issue01Path';
import { ISSUE_02_BOOKPLATE_PATH } from './issue02Path';
import {
  MonolinePlateSvg,
  resolvePlateVariant,
} from '@/components/editorial/MonolinePlateSvg';

export type BookplateIssueKey = 'issue01' | 'issue02';

const BOOKPLATE_PATHS: Record<BookplateIssueKey, string> = {
  issue01: ISSUE_01_BOOKPLATE_PATH,
  issue02: ISSUE_02_BOOKPLATE_PATH,
};

const BOOKPLATE_TRANSFORM = 'translate(0,1024) scale(0.05,-0.05)';

/**
 * Resolves curated flagship monograph titles to their GP66 Art Nouveau
 * monoline bookplate SVG. Any future ISSUE 03+ returns null so callers
 * fall back seamlessly to the deterministic Swiss geometric plate.
 */
export function resolveArtNouveauBookplate(
  seriesTitle?: string | null
): BookplateIssueKey | null {
  if (!seriesTitle) return null;
  const normalized = seriesTitle.trim();
  if (normalized === '민들레 시각 언어와 설치작품') return 'issue01';
  if (normalized === '소나기 디자인 시스템 만들기') return 'issue02';
  return null;
}

export interface ArtNouveauBookplateSvgProps {
  issue: BookplateIssueKey;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Pure currentColor Art Nouveau monoline bookplate SVG (768x1024, 3:4).
 * Automatically inverts across DAY (#161616) and NIGHT (#F5F2EB) via CSS
 * variables with zero external asset requests and zero raster artifacts.
 */
export function ArtNouveauBookplateSvg({
  issue,
  className,
  style,
}: ArtNouveauBookplateSvgProps) {
  const pathD = BOOKPLATE_PATHS[issue];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 768 1024"
      fill="none"
      aria-hidden="true"
      data-artnouveau-bookplate={issue}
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

export interface SeriesBookplateFrameProps {
  series: string;
  className?: string;
}

/**
 * Editorial cover plate for /series and /series/[id].
 * Displays the authentic 3:4 GP66 Art Nouveau bookplate for ISSUE 01 & 02,
 * and falls back automatically to deterministic MonolinePlateSvg for any
 * future ISSUE 03+ series.
 */
export function SeriesBookplateFrame({
  series,
  className,
}: SeriesBookplateFrameProps) {
  const issue = resolveArtNouveauBookplate(series);

  if (issue) {
    return (
      <div
        data-bookplate-frame={issue}
        className={`mds-bookplate-frame ${className ?? ''}`.trim()}
        style={{ color: 'var(--mds-color-text-primary)' }}
      >
        <ArtNouveauBookplateSvg
          issue={issue}
          className="w-full h-full block"
        />
      </div>
    );
  }

  const fallbackVariant = resolvePlateVariant(series);
  return (
    <div data-bookplate-fallback="monoline" className={className}>
      <MonolinePlateSvg variant={fallbackVariant} seedKey={series} />
    </div>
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
  const pathD = BOOKPLATE_PATHS[issue];

  return (
    <div
      data-series-backdrop={issue}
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
