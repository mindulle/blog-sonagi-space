import React from 'react';
import { HairlineRule } from './HairlineRule';

export interface EditorialPageHeaderProps {
  kicker: string;
  metaRight?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EditorialPageHeader({
  kicker,
  metaRight,
  title,
  description,
  action,
  className = '',
}: EditorialPageHeaderProps) {
  return (
    <header className={className}>
      <div
        className="flex flex-wrap items-center justify-between gap-2 py-2.5 mb-8 border-y font-mono text-xs tracking-widest uppercase"
        style={{
          borderColor: 'var(--mds-color-border-subtle)',
          color: 'var(--mds-color-text-secondary)',
        }}
      >
        <span>{kicker}</span>
        {metaRight ? (
          <span
            className="tabular-nums"
            style={{ color: 'var(--mds-color-brand-primary-hover)' }}
          >
            {metaRight}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1
            className="mb-3 text-3xl sm:text-4xl md:text-5xl leading-tight font-serif font-bold tracking-tight keep-all"
            style={{ color: 'var(--mds-color-text-primary)' }}
          >
            {title}
          </h1>
          {description ? (
            <p
              className="max-w-2xl text-sm sm:text-base leading-relaxed font-sans keep-all"
              style={{ color: 'var(--mds-color-text-secondary)' }}
            >
              {description}
            </p>
          ) : null}
        </div>

        {action ? <div className="shrink-0">{action}</div> : null}
      </div>

      <HairlineRule thick className="mt-8 mb-0" />
    </header>
  );
}
