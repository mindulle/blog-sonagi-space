'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';

export interface NotePreview {
  title: string;
  excerpt: string;
}

interface Props {
  children: React.ReactNode;
  slug: string;
  href: string;
  fetchNote: (slug: string) => Promise<NotePreview>;
}

export function WikiLinkPreview({ children, slug, href, fetchNote }: Props) {
  const [preview, setPreview] = useState<NotePreview | null>(null);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const visibleRef = useRef(false);

  // Keep visibleRef in sync with visible state for event closures
  visibleRef.current = visible;

  const loadPreview = useCallback(async () => {
    if (!preview && !loading) {
      setLoading(true);
      try {
        const data = await fetchNote(slug);
        setPreview(data);
      } catch (err) {
        console.error('Failed to fetch preview for slug:', slug, err);
      } finally {
        setLoading(false);
      }
    }
  }, [fetchNote, loading, preview, slug]);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setVisible(true);
      loadPreview();
    }, 300);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setVisible(false);
  };

  // Smart Tap (모바일 터치 인터랙션):
  // 1차 탭: 팝오버가 닫혀있으면 기본 이동 방지 후 즉각 팝오버 노출
  // 2차 탭: 팝오버가 이미 열려있을 때 탭하면 정상 링크 이동
  const handleTouchEnd = (e: React.TouchEvent<HTMLAnchorElement>) => {
    if (!visibleRef.current) {
      e.preventDefault();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setVisible(true);
      loadPreview();
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!visibleRef.current) {
      e.preventDefault();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setVisible(true);
      loadPreview();
    }
  };

  // 외부 영역 클릭/터치 시 팝오버 닫힘
  useEffect(() => {
    if (!visible) return;

    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setVisible(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [visible]);

  return (
    <span
      ref={wrapperRef}
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <a
        href={href ?? `/notes/${slug}`}
        data-slug={slug}
        onTouchEnd={handleTouchEnd}
        onClick={handleClick}
        className="font-medium underline decoration-[var(--mds-color-border-subtle)] underline-offset-2 hover:decoration-[var(--mds-color-brand-primary)] transition-colors"
        style={{ color: 'var(--mds-color-brand-primary)' }}
      >
        {children}
      </a>

      <span
        role="tooltip"
        aria-hidden={!visible}
        className="fixed inset-x-4 bottom-4 z-[500] w-auto pointer-events-none sm:absolute sm:inset-x-auto sm:bottom-full sm:left-1/2 sm:mb-2 sm:w-80 sm:-translate-x-1/2"
      >
        <span
          data-state={visible ? 'in' : 'out'}
          className="mds-fade p-4 flex flex-col gap-2 rounded-none"
          style={{
            backgroundColor: 'var(--mds-color-bg-surface)',
            border: '1px solid var(--mds-color-border-default)',
          }}
        >
          {loading ? (
            <span
              className="text-sm animate-pulse"
              style={{ color: 'var(--mds-color-text-muted)' }}
            >
              불러오는 중...
            </span>
          ) : preview ? (
            <>
              <div
                className="flex items-center gap-1.5 text-xs font-mono"
                style={{ color: 'var(--mds-color-brand-primary)' }}
              >
                <span>[[{slug}]]</span>
              </div>
              <div
                className="font-semibold text-sm line-clamp-1"
                style={{ color: 'var(--mds-color-text-primary)' }}
              >
                {preview.title}
              </div>
              {preview.excerpt && (
                <div
                  className="text-xs line-clamp-2 leading-relaxed"
                  style={{ color: 'var(--mds-color-text-secondary)' }}
                >
                  {preview.excerpt}
                </div>
              )}
            </>
          ) : null}
        </span>
      </span>
    </span>
  );
}
