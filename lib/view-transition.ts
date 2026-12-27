export const VT_DIR_STORAGE_KEY = 'mds:blog-vt-dir';

export type ViewTransitionDirection = 'next' | 'prev';

const ALLOWED_DIRECTIONS = new Set<string>(['next', 'prev']);

/**
 * Strictly allowlists cross-document view-transition directions.
 */
export function isValidViewTransitionDirection(
  value: string | null | undefined
): value is ViewTransitionDirection {
  return typeof value === 'string' && ALLOWED_DIRECTIONS.has(value);
}

/**
 * Mark outgoing document and sessionStorage with an allowlisted direction
 * (`next` = right->left wipe, `prev` = left->right wipe) for native MPA
 * `@view-transition` navigation.
 */
export function setViewTransitionDirection(
  dir: string | null | undefined
): boolean {
  if (!isValidViewTransitionDirection(dir)) {
    return false;
  }
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.vtDir = dir;
  }
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(VT_DIR_STORAGE_KEY, dir);
    } catch {
      // storage may be unavailable in restricted contexts
    }
  }
  return true;
}

export function clearViewTransitionDirection(): void {
  if (typeof document !== 'undefined') {
    delete document.documentElement.dataset.vtDir;
  }
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(VT_DIR_STORAGE_KEY);
    } catch {
      // ignore storage restrictions
    }
  }
}

/**
 * 100% static inline pre-paint script injected into <head>.
 * Reads `sessionStorage`, strictly allowlists `'next' | 'prev'` (zero XSS),
 * applies `<html data-vt-dir="...">` prior to `pagereveal`, and cleans up
 * once the view transition settles.
 */
export const VIEW_TRANSITION_INIT_SCRIPT = `(function(){try{var k='${VT_DIR_STORAGE_KEY}';var d=sessionStorage.getItem(k);if(d==='next'||d==='prev'){var r=document.documentElement;r.dataset.vtDir=d;var done=false;var c=function(){if(done)return;done=true;if(r.dataset.vtDir===d)delete r.dataset.vtDir;try{if(sessionStorage.getItem(k)===d)sessionStorage.removeItem(k);}catch(e){}};window.addEventListener('pagereveal',function(e){if(e&&e.viewTransition&&e.viewTransition.finished){e.viewTransition.finished.finally(c);}else{c();}},{once:true});setTimeout(c,700);}}catch(e){}})();`;
