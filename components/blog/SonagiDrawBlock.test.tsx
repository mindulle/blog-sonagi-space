import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SonagiDrawBlock } from './SonagiDrawBlock';

describe('SonagiDrawBlock', () => {
  it('renders static snapshot card with .tldr badge, caption, explicit safe href, and Lightbox zoom', () => {
    const { container } = render(
      <SonagiDrawBlock
        src="/case-study/study-notes.png"
        title="Cross Architecture"
        file="blog-space-cross-architecture.tldr"
        href="https://draw.sonagi.space/?file=blog-space-cross-architecture.tldr"
        caption="정적 SVG/PNG 스냅샷 도판"
      />
    );

    const figure = container.querySelector('[data-draw-block="allowed"]');
    expect(figure).not.toBeNull();
    expect(figure?.textContent).toContain('DRAW · Cross Architecture');
    expect(figure?.textContent).toContain('blog-space-cross-architecture.tldr');
    expect(figure?.textContent).toContain('정적 SVG/PNG 스냅샷 도판');

    const link = screen.getByRole('link', { name: /보드 열기/ });
    expect(link.getAttribute('href')).toBe(
      'https://draw.sonagi.space/?file=blog-space-cross-architecture.tldr'
    );
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');

    // Open and close lightbox
    const zoomBtn = screen.getByRole('button', { name: /도판 크게 보기/ });
    fireEvent.click(zoomBtn);
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('does not auto-synthesize external or Tailscale URLs when only file is provided without href', () => {
    const { container } = render(
      <SonagiDrawBlock
        src="/case-study/study-projects.png"
        title="Private Draft Snapshot"
        file="internal-board.tldr"
      />
    );

    expect(container.querySelector('[data-draw-block="allowed"]')).not.toBeNull();
    expect(container.querySelector('[data-draw-file="internal-board.tldr"]')).not.toBeNull();
    expect(container.querySelectorAll('a')).toHaveLength(0);
  });

  it('blocks dangerous src schemes and strips unsafe href values (XSS defense)', () => {
    const dangerousSrcs = [
      'javascript:alert(1)',
      'data:image/svg+xml,<svg onload=alert(1)>',
      'http://insecure.example.com/board.png',
      '//evil.example.com/board.png',
      'https://secret.lab.sonagi.space/board.png',
    ];

    for (const badSrc of dangerousSrcs) {
      const { container, unmount } = render(
        <SonagiDrawBlock src={badSrc} title="Bad Board" />
      );
      expect(container.querySelector('[data-draw-block="blocked"]')).not.toBeNull();
      expect(container.querySelector('img')).toBeNull();
      unmount();
    }

    // Safe src + unsafe href -> image renders, but dangerous href is omitted
    const { container } = render(
      <SonagiDrawBlock
        src="/case-study/study-notes.png"
        title="Safe Snapshot Unsafe Href"
        href="javascript:alert(1)"
      />
    );
    expect(container.querySelector('[data-draw-block="allowed"]')).not.toBeNull();
    expect(container.querySelector('img')).not.toBeNull();
    expect(container.querySelectorAll('a')).toHaveLength(0);
  });
});
