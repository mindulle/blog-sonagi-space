'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

/**
 * 지면 판본 토글. 버튼 상자가 아니라 모노 텍스트 한 줄이다.
 * 디자인 시스템의 NightEditionToggle 패턴을 따른다.
 * 상태는 라이트/다크 2단 — '시스템'은 판본 개념이 아니라 두지 않는다.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const isNight = resolvedTheme === 'dark';
  const toggle = () => setTheme(isNight ? 'light' : 'dark');

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={mounted ? isNight : undefined}
      aria-label={isNight ? '주간판으로 전환' : '야간판으로 전환'}
      className={`inline-flex items-center justify-center min-h-11 min-w-11 font-mono text-xs uppercase tracking-widest bg-transparent border-0 p-0 cursor-pointer transition-colors text-text-secondary hover:text-text-primary ${className}`}
    >
      <span className="hidden md:inline">
        {mounted && isNight ? '주간판' : '야간판'} ·{' '}
        {mounted && isNight ? 'Day' : 'Night'}
      </span>
      <span className="md:hidden" aria-hidden="true">
        {mounted && isNight ? <Sun size={18} /> : <Moon size={18} />}
      </span>
    </button>
  );
}
