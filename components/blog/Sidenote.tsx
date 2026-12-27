'use client';

import React, { useId, useState } from 'react';

export interface SidenoteProps {
  id?: string | number;
  number?: string | number;
  label?: string;
  children: React.ReactNode;
}

/**
 * Editorial 1px Margin Sidenote.
 * - Desktop (>= 1280px): floats cleanly into the right margin with 1px hairline rules.
 * - Mobile / Tablet (< 1280px): toggles an accessible inline collapsible note with 0 horizontal overflow.
 */
export function Sidenote({ id, number, label, children }: SidenoteProps) {
  const [open, setOpen] = useState(false);
  const reactId = useId();
  const displayNo = String(number ?? id ?? '※');
  const noteId = `sidenote-${displayNo}-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <span className="mds-sidenote-anchor" data-sidenote={displayNo}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={noteId}
        aria-label={`여백 주석 ${displayNo}${label ? `: ${label}` : ''} ${open ? '닫기' : '열기'}`}
        className="mds-sidenote-trigger mds-focus-ring"
      >
        {displayNo}
      </button>

      {/* Wide Desktop Margin Sidenote (>= 1280px via CSS) */}
      <span
        role="note"
        className="mds-sidenote-margin"
        aria-label={`여백 주석 ${displayNo}`}
      >
        <span
          className="block font-mono text-xs font-bold uppercase mb-1"
          style={{
            color: 'var(--mds-color-brand-primary)',
            letterSpacing: '0.12em',
          }}
        >
          NOTE {displayNo}
          {label ? ` · ${label}` : ''}
        </span>
        <span className="block keep-all">{children}</span>
      </span>

      {/* Smaller Viewport Inline Collapsible Sidenote (< 1280px via CSS) */}
      {open && (
        <span
          id={noteId}
          role="note"
          className="mds-sidenote-inline keep-all"
        >
          <span
            className="block font-mono text-xs font-bold uppercase mb-1"
            style={{
              color: 'var(--mds-color-brand-primary)',
              letterSpacing: '0.12em',
            }}
          >
            NOTE {displayNo}
            {label ? ` · ${label}` : ''}
          </span>
          <span className="block">{children}</span>
        </span>
      )}
    </span>
  );
}
