import { describe, it, expect } from 'vitest';
import {
  isBlockedMediaHost,
  parseDrawFence,
  parseFenceMeta,
  parseVideoFence,
  resolveEmbedUrl,
  sanitizeMarkdownHref,
  sanitizeMediaSrc,
  sanitizeSafeHref,
} from './media-embed';

describe('resolveEmbedUrl — allowlist & normalization', () => {
  it('normalizes YouTube watch, youtu.be, shorts, and nocookie embed URLs to youtube-nocookie.com', () => {
    const cases = [
      'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
      'https://youtube.com/watch?v=aqz-KE-bpKQ&t=42s',
      'https://m.youtube.com/watch?v=aqz-KE-bpKQ',
      'https://youtu.be/aqz-KE-bpKQ',
      'https://www.youtube.com/shorts/aqz-KE-bpKQ',
      'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ',
    ];

    for (const input of cases) {
      const res = resolveEmbedUrl(input);
      expect(res.allowed).toBe(true);
      if (res.allowed) {
        expect(res.embedUrl).toBe(
          'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?rel=0'
        );
        expect(res.openUrl).toBe('https://www.youtube.com/watch?v=aqz-KE-bpKQ');
        expect(res.provider).toBe('YOUTUBE');
      }
    }
  });

  it('rejects YouTube URLs without a valid video ID', () => {
    const res = resolveEmbedUrl('https://www.youtube.com/watch?v=bad');
    expect(res).toEqual({
      allowed: false,
      reason: 'invalid-youtube-id',
      host: 'www.youtube.com',
    });
  });

  it('allows CodeSandbox (codesandbox.io and *.csb.app) and StackBlitz', () => {
    const csbMain = resolveEmbedUrl(
      'https://codesandbox.io/embed/new?fontsize=14'
    );
    expect(csbMain.allowed).toBe(true);
    if (csbMain.allowed) {
      expect(csbMain.provider).toBe('CODESANDBOX');
    }

    const csbApp = resolveEmbedUrl('https://abc123.csb.app/demo');
    expect(csbApp.allowed).toBe(true);
    if (csbApp.allowed) {
      expect(csbApp.provider).toBe('CODESANDBOX');
      expect(csbApp.host).toBe('abc123.csb.app');
    }

    const sb = resolveEmbedUrl(
      'https://stackblitz.com/edit/nextjs-demo?embed=1'
    );
    expect(sb.allowed).toBe(true);
    if (sb.allowed) {
      expect(sb.provider).toBe('STACKBLITZ');
    }
  });

  it('allows draw.sonagi.space and unconditionally enforces embed=1 query param', () => {
    const withoutParam = resolveEmbedUrl('https://draw.sonagi.space/scene/42');
    expect(withoutParam.allowed).toBe(true);
    if (withoutParam.allowed) {
      expect(withoutParam.embedUrl).toBe(
        'https://draw.sonagi.space/scene/42?embed=1'
      );
      expect(withoutParam.openUrl).toBe('https://draw.sonagi.space/scene/42');
      expect(withoutParam.provider).toBe('DRAW.SONAGI.SPACE');
    }

    const withFileParam = resolveEmbedUrl(
      'https://draw.sonagi.space/?file=blog-space-cross-architecture.tldr'
    );
    expect(withFileParam.allowed).toBe(true);
    if (withFileParam.allowed) {
      expect(withFileParam.embedUrl).toBe(
        'https://draw.sonagi.space/?file=blog-space-cross-architecture.tldr&embed=1'
      );
    }

    // Even if an author pastes ?embed=0, embed=1 must be strictly enforced
    const withEmbedZero = resolveEmbedUrl(
      'https://draw.sonagi.space/scene/42?embed=0&theme=dark'
    );
    expect(withEmbedZero.allowed).toBe(true);
    if (withEmbedZero.allowed) {
      expect(withEmbedZero.embedUrl).toBe(
        'https://draw.sonagi.space/scene/42?embed=1&theme=dark'
      );
    }
  });

  it('allows mindulle.github.io and public Sonagi surfaces', () => {
    const urls = [
      ['https://mindulle.github.io/academic-demo/', 'MINDULLE.GITHUB.IO'],
      ['https://atelier.sonagi.space/', 'ATELIER.SONAGI.SPACE'],
      ['https://design.sonagi.space/', 'DESIGN.SONAGI.SPACE'],
      ['https://check.sonagi.space/', 'CHECK.SONAGI.SPACE'],
    ] as const;

    for (const [url, expectedProvider] of urls) {
      const res = resolveEmbedUrl(url);
      expect(res.allowed).toBe(true);
      if (res.allowed) {
        expect(res.provider).toBe(expectedProvider);
      }
    }
  });

  it('strictly rejects non-HTTPS protocols (http, javascript, data, blob)', () => {
    const dangerous = [
      'http://www.youtube.com/watch?v=aqz-KE-bpKQ',
      'http://design.sonagi.space/',
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'blob:https://design.sonagi.space/1234',
    ];

    for (const url of dangerous) {
      const res = resolveEmbedUrl(url);
      expect(res.allowed).toBe(false);
      if (!res.allowed) {
        expect(res.reason).toBe('insecure-protocol');
      }
    }
  });

  it('strictly blocks *.lab.sonagi.space, code.sonagi.space, play.sonagi.space, ide.sonagi.space', () => {
    const blocked = [
      'https://lab.sonagi.space/app',
      'https://secret.lab.sonagi.space/dashboard',
      'https://a.b.lab.sonagi.space/',
      'https://code.sonagi.space/workspace',
      'https://play.sonagi.space/sandbox',
      'https://ide.sonagi.space/',
    ];

    for (const url of blocked) {
      const res = resolveEmbedUrl(url);
      expect(res.allowed).toBe(false);
      if (!res.allowed) {
        expect(res.reason).toBe('blocked-host');
      }
    }
  });

  it('rejects unknown untrusted hosts and malformed URLs', () => {
    const untrusted = resolveEmbedUrl('https://evil.example.com/embed');
    expect(untrusted).toEqual({
      allowed: false,
      reason: 'untrusted-host',
      host: 'evil.example.com',
    });

    const lookalike = resolveEmbedUrl('https://evil-csb.app/demo');
    expect(lookalike.allowed).toBe(false);

    expect(resolveEmbedUrl('')).toEqual({
      allowed: false,
      reason: 'invalid-url',
    });
    expect(resolveEmbedUrl('not a url')).toEqual({
      allowed: false,
      reason: 'invalid-url',
    });
  });
});

describe('sanitizeMediaSrc & isBlockedMediaHost', () => {
  it('allows safe root-relative paths and public HTTPS URLs', () => {
    expect(sanitizeMediaSrc('/case-study/study-projects.png')).toBe(
      '/case-study/study-projects.png'
    );
    expect(sanitizeMediaSrc('/specimen/motion-clip.mp4')).toBe(
      '/specimen/motion-clip.mp4'
    );
    expect(sanitizeMediaSrc('https://design.sonagi.space/media.mp4')).toBe(
      'https://design.sonagi.space/media.mp4'
    );
  });

  it('rejects protocol-relative, non-HTTPS, dangerous schemes, and blocked hosts', () => {
    expect(sanitizeMediaSrc('//evil.com/x.mp4')).toBeNull();
    expect(sanitizeMediaSrc('http://example.com/x.mp4')).toBeNull();
    expect(sanitizeMediaSrc('javascript:alert(1)')).toBeNull();
    expect(sanitizeMediaSrc('data:video/mp4;base64,AAAA')).toBeNull();
    expect(sanitizeMediaSrc('https://internal.lab.sonagi.space/a.mp4')).toBeNull();
    expect(sanitizeMediaSrc('https://code.sonagi.space/a.png')).toBeNull();
    expect(isBlockedMediaHost('foo.lab.sonagi.space')).toBe(true);
    expect(isBlockedMediaHost('design.sonagi.space')).toBe(false);
  });
});

describe('sanitizeSafeHref & sanitizeMarkdownHref (XSS defense)', () => {
  it('allows safe relative paths and public HTTPS URLs for rich-media hrefs while blocking dangerous schemes', () => {
    expect(sanitizeSafeHref('/notes/case-study-editorial-system')).toBe(
      '/notes/case-study-editorial-system'
    );
    expect(
      sanitizeSafeHref('https://draw.sonagi.space/?file=board.tldr')
    ).toBe('https://draw.sonagi.space/?file=board.tldr');

    expect(sanitizeSafeHref('javascript:alert(1)')).toBeNull();
    expect(sanitizeSafeHref('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeSafeHref('vbscript:msgbox(1)')).toBeNull();
    expect(sanitizeSafeHref('http://example.com/board')).toBeNull();
    expect(sanitizeSafeHref('//evil.com/board')).toBeNull();
    expect(sanitizeSafeHref('https://secret.lab.sonagi.space/board')).toBeNull();
    expect(sanitizeSafeHref('https://ide.sonagi.space/board')).toBeNull();
  });

  it('sanitizes markdown link hrefs while preserving anchors, relative paths, https/http, and mailto', () => {
    expect(sanitizeMarkdownHref('#section-1')).toBe('#section-1');
    expect(sanitizeMarkdownHref('/notes/The-Gardener')).toBe('/notes/The-Gardener');
    expect(sanitizeMarkdownHref('https://design.sonagi.space')).toBe(
      'https://design.sonagi.space'
    );
    expect(sanitizeMarkdownHref('mailto:hello@sonagi.space')).toBe(
      'mailto:hello@sonagi.space'
    );

    expect(sanitizeMarkdownHref('javascript:alert(document.cookie)')).toBeNull();
    expect(sanitizeMarkdownHref('JAVASCRIPT:alert(1)')).toBeNull();
    expect(sanitizeMarkdownHref('data:text/html;base64,PHNjcmlwdD4=')).toBeNull();
    expect(sanitizeMarkdownHref('//evil.example.com/phish')).toBeNull();
  });
});

describe('parseFenceMeta, parseVideoFence & parseDrawFence', () => {
  it('parses key-value blocks, strips quotes, ignores comments, and handles bare URL shorthand', () => {
    const meta = parseFenceMeta(`
      # comment line
      src: "/specimen/motion-clip.mp4"
      caption: '에디토리얼 모션 클립'
      loop: true
    `);
    expect(meta).toEqual({
      src: '/specimen/motion-clip.mp4',
      caption: '에디토리얼 모션 클립',
      loop: 'true',
    });

    expect(parseFenceMeta('/specimen/motion-clip.mp4')).toEqual({
      src: '/specimen/motion-clip.mp4',
    });
  });

  it('parses ```video fence options with safe defaults', () => {
    const parsed = parseVideoFence(`
      src: /specimen/motion-clip.mp4
      poster: /case-study/study-projects.png
      caption: 모션 데모
      loop: true
      muted: true
      aspect: 16/10
    `);
    expect(parsed).toEqual({
      src: '/specimen/motion-clip.mp4',
      poster: '/case-study/study-projects.png',
      caption: '모션 데모',
      title: undefined,
      loop: true,
      muted: true,
      autoplay: false,
      aspect: '16/10',
    });
  });

  it('parses ```draw fence options cleanly', () => {
    const parsed = parseDrawFence(`
      src: /case-study/study-notes.png
      title: Garden Architecture
      file: architecture.tldr
      href: https://draw.sonagi.space/?file=architecture.tldr
      caption: 아키텍처 도면 스냅샷
    `);
    expect(parsed).toEqual({
      src: '/case-study/study-notes.png',
      title: 'Garden Architecture',
      file: 'architecture.tldr',
      href: 'https://draw.sonagi.space/?file=architecture.tldr',
      caption: '아키텍처 도면 스냅샷',
      credit: undefined,
    });
  });
});
