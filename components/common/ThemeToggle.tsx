'use client';
import { Button } from '@mindulle/ui';

import { useSyncExternalStore } from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from 'next-themes';

const LABELS: Record<string, string> = {
  light: '라이트',
  dark: '다크',
  system: '시스템',
};

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted) {
    return <div className="w-11 h-11" aria-hidden="true" />;
  }

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('system');
    else setTheme('light');
  };

  const current = theme && LABELS[theme] ? LABELS[theme] : LABELS.system;

  const getIcon = () => {
    if (theme === 'light') return <Sun className="w-5 h-5" />;
    if (theme === 'dark') return <Moon className="w-5 h-5" />;
    return <Monitor className="w-5 h-5" />;
  };

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={cycleTheme}
      aria-label={`테마 전환 (현재: ${current})`}
      title={`테마: ${current}`}
      className={`min-w-11 min-h-11 w-11 h-11 !p-0 flex items-center justify-center bg-transparent border-transparent text-text-secondary hover:text-text-primary mds-nudge hover:-translate-y-0.5 ${className}`}
    >
      {getIcon()}
    </Button>
  );
}
