'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Maximize2, PenTool, ShieldAlert, X } from 'lucide-react';
import { sanitizeMediaSrc, sanitizeSafeHref } from '@/lib/media-embed';

export interface SonagiDrawBlockProps {
  src?: string;
  title?: string;
  file?: string;
  href?: string;
  caption?: string;
  credit?: string;
  className?: string;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Editorial Sonagi Draw Board Snapshot Card (` ```draw ` / `<DrawBoard />`).
 *
 * Renders exported `.tldr` snapshots (static PNG/SVG under `public/` or
 * public HTTPS) in a crisp MDS editorial figure frame with optional `.tldr`
 * badge, click-to-zoom Lightbox, and opt-in external board link.
 *
 * Security & privacy hygiene:
 * - `src` and `href` MUST pass strict relative `/...` or public `https://`
 *   validation (`javascript:`, `data:`, `http:`, `*.lab.sonagi.space`, etc. blocked).
 * - Never auto-synthesizes private Tailscale/internal URLs from `file`.
 */
export function SonagiDrawBlock({
  src,
  title,
  file,
  href,
  caption,
  credit,
  className = '',
}: SonagiDrawBlockProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const safeSrc = sanitizeMediaSrc(src);
  const safeHref = href ? sanitizeSafeHref(href) : null;
  const displayTitle = title?.trim() || file?.trim() || 'SONAGI DRAW';
  const displayFile = file?.trim() || '';
  const displayCaption = (caption ?? title ?? '').trim();
  const displayCredit = (credit ?? (displayFile ? displayFile : '')).trim();
  const displayAlt = (title || caption || displayFile || 'Sonagi Draw 보드 스냅샷').trim();
  const isExternalHref = Boolean(safeHref?.startsWith('https://'));

  const openLightbox = useCallback(() => {
    if (!safeSrc) return;
    setIsOpen(true);
  }, [safeSrc]);

  const closeLightbox = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const triggerEl = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
        return;
      }

      if (event.key === 'Tab') {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (focusables.length === 1) {
          event.preventDefault();
          first.focus();
          return;
        }

        if (event.shiftKey) {
          if (!active || active === first || !dialog.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialog.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      triggerEl?.focus();
    };
  }, [isOpen, closeLightbox]);

  if (!safeSrc) {
    return (
      <figure
        className={`mds-draw-block mds-media-blocked ${className}`.trim()}
        data-draw-block="blocked"
      >
        <div className="mds-media-chrome flex items-center justify-between gap-2 px-3 py-2 font-mono text-xs uppercase">
          <span className="inline-flex items-center gap-1.5 mds-media-caption__tag">
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            <span>DRAW · BLOCKED</span>
          </span>
          <span className="mds-media-caption__credit">UNSAFE SOURCE</span>
        </div>
        <div className="mds-media-blocked__body px-4 py-5">
          <p className="mds-media-blocked__desc text-xs leading-relaxed m-0">
            허용된 로컬 경로(/...) 또는 공개 HTTPS 스냅샷 이미지가 아니어서
            Sonagi Draw 도판을 표시하지 않았습니다.
          </p>
        </div>
      </figure>
    );
  }

  const lightboxModal =
    isOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={dialogRef}
            className="mds-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={displayCaption || `${displayTitle} 확대 보기`}
            data-draw-lightbox="open"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeLightbox();
              }
            }}
          >
            <div className="mds-lightbox-panel">
              <div className="mds-lightbox-header flex items-center justify-between gap-3 px-4 py-2">
                <span className="mds-media-caption__tag font-mono text-xs uppercase">
                  SONAGI DRAW · LIGHTBOX
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label="도판 확대 닫기"
                  className="mds-lightbox-close mds-focus-ring inline-flex items-center justify-center min-w-11 min-h-11"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mds-lightbox-stage flex items-center justify-center p-3 sm:p-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={safeSrc}
                  alt={displayAlt}
                  className="mds-lightbox-img block max-w-full h-auto"
                />
              </div>

              <div className="mds-media-caption flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 font-mono text-xs">
                <span>
                  <span className="mds-media-caption__tag">DRAW</span>
                  {displayCaption ? (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span className="mds-media-caption__text">
                        {displayCaption}
                      </span>
                    </>
                  ) : null}
                </span>
                {displayCredit ? (
                  <span className="mds-media-caption__credit">
                    {displayCredit}
                  </span>
                ) : null}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <figure
        className={`mds-draw-block ${className}`.trim()}
        data-draw-block="allowed"
      >
        <div className="mds-media-chrome flex flex-wrap items-center justify-between gap-2 pl-3 pr-1.5 py-1 font-mono text-xs uppercase">
          <span className="inline-flex items-center gap-1.5 mds-media-caption__tag truncate py-1.5">
            <PenTool className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">DRAW · {displayTitle}</span>
          </span>

          <div className="inline-flex items-center gap-2 shrink-0">
            {displayFile ? (
              <span
                className="mds-draw-file-badge px-2 py-0.5 font-mono text-xs normal-case"
                data-draw-file={displayFile}
              >
                {displayFile}
              </span>
            ) : null}

            {safeHref ? (
              <a
                href={safeHref}
                target={isExternalHref ? '_blank' : undefined}
                rel={isExternalHref ? 'noopener noreferrer' : undefined}
                className="mds-media-ext-link mds-focus-ring inline-flex items-center gap-1 shrink-0 min-h-9 px-2.5 font-mono text-xs"
              >
                <span>보드 열기</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>

        <button
          ref={triggerRef}
          type="button"
          onClick={openLightbox}
          aria-label={`${displayTitle} — 도판 크게 보기`}
          className="mds-media-figure__trigger mds-focus-ring relative block w-full cursor-zoom-in text-left"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={safeSrc}
            alt={displayAlt}
            loading="lazy"
            decoding="async"
            className="mds-media-figure__img block w-full h-auto"
          />
          <span
            className="mds-media-figure__zoom-hint inline-flex items-center gap-1 font-mono text-xs uppercase"
            aria-hidden="true"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>ZOOM</span>
          </span>
        </button>

        {(displayCaption || displayCredit) && (
          <figcaption className="mds-media-caption flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2.5 font-mono text-xs">
            <span>
              <span className="mds-media-caption__tag">SONAGI DRAW</span>
              {displayCaption ? (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="mds-media-caption__text">
                    {displayCaption}
                  </span>
                </>
              ) : null}
            </span>
            {displayCredit ? (
              <span className="mds-media-caption__credit">{displayCredit}</span>
            ) : null}
          </figcaption>
        )}
      </figure>

      {lightboxModal}
    </>
  );
}

export const DrawBoard = SonagiDrawBlock;
