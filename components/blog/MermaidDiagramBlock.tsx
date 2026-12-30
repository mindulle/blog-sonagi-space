'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Network } from 'lucide-react';

export interface MermaidDiagramBlockProps {
  source: string;
  title?: string;
  caption?: string;
  className?: string;
}

type MermaidModule = typeof import('mermaid')['default'];

const MERMAID_MAX_SOURCE_BYTES = 32 * 1024;
let mermaidRenderSeq = 0;

function extractMermaidTitle(source: string): string | null {
  // 1. YAML frontmatter inside mermaid source: ---\ntitle: ...\n---
  const fmMatch = source.match(
    /^---\s*\r?\n[\s\S]*?^\s*title\s*:\s*(.+?)\s*$[\s\S]*?\r?\n---/m
  );
  if (fmMatch?.[1]) {
    return fmMatch[1].replace(/^['"]|['"]$/g, '').trim();
  }
  // 2. Mermaid comment directive: %% title: ...
  const commentMatch = source.match(/^%%\s*title\s*:\s*(.+)$/im);
  if (commentMatch?.[1]) {
    return commentMatch[1].trim();
  }
  return null;
}

function readCssToken(
  styles: CSSStyleDeclaration,
  primary: string,
  fallback?: string
): string {
  const value = styles.getPropertyValue(primary).trim();
  if (value) return value;
  if (fallback) {
    return styles.getPropertyValue(fallback).trim();
  }
  return '';
}

function buildMdsMermaidThemeVariables(): {
  fontFamily: string;
  themeVariables: Record<string, string>;
} {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { fontFamily: 'inherit', themeVariables: {} };
  }

  const styles = window.getComputedStyle(document.documentElement);
  const bgBase = readCssToken(styles, '--mds-color-bg-base', '--color-bg-base');
  const bgSurface = readCssToken(
    styles,
    '--mds-color-bg-surface',
    '--color-bg-surface'
  );
  const bgOverlay = readCssToken(
    styles,
    '--mds-color-bg-overlay',
    '--color-bg-overlay'
  );
  const textPrimary = readCssToken(
    styles,
    '--mds-color-text-primary',
    '--color-text-primary'
  );
  const textSecondary = readCssToken(
    styles,
    '--mds-color-text-secondary',
    '--color-text-secondary'
  );
  const borderDefault = readCssToken(
    styles,
    '--mds-color-border-default',
    '--color-border-default'
  );
  const borderStrong = readCssToken(
    styles,
    '--mds-color-border-strong',
    '--color-border-strong'
  );
  const brandPrimary = readCssToken(
    styles,
    '--mds-color-brand-primary',
    '--color-brand-primary'
  );
  const fontSans =
    readCssToken(styles, '--mds-font-sans', '--font-sans') || 'inherit';

  const vars: Record<string, string> = {};
  if (bgBase) vars.background = bgBase;
  if (bgSurface) {
    vars.primaryColor = bgSurface;
    vars.mainBkg = bgSurface;
    vars.nodeBkg = bgSurface;
    vars.actorBkg = bgSurface;
    vars.noteBkgColor = bgSurface;
  }
  if (bgOverlay) {
    vars.secondaryColor = bgOverlay;
    vars.tertiaryColor = bgOverlay;
    vars.clusterBkg = bgOverlay;
    vars.edgeLabelBackground = bgOverlay;
    vars.labelBoxBkgColor = bgOverlay;
  }
  if (textPrimary) {
    vars.primaryTextColor = textPrimary;
    vars.secondaryTextColor = textPrimary;
    vars.tertiaryTextColor = textPrimary;
    vars.textColor = textPrimary;
    vars.actorTextColor = textPrimary;
    vars.noteTextColor = textPrimary;
    vars.signalTextColor = textPrimary;
    vars.titleColor = textPrimary;
  }
  if (textSecondary) {
    vars.lineColor = textSecondary;
    vars.signalColor = textSecondary;
  }
  if (borderDefault) {
    vars.clusterBorder = borderDefault;
    vars.labelBoxBorderColor = borderDefault;
    vars.noteBorderColor = borderDefault;
  }
  if (borderStrong || brandPrimary) {
    vars.primaryBorderColor = brandPrimary || borderStrong;
    vars.secondaryBorderColor = borderStrong || brandPrimary;
    vars.actorBorder = brandPrimary || borderStrong;
    vars.nodeBorder = brandPrimary || borderStrong;
  }
  if (fontSans && fontSans !== 'inherit') {
    vars.fontFamily = fontSans;
  }

  return { fontFamily: fontSans, themeVariables: vars };
}

function getThemeSignature(): string {
  if (typeof document === 'undefined') return 'ssr';
  const root = document.documentElement;
  return `${root.classList.contains('dark') ? 'dark' : 'light'}:${root.getAttribute('data-theme') ?? ''}`;
}

/**
 * Zero-Bloat Dynamic Mermaid Diagram Block.
 *
 * - Loads `mermaid` lazily via dynamic `import('mermaid')` so posts without
 *   diagrams pull 0 KB of Mermaid into the client bundle.
 * - Enforces `securityLevel: 'strict'` to prevent XSS from untrusted diagram text.
 * - Reads live MDS CSS custom properties and re-renders on DAY/NIGHT theme switches.
 * - Falls back cleanly to the raw Mermaid source on syntax or size errors.
 */
export function MermaidDiagramBlock({
  source,
  title,
  caption,
  className = '',
}: MermaidDiagramBlockProps) {
  const trimmedSource = source.trim();
  const extractedTitle = extractMermaidTitle(trimmedSource);
  const displayTitle = title?.trim() || extractedTitle || 'MERMAID';
  const displayCaption = caption?.trim() || '';

  const canvasRef = useRef<HTMLDivElement>(null);
  const sourceId = useId();
  const [renderState, setRenderState] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  );
  const [errorMessage, setErrorMessage] = useState('');
  const [showSource, setShowSource] = useState(false);
  const [themeKey, setThemeKey] = useState<string>(getThemeSignature);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
      return;
    }

    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      const next = getThemeSignature();
      setThemeKey((prev) => (prev === next ? prev : next));
    });

    observer.observe(root, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const container = canvasRef.current;

    if (!container) return;

    if (!trimmedSource) {
      container.innerHTML = '';
      setRenderState('error');
      setErrorMessage('Mermaid 다이어그램 원문이 비어 있습니다.');
      return;
    }

    const byteLength = new TextEncoder().encode(trimmedSource).length;
    if (byteLength > MERMAID_MAX_SOURCE_BYTES) {
      container.innerHTML = '';
      setRenderState('error');
      setErrorMessage(
        'Mermaid 다이어그램 원문이 32 KiB를 넘어 원문 코드로 표시합니다.'
      );
      return;
    }

    setRenderState('loading');
    setErrorMessage('');

    const renderId = `mds-mermaid-${++mermaidRenderSeq}`;

    (async () => {
      try {
        const mod = await import('mermaid');
        if (cancelled) return;
        const mermaid = ((mod as unknown as { default?: MermaidModule })
          .default ?? mod) as MermaidModule;

        const { fontFamily, themeVariables } = buildMdsMermaidThemeVariables();

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          fontFamily,
          ...(Object.keys(themeVariables).length > 0 ? { themeVariables } : {}),
        });

        const result = await mermaid.render(renderId, trimmedSource);
        if (cancelled) return;

        const svgMarkup = typeof result?.svg === 'string' ? result.svg.trim() : '';
        if (!svgMarkup) {
          container.innerHTML = '';
          setRenderState('error');
          setErrorMessage(
            'Mermaid 다이어그램을 렌더링하지 못해 원문 코드로 표시합니다.'
          );
          return;
        }

        container.innerHTML = svgMarkup;
        const renderedSvg = container.querySelector('svg');
        if (!renderedSvg) {
          container.innerHTML = '';
          setRenderState('error');
          setErrorMessage(
            'Mermaid 다이어그램 SVG를 생성하지 못해 원문 코드로 표시합니다.'
          );
          return;
        }

        // Remove inline max-width restrictions or fixed dimensions that clip on mobile
        renderedSvg.removeAttribute('height');
        renderedSvg.setAttribute('role', 'img');
        renderedSvg.setAttribute(
          'aria-label',
          displayCaption || displayTitle || 'Mermaid 다이어그램'
        );

        if (typeof result.bindFunctions === 'function') {
          result.bindFunctions(container);
        }

        setRenderState('ready');
      } catch {
        if (cancelled) return;
        container.innerHTML = '';
        // Clean up any stray Mermaid error element attached to document.body
        if (typeof document !== 'undefined') {
          document.getElementById(`d${renderId}`)?.remove();
        }
        setRenderState('error');
        setErrorMessage(
          'Mermaid 문법을 해석할 수 없어 원문 코드로 표시합니다.'
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [trimmedSource, themeKey, displayCaption, displayTitle]);

  const isSourceVisible = showSource || renderState === 'error';

  return (
    <figure
      className={`mds-mermaid-block ${className}`.trim()}
      data-mermaid-block="true"
      data-mermaid-state={renderState}
    >
      <div className="mds-media-chrome flex flex-wrap items-center justify-between gap-2 pl-3 pr-1.5 py-1 font-mono text-xs uppercase">
        <span className="inline-flex items-center gap-1.5 mds-media-caption__tag truncate py-1.5">
          <Network className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">DIAGRAM · {displayTitle}</span>
        </span>

        <button
          type="button"
          onClick={() => setShowSource((prev) => !prev)}
          aria-expanded={isSourceVisible}
          aria-controls={sourceId}
          className="mds-media-ext-link mds-focus-ring inline-flex items-center gap-1 min-h-9 px-2 font-mono text-xs uppercase"
        >
          <span>MERMAID</span>
          {isSourceVisible ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="mds-mermaid-stage px-3 py-4 sm:px-5 sm:py-5">
        {renderState === 'loading' ? (
          <p className="mds-media-caption__credit font-mono text-xs m-0 py-6 text-center">
            RENDERING DIAGRAM…
          </p>
        ) : null}

        {renderState === 'error' ? (
          <p className="mds-media-blocked__desc text-xs m-0 py-2" role="note">
            {errorMessage ||
              'Mermaid 문법을 해석할 수 없어 원문 코드로 표시합니다.'}
          </p>
        ) : null}

        <div
          ref={canvasRef}
          className="mds-mermaid-canvas w-full overflow-x-auto"
          data-mermaid-canvas="true"
          hidden={renderState !== 'ready'}
        />
      </div>

      {isSourceVisible ? (
        <pre
          id={sourceId}
          className="mds-mermaid-source m-0 px-4 py-3 font-mono text-xs overflow-x-auto"
        >
          <code>{trimmedSource}</code>
        </pre>
      ) : null}

      {displayCaption ? (
        <figcaption className="mds-media-caption flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2.5 font-mono text-xs">
          <span>
            <span className="mds-media-caption__tag">DIAGRAM</span>
            <span aria-hidden="true"> · </span>
            <span className="mds-media-caption__text">{displayCaption}</span>
          </span>
        </figcaption>
      ) : null}
    </figure>
  );
}

export const MermaidDiagram = MermaidDiagramBlock;
