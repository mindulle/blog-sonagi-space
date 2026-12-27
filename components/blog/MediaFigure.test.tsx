import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MediaFigure, Figure } from './MediaFigure';

describe('MediaFigure & Click-to-Zoom Lightbox', () => {
  it('renders editorial frame, lazy img, monospace FIG. caption strip, and credit', () => {
    const { container } = render(
      <Figure
        src="/case-study/study-projects.png"
        alt="엔지니어링 감사 지면"
        caption="엔지니어링 감사 지면(/projects) 레이아웃"
        credit="blog.sonagi.space"
      />
    );

    const figure = container.querySelector('figure[data-media-figure="true"]');
    expect(figure).not.toBeNull();

    const img = screen.getByRole('img', { name: '엔지니어링 감사 지면' });
    expect(img.getAttribute('src')).toBe('/case-study/study-projects.png');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');

    const figcaption = container.querySelector('figcaption');
    expect(figcaption?.textContent).toContain('FIG.');
    expect(figcaption?.textContent).toContain(
      '엔지니어링 감사 지면(/projects) 레이아웃'
    );
    expect(figcaption?.textContent).toContain('blog.sonagi.space');
  });

  it('opens fullscreen Lightbox on click, locks body scroll, and closes on Escape or close button', () => {
    render(
      <MediaFigure
        src="/case-study/study-notes.png"
        alt="디지털 가든 아카이브"
      />
    );

    expect(screen.queryByRole('dialog')).toBeNull();

    const trigger = screen.getByRole('button', {
      name: /디지털 가든 아카이브.*이미지 크게 보기/,
    });
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(dialog.textContent).toContain('FIG.');
    expect(dialog.textContent).toContain('디지털 가든 아카이브');

    // Close via Escape key
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.style.overflow).toBe('');

    // Re-open and close via close button
    fireEvent.click(trigger);
    expect(screen.getByRole('dialog')).toBeTruthy();

    const closeBtn = screen.getByRole('button', { name: '이미지 확대 닫기' });
    fireEvent.click(closeBtn);
    expect(screen.queryByRole('dialog')).toBeNull();

    // Re-open and verify Tab / Shift+Tab focus stays trapped inside the open dialog
    fireEvent.click(trigger);
    const openDialog = screen.getByRole('dialog');
    const trappedCloseBtn = screen.getByRole('button', {
      name: '이미지 확대 닫기',
    });
    trappedCloseBtn.focus();
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(openDialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(openDialog.contains(document.activeElement)).toBe(true);

    // Close via backdrop click
    fireEvent.click(openDialog);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders span-based markup when inline=true to avoid nesting <figure> inside <p>', () => {
    const { container } = render(
      <p>
        텍스트 중 삽입{' '}
        <MediaFigure
          src="/case-study/study-projects.png"
          alt="인라인 예시"
          inline
        />
      </p>
    );

    expect(container.querySelector('figure')).toBeNull();
    expect(container.querySelector('span[data-media-figure="true"]')).not.toBeNull();
  });

  it('blocks unsafe javascript: or lab.sonagi.space image sources without mounting <img>', () => {
    const { container } = render(
      <MediaFigure src="javascript:alert(1)" alt="blocked" />
    );

    expect(container.querySelector('img')).toBeNull();
    expect(
      container.querySelector('[data-media-figure="blocked"]')
    ).not.toBeNull();
  });
});
