'use client';
import { Button } from '@mindulle/ui';

import { useSyncExternalStore } from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from 'next-themes';
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <Button
        variant="primary"
        size="sm"
        aria-label="Toggle theme"
        className="min-w-[44px] min-h-[44px] w-11 h-11"
      >
        <div className="w-5 h-5" />
      </Button>
    );
  }

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('system');
    else setTheme('light');
  };

  const getIcon = () => {
    if (theme === 'light') return <Sun className="w-5 h-5" />;
    if (theme === 'dark') return <Moon className="w-5 h-5" />;
    return <Monitor className="w-5 h-5" />;
  };

  return (
    <Button
      variant="primary"
      size="sm"
      onClick={cycleTheme}
      aria-label="Toggle theme"
      title={`Current theme: ${theme || 'system'}`}
      className="min-w-[44px] min-h-[44px] w-11 h-11 transition-transform hover:scale-110"
    >
      {getIcon()}
    </Button>
  );
}
