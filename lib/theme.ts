export const THEME_STORAGE_KEY = 'theme';
export const THEME_CHANGE_EVENT = 'mds:theme-change';

export type MdsTheme = 'day' | 'night';

export function readStoredTheme(): MdsTheme {
  if (typeof window === 'undefined') return 'day';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'night') return 'night';
    if (stored === 'light' || stored === 'day') return 'day';
  } catch {
    // storage may be unavailable (private mode / restricted contexts)
  }
  const root = document.documentElement;
  if (root.classList.contains('dark') || root.dataset.theme === 'dark') {
    return 'night';
  }
  return 'day';
}

/**
 * Apply DAY/NIGHT state to documentElement.
 * Syncs both `.dark` class and `data-theme` attribute so CSS tokens and
 * third-party helpers stay in lockstep with zero FOUC.
 */
export function applyTheme(
  theme: MdsTheme,
  options: { persist?: boolean } = {}
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isNight = theme === 'night';
  root.classList.toggle('dark', isNight);
  root.classList.toggle('light', !isNight);
  root.dataset.theme = isNight ? 'dark' : 'light';
  root.style.colorScheme = isNight ? 'dark' : 'light';
  if (options.persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isNight ? 'dark' : 'light');
    } catch {
      // ignore storage restrictions
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: theme }));
  }
}

/**
 * 100% static inline pre-paint script injected into <head>.
 * Applies stored DAY/NIGHT theme before first paint (zero FOUC, zero hydration mismatch).
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');var n=t==='dark'||t==='night';var r=document.documentElement;r.classList.toggle('dark',n);r.classList.toggle('light',!n);r.dataset.theme=n?'dark':'light';r.style.colorScheme=n?'dark':'light';}catch(e){}})();`;
