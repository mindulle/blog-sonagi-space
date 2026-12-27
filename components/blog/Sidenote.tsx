'use client';

import React, { useId, useState } from 'react';

export interface SidenoteProps {
  id?: string | number;
  number?: string | number;
  label?: string;
  children: React.ReactNode;
}

/**
 * Unified Click-to-Toggle Editorial Sidenote (all viewports).
 * Renders an accessible [1] trigger (>=44x44px hit box via ::after) that toggles
 * a clean inline 1px-bordered note with a 2px amber left rule — zero collision
 * with the desktop Right Sticky Rail.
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
        aria-label={`주석 ${displayNo}${label ? `: ${label}` : ''} ${open ? '닫기' : '열기'}`}
        className="mds-sidenote-trigger mds-focus-ring"
      >
        {displayNo}
      </button>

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
