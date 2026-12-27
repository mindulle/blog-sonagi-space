'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

type ReadingProgressProps = {
  className?: string;
};

/**
 * Scroll-Scrubbed 2px Amber Reading Ribbon.
 * Driven 1:1 by article scroll via GPU scaleX transform (CLS 0).
 * Uses #9E5A03 in DAY and #EAB308 in NIGHT via --mds-color-brand-primary.
 */
export function ReadingProgress({ className }: ReadingProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId: number | null = null;

    const computeProgress = () => {
      rafId = null;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const scrollPercent = (scrollTop / docHeight) * 100;
      setProgress(Math.min(Math.max(scrollPercent, 0), 100));
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(computeProgress);
    };

    computeProgress();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      data-reading-ribbon=""
      className={cn(
        'fixed top-0 left-0 right-0 z-50 pointer-events-none',
        className
      )}
      style={{ height: '2px' }}
      role="progressbar"
      aria-label="기사 읽기 진도"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        data-reading-ribbon-fill=""
        className="h-full w-full origin-left will-change-transform"
        style={{
          transform: `scaleX(${progress / 100})`,
          backgroundColor: 'var(--mds-color-brand-primary)',
        }}
      />
    </div>
  );
}
