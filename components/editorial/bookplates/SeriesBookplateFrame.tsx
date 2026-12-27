import React from 'react';
import { ISSUE_01_BOOKPLATE_PATH } from './issue01Path';
import { ISSUE_02_BOOKPLATE_PATH } from './issue02Path';
import { BookplateSvg } from './BookplateSvg';
import {
  resolveArtNouveauBookplate,
  type BookplateIssueKey,
} from './resolver';
import {
  MonolinePlateSvg,
  resolvePlateVariant,
} from '@/components/editorial/MonolinePlateSvg';

const SERIES_BOOKPLATE_PATHS: Record<BookplateIssueKey, string> = {
  issue01: ISSUE_01_BOOKPLATE_PATH,
  issue02: ISSUE_02_BOOKPLATE_PATH,
};

export interface SeriesBookplateFrameProps {
  series: string;
  className?: string;
}

/**
 * Editorial cover plate for /series and /series/[id].
 * Imports ONLY ISSUE 01 & 02 paths so client SeriesShelf stays lean without
 * bundling standalone topic plates. Falls back to MonolinePlateSvg for ISSUE 03+.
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
        <BookplateSvg
          id={issue}
          pathD={SERIES_BOOKPLATE_PATHS[issue]}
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
