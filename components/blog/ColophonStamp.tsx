'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  isSlugRead,
  markSlugRead,
  READ_PROGRESS_EVENT,
} from '@/lib/reading-progress';

export interface ColophonStampProps {
  slug: string;
  series?: string;
  seriesOrder?: number;
  total?: number;
  readingMinutes?: number;
}

function subscribeReadProgress(callback: () => void) {
  window.addEventListener(READ_PROGRESS_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(READ_PROGRESS_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * End-of-Article Colophon Stamp (READ).
 * When scrolling to bottom colophon (~95% via IntersectionObserver), draws a
 * circular Mindulle THE SINGLE SEED · READ seal ONCE per session via SVG
 * stroke-dashoffset Trim Path (320ms), persists slug completion to localStorage
 * so /series progress updates, and renders immediately under prefers-reduced-motion.
 */
export function ColophonStamp({
  slug,
  series,
  seriesOrder,
  total,
  readingMinutes,
}: ColophonStampProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stampedOnceRef = useRef(false);
  const [stampedInSession, setStampedInSession] = useState(false);

  const persistedRead = useSyncExternalStore(
    subscribeReadProgress,
    () => isSlugRead(slug),
    () => false
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const stamped = persistedRead || stampedInSession || reducedMotion;

  useEffect(() => {
    if (persistedRead) {
      stampedOnceRef.current = true;
      return;
    }

    const triggerStamp = () => {
      if (stampedOnceRef.current) return;
      stampedOnceRef.current = true;
      setStampedInSession(true);
      markSlugRead(slug);
    };

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const id = window.requestAnimationFrame(triggerStamp);
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            triggerStamp();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);

    const onScrollFallback = () => {
      if (stampedOnceRef.current) return;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0 || window.scrollY / docHeight >= 0.92) {
        triggerStamp();
        observer.disconnect();
      }
    };

    window.addEventListener('scroll', onScrollFallback, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollFallback);
    };
  }, [slug, persistedRead]);

  return (
    <aside
      ref={containerRef}
      aria-label="완독 콜로폰 인장"
      data-colophon-stamp=""
      data-slug={slug}
      data-stamped={stamped ? 'true' : 'false'}
      className="mds-colophon-stamp my-12 py-6 px-5 border-t-2 border-b flex flex-col sm:flex-row items-center justify-between gap-6"
      style={{
        borderTopColor: 'var(--mds-color-text-primary)',
        borderBottomColor: 'var(--mds-color-border-default)',
        backgroundColor: 'var(--mds-color-bg-surface)',
      }}
    >
      <div className="flex items-center gap-4">
        {/* Circular Mindulle THE SINGLE SEED · READ Seal (SVG Trim Path) */}
        <svg
          width="84"
          height="84"
          viewBox="0 0 112 112"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="민들레 발행지 완독 검인 (THE SINGLE SEED READ SEAL)"
          className="shrink-0"
        >
          {/* Outer Trim Path Ring (circumference ~289px for r=46) */}
          <circle
            cx="56"
            cy="56"
            r="46"
            stroke="var(--mds-color-brand-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
            transform="rotate(-90 56 56)"
            className="mds-colophon-ring"
          />

          {/* Inner Hairline Ring + Single Seed Mark + READ Label */}
          <g className="mds-colophon-inner">
            <circle
              cx="56"
              cy="56"
              r="39"
              stroke="var(--mds-color-border-default)"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
            {/* THE SINGLE SEED: Open Arc + Echo Arc + Stem + Amber Seed Dot */}
            <path
              d="M 41 44 A 16 16 0 0 1 71 44"
              stroke="var(--mds-color-text-primary)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M 48 51 A 9 9 0 0 1 64 51"
              stroke="var(--mds-color-text-secondary)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <line
              x1="56"
              y1="38"
              x2="56"
              y2="63"
              stroke="var(--mds-color-text-primary)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              cx="56"
              cy="68.5"
              r="3"
              fill="var(--mds-color-brand-primary)"
            />
            {/* READ Stamp Typography */}
            <text
              x="56"
              y="84"
              textAnchor="middle"
              fill="var(--mds-color-brand-primary)"
              fontSize="9"
              fontWeight="700"
              letterSpacing="2.4"
              fontFamily="var(--mds-font-mono, monospace)"
            >
              READ
            </text>
          </g>
        </svg>

        <div className="space-y-1 text-left">
          <div
            className="font-mono text-xs font-bold uppercase tracking-widest"
            style={{ color: 'var(--mds-color-brand-primary)' }}
          >
            COLOPHON · {stamped ? 'READ SEALED' : 'END OF DISPATCH'}
          </div>
          <p
            className="font-serif text-base font-bold leading-snug keep-all"
            style={{ color: 'var(--mds-color-text-primary)' }}
          >
            {persistedRead && !stampedInSession
              ? '이미 완독 검인이 찍힌 기록입니다.'
              : stamped
                ? '이 편의 완독 검인을 기록했습니다.'
                : '끝까지 읽으면 완독 검인이 날인됩니다.'}
          </p>
          <p
            className="text-xs leading-relaxed keep-all"
            style={{ color: 'var(--mds-color-text-secondary)' }}
          >
            {series && seriesOrder && total
              ? `「${series}」 ${seriesOrder}/${total}편 진도가 특집호 책장(/series)에 자동 반영됩니다.`
              : '민들레 발행지(ED. 06 · MDS) 완독 기록이 브라우저에 저장됩니다.'}
          </p>
        </div>
      </div>

      <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 shrink-0 font-mono text-xs uppercase tabular-nums">
        <span
          className="px-2.5 py-1 border-2 rounded-sm font-bold"
          style={{
            borderColor: 'var(--mds-color-brand-primary)',
            color: 'var(--mds-color-brand-primary)',
          }}
        >
          THE SINGLE SEED · READ
        </span>
        {readingMinutes ? (
          <span style={{ color: 'var(--mds-color-text-muted)' }}>
            {readingMinutes} MIN EDITION
          </span>
        ) : null}
      </div>
    </aside>
  );
}
