import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent, act } from '@testing-library/react';
import {
  THEME_STORAGE_KEY,
  THEME_INIT_SCRIPT,
  COLOR_SCHEME_QUERY,
  readStoredTheme,
  subscribeTheme,
  applyTheme,
} from './theme';
import { ThemeToggle } from '@/components/common/ThemeToggle';

type MediaChangeListener = (event: MediaQueryListEvent) => void;

function createMatchMediaController(initialDark: boolean) {
  let matches = initialDark;
  const listeners = new Set<MediaChangeListener>();

  const mql = {
    get matches() {
      return matches;
    },
    media: COLOR_SCHEME_QUERY,
    onchange: null,
    addEventListener: vi.fn((type: string, listener: MediaChangeListener) => {
      if (type === 'change') listeners.add(listener);
    }),
    removeEventListener: vi.fn(
      (type: string, listener: MediaChangeListener) => {
        if (type === 'change') listeners.delete(listener);
      }
    ),
    addListener: vi.fn((listener: MediaChangeListener) => {
      listeners.add(listener);
    }),
    removeListener: vi.fn((listener: MediaChangeListener) => {
      listeners.delete(listener);
    }),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList;

  const matchMediaMock = vi.fn((query: string) => {
    if (query === COLOR_SCHEME_QUERY) return mql;
    return {
      ...mql,
      matches: false,
      media: query,
    } as MediaQueryList;
  });

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: matchMediaMock,
  });

  return {
    setDark(nextDark: boolean) {
      matches = nextDark;
      const evt = {
        matches: nextDark,
        media: COLOR_SCHEME_QUERY,
      } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(evt);
      }
    },
    listenerCount() {
      return listeners.size;
    },
  };
}

describe('Auto Dark Mode (OS prefers-color-scheme live sync + manual override)', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark', 'light');
    delete document.documentElement.dataset.theme;
    document.documentElement.style.colorScheme = '';
  });

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
  });

  it('follows prefers-color-scheme: dark -> night and light -> day when storage is unset', () => {
    const ctrl = createMatchMediaController(true);
    expect(readStoredTheme()).toBe('night');

    // Pre-paint THEME_INIT_SCRIPT applies dark BEFORE first paint when unset
    window.eval(THEME_INIT_SCRIPT);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');

    // Switching OS to light with unset storage resolves to day
    ctrl.setDark(false);
    expect(readStoredTheme()).toBe('day');

    window.eval(THEME_INIT_SCRIPT);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('updates theme live on OS prefers-color-scheme change events when storage is unset', () => {
    const ctrl = createMatchMediaController(false);
    const onNotify = vi.fn();
    const unsubscribe = subscribeTheme(onNotify);

    const { getByRole } = render(<ThemeToggle />);
    const toggle = getByRole('switch');

    expect(toggle.getAttribute('data-active-theme')).toBe('day');
    expect(document.documentElement.dataset.theme).toBe('light');

    act(() => {
      ctrl.setDark(true);
    });

    expect(onNotify).toHaveBeenCalled();
    expect(toggle.getAttribute('data-active-theme')).toBe('night');
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.theme).toBe('dark');

    act(() => {
      ctrl.setDark(false);
    });

    expect(toggle.getAttribute('data-active-theme')).toBe('day');
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.dataset.theme).toBe('light');

    unsubscribe();
  });

  it('persists explicit manual toggle and overrides OS preference', () => {
    const ctrl = createMatchMediaController(true);
    const { getByRole } = render(<ThemeToggle />);
    const toggle = getByRole('switch');

    // Starts in night matching OS dark mode
    expect(toggle.getAttribute('data-active-theme')).toBe('night');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();

    // User clicks ThemeToggle to switch to DAY -> persists explicit 'light'
    fireEvent.click(toggle);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(toggle.getAttribute('data-active-theme')).toBe('day');
    expect(document.documentElement.dataset.theme).toBe('light');

    // Pre-paint script honors explicit 'light' even while OS is dark
    window.eval(THEME_INIT_SCRIPT);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    // Subsequent OS change events do NOT override manual user selection
    act(() => {
      ctrl.setDark(false);
      ctrl.setDark(true);
    });
    expect(readStoredTheme()).toBe('day');
    expect(toggle.getAttribute('data-active-theme')).toBe('day');
    expect(document.documentElement.dataset.theme).toBe('light');

    // Explicit applyTheme('night', { persist: true }) overrides back to dark
    act(() => {
      applyTheme('night', { persist: true });
    });
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(readStoredTheme()).toBe('night');
  });
});
