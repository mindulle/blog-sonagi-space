import React from 'react';
import { MindulleSymbol } from '@/components/ui';

export interface GazetteMastheadProps {
  vol?: string;
  issue?: string;
  dateStr?: string;
  className?: string;
}

export function GazetteMasthead({
  vol = 'ED. 06',
  issue = 'SPECIAL ISSUES',
  dateStr,
  className = '',
}: GazetteMastheadProps) {
  const currentDate =
    dateStr ||
    new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <header className={`w-full py-6 select-none ${className}`}>
      {/* 1. Top Double Hairline Rule (2px thick + 1px thin) */}
      <div
        className="w-full flex flex-col"
        style={{ gap: '3px' }}
        aria-hidden="true"
      >
        <div
          className="w-full"
          style={{
            height: '2px',
            backgroundColor: 'var(--mds-color-text-primary)',
          }}
        />
        <div
          className="w-full"
          style={{
            height: '1px',
            backgroundColor: 'var(--mds-color-border-default)',
          }}
        />
      </div>

      {/* 2. Top Editorial Meta Line */}
      <div
        className="py-2.5 flex items-center justify-between gap-x-3 text-xs tracking-wider sm:tracking-widest uppercase font-mono sm:grid sm:grid-cols-3 sm:items-center sm:gap-3"
        style={{ color: 'var(--mds-color-text-secondary)' }}
      >
        <span className="font-semibold tabular-nums whitespace-nowrap sm:justify-self-start">
          {vol} • {issue}
        </span>
        <span
          className="hidden sm:inline text-center font-bold tracking-widest whitespace-nowrap sm:justify-self-center"
          style={{
            fontFamily: 'var(--font-cinematic, serif)',
            color: 'var(--mds-color-text-primary)',
            letterSpacing: '0.24em',
          }}
        >
          MINDULLE JOURNAL
        </span>
        <span className="tabular-nums whitespace-nowrap sm:justify-self-end">
          {currentDate}
        </span>
      </div>

      {/* 3. Sub-divider below meta */}
      <div
        className="w-full"
        style={{
          height: '1px',
          backgroundColor: 'var(--mds-color-border-default)',
        }}
        aria-hidden="true"
      />

      {/* 4. Centerpiece: MINDULLE JOURNAL */}
      <div className="py-6 sm:py-8 text-center flex flex-col items-center justify-center gap-2">
        <div className="flex items-center justify-center gap-3">
          <MindulleSymbol size={28} data-motif="masthead" aria-hidden="true" />

          <h1
            className="text-xl sm:text-3xl md:text-4xl font-bold uppercase"
            style={{
              fontFamily: 'var(--font-cinematic, serif)',
              color: 'var(--mds-color-text-primary)',
              letterSpacing: '0.2em',
            }}
          >
            MINDULLE JOURNAL
          </h1>
        </div>

        <p
          className="text-xs sm:text-sm font-semibold font-serif"
          style={{
            color: 'var(--mds-color-text-secondary)',
            letterSpacing: '0.35em',
          }}
        >
          민 들 레 발 행 지
        </p>

        <p
          className="text-xs sm:text-sm italic tracking-normal mt-1 text-balance break-keep"
          style={{
            fontFamily: 'var(--font-cinematic, serif)',
            color: 'var(--mds-color-text-secondary)',
            maxWidth: '540px',
            textWrap: 'balance',
            wordBreak: 'keep-all',
            fontFeatureSettings: '"lnum" 1',
            fontVariantNumeric: 'lining-nums',
          }}
        >
          &ldquo;규칙으로 조판하고,{' '}
          <span className="whitespace-nowrap">특집호(Special Issues)로</span>{' '}
          묶어 발행하는 에디토리얼 저널&rdquo;
        </p>
      </div>

      {/* 5. Bottom Double Hairline Rule (1px thin + 2px thick) */}
      <div
        className="w-full flex flex-col"
        style={{ gap: '3px' }}
        aria-hidden="true"
      >
        <div
          className="w-full"
          style={{
            height: '1px',
            backgroundColor: 'var(--mds-color-border-default)',
          }}
        />
        <div
          className="w-full"
          style={{
            height: '2px',
            backgroundColor: 'var(--mds-color-text-primary)',
          }}
        />
      </div>
    </header>
  );
}
