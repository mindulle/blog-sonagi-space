'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

interface BaselineGridContextValue {
  enabled: boolean;
  toggle: () => void;
  setEnabled: (next: boolean) => void;
}

const BaselineGridContext = createContext<BaselineGridContextValue>({
  enabled: false,
  toggle: () => {},
  setEnabled: () => {},
});

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

/**
 * Returns true if the keyboard event originated from or while focused inside
 * an editable field (input, textarea, select, or contentEditable).
 */
export function isEditableTarget(target: EventTarget | null): boolean {
  const checkNode = (node: unknown): boolean => {
    if (!node || typeof node !== 'object') return false;
    const el = node as HTMLElement;
    if (el.tagName && EDITABLE_TAGS.has(el.tagName.toUpperCase())) {
      return true;
    }
    if (el.isContentEditable) return true;
    if (typeof el.getAttribute === 'function') {
      const ce = el.getAttribute('contenteditable');
      if (ce === '' || ce === 'true' || ce === 'plaintext-only') return true;
    }
    if (typeof el.closest === 'function') {
      if (el.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) {
        return true;
      }
    }
    return false;
  };

  if (checkNode(target)) return true;
  if (typeof document !== 'undefined' && checkNode(document.activeElement)) {
    return true;
  }
  return false;
}

export function BaselineGridProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [enabled, setEnabled] = useState(false);

  const toggle = useCallback(() => {
    setEnabled((prev) => !prev);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== 'g' && event.key !== 'G') return;
      if (isEditableTarget(event.target)) return;

      event.preventDefault();
      setEnabled((prev) => !prev);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.baselineGrid = enabled ? 'on' : 'off';
    }
  }, [enabled]);

  return (
    <BaselineGridContext.Provider value={{ enabled, toggle, setEnabled }}>
      {children}
      <div
        aria-hidden="true"
        data-baseline-grid-overlay=""
        data-state={enabled ? 'on' : 'off'}
        className="mds-baseline-xray"
      >
        <div className="mds-baseline-xray__lines" />
        <div className="mds-baseline-xray__measure">
          <span className="mds-baseline-xray__badge">
            6PX BASELINE · 68CH MEASURE
          </span>
        </div>
      </div>
    </BaselineGridContext.Provider>
  );
}

export function useBaselineGrid() {
  return useContext(BaselineGridContext);
}

export function BaselineGridToggle({ className = '' }: { className?: string }) {
  const { enabled, toggle } = useBaselineGrid();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={
        enabled
          ? '6px 기준선 그리드 끄기 (단축키 G)'
          : '6px 기준선 그리드 켜기 (단축키 G)'
      }
      title="6px 기준선 · 68ch 교정지 투시 토글 (단축키 G)"
      data-baseline-grid-toggle=""
      data-active={enabled ? 'true' : 'false'}
      className={`mds-grid-toggle mds-focus-ring ${className}`}
    >
      <span className="mds-grid-toggle__key" aria-hidden="true">
        G
      </span>
      <span className="sr-only">6px Baseline Grid X-Ray</span>
    </button>
  );
}
