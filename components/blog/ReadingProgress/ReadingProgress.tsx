'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

type ReadingProgressProps = {
  className?: string;
};

export function ReadingProgress({ className }: ReadingProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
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

    updateProgress();

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return (
    <div
      className={cn(
        'fixed top-0 left-0 right-0 h-px z-50 pointer-events-none',
        className
      )}
      role="progressbar"
      aria-label="Reading progress"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full w-full origin-left will-change-transform"
        style={{
          transform: `scaleX(${progress / 100})`,
          backgroundColor: 'var(--mds-color-brand-primary)',
        }}
      />
    </div>
  );
}
