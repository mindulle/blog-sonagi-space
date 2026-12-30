'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, X } from 'lucide-react';
import { sanitizeMediaSrc } from '@/lib/media-embed';

export interface MediaFigureProps {
  src?: string;
  alt?: string;
  title?: string;
  caption?: string;
  credit?: string;
  width?: number | string;
  height?: number | string;
  className?: string;
  /**
   * When true (e.g., an inline image nested inside a paragraph with sibling
   * text), renders `<span>`-based markup so `<figure>` is never nested inside `<p>`.
   */
  inline?: boolean;
}

/**
 * Editorial Photo Figure + Click-to-Zoom Lightbox.
 *
 * Wraps both automatic Markdown images (`![caption](src)`) and explicit
 * `<Figure src="..." alt="..." caption="..." credit="..." />` MDX blocks
 * in a 1px MDS editorial frame with a monospace `FIG.` caption strip and
 * accessible fullscreen Lightbox modal.
 */
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function MediaFigure({
  src,
  alt = '',
  title,
  caption,
  credit,
  width,
  height,
  className = '',
  inline = false,
}: MediaFigureProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const safeSrc = sanitizeMediaSrc(src);
  const displayCaption = (caption ?? title ?? alt ?? '').trim();
  const displayAlt = (alt || caption || title || '').trim();
  const displayCredit = credit?.trim() ?? '';
  const hasCaptionStrip = Boolean(displayCaption || displayCredit);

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
    const FallbackTag = inline ? 'span' : 'figure';
    return (
      <FallbackTag
        className={`mds-media-figure mds-media-blocked ${inline ? 'mds-media-figure--inline' : ''} ${className}`.trim()}
        data-media-figure="blocked"
      >
        <span className="mds-media-chrome flex items-center justify-between gap-2 px-3 py-2 font-mono text-xs uppercase">
          <span className="mds-media-caption__tag">FIG. · UNAVAILABLE</span>
          <span>BLOCKED SOURCE</span>
        </span>
        <span className="block px-4 py-5 text-sm">
          안전한 미디어 경로가 아니어서 이미지를 표시하지 않았습니다.
        </span>
      </FallbackTag>
    );
  }

  const FigureTag = inline ? 'span' : 'figure';
  const CaptionTag = inline ? 'span' : 'figcaption';

  const lightboxModal =
    isOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={dialogRef}
            className="mds-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={displayCaption || '확대 이미지 보기'}
            data-media-lightbox="open"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeLightbox();
              }
            }}
          >
            <div className="mds-lightbox-panel">
              <div className="mds-lightbox-header flex items-center justify-between gap-3 px-4 py-2">
                <span className="mds-media-caption__tag font-mono text-xs uppercase">
                  FIGURE · LIGHTBOX
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label="이미지 확대 닫기"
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

              {hasCaptionStrip && (
                <div className="mds-media-caption flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 font-mono text-xs">
                  <span>
                    <span className="mds-media-caption__tag">FIG.</span>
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
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <FigureTag
        className={`mds-media-figure ${inline ? 'mds-media-figure--inline' : ''} ${className}`.trim()}
        data-media-figure="true"
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={openLightbox}
          aria-label={
            displayCaption
              ? `${displayCaption} — 이미지 크게 보기`
              : '이미지 크게 보기'
          }
          className="mds-media-figure__trigger mds-focus-ring relative block w-full cursor-zoom-in text-left"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={safeSrc}
            alt={displayAlt}
            width={width}
            height={height}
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

        {hasCaptionStrip && (
          <CaptionTag className="mds-media-caption flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2.5 font-mono text-xs">
            <span>
              <span className="mds-media-caption__tag">FIG.</span>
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
          </CaptionTag>
        )}
      </FigureTag>

      {lightboxModal}
    </>
  );
}

export const Figure = MediaFigure;
