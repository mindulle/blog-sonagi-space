export const THEME_STORAGE_KEY = 'theme';
export const THEME_CHANGE_EVENT = 'mds:theme-change';
export const COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';

export type MdsTheme = 'day' | 'night';

/**
 * Returns true when the user has explicitly persisted a light/dark override
 * in localStorage (as opposed to following OS prefers-color-scheme).
 */
export function hasExplicitStoredTheme(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return (
      stored === 'dark' ||
      stored === 'night' ||
      stored === 'light' ||
      stored === 'day'
    );
  } catch {
    return false;
  }
}

export function readStoredTheme(): MdsTheme {
  if (typeof window === 'undefined') return 'day';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'night') return 'night';
    if (stored === 'light' || stored === 'day') return 'day';
  } catch {
    // storage may be unavailable (private mode / restricted contexts)
  }
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia(COLOR_SCHEME_QUERY).matches ? 'night' : 'day';
  }
  const root = document.documentElement;
  if (root.classList.contains('dark') || root.dataset.theme === 'dark') {
    return 'night';
  }
  return 'day';
}

/**
 * Subscribe to theme changes from manual toggles, cross-tab storage updates,
 * and live OS prefers-color-scheme transitions (when no explicit manual
 * override is stored).
 */
export function subscribeTheme(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  window.addEventListener('storage', callback);

  const mediaQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia(COLOR_SCHEME_QUERY)
      : null;

  const onMediaChange = () => {
    if (!hasExplicitStoredTheme()) {
      callback();
    }
  };

  if (mediaQuery) {
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onMediaChange);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(onMediaChange);
    }
  }

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    window.removeEventListener('storage', callback);
    if (mediaQuery) {
      if (typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', onMediaChange);
      } else if (typeof mediaQuery.removeListener === 'function') {
        mediaQuery.removeListener(onMediaChange);
      }
    }
  };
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
 * Honors explicit localStorage override ("dark"/"night" or "light"/"day"),
 * and otherwise follows OS prefers-color-scheme: dark before first paint
 * (zero FOUC, zero hydration mismatch).
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');var n;if(t==='dark'||t==='night'){n=true;}else if(t==='light'||t==='day'){n=false;}else{n=!!(window.matchMedia&&window.matchMedia('${COLOR_SCHEME_QUERY}').matches);}var r=document.documentElement;r.classList.toggle('dark',n);r.classList.toggle('light',!n);r.dataset.theme=n?'dark':'light';r.style.colorScheme=n?'dark':'light';}catch(e){}})();`;
