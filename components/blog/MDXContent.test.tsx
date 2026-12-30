import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { compileMDX } from 'next-mdx-remote/rsc';
import {
  mdxComponents,
  mdxOptions,
  normalizeMarkdownForMdx,
} from './MDXContent';
import { getAllNotes, getNoteBySlug } from '@/lib/notes';
import sitemap from '@/app/sitemap';
import blogGraph from '@/public/blog-graph.json';
import { metadata as specimenMetadata } from '@/app/specimen/media/page';

async function renderMdx(source: string) {
  const normalized = normalizeMarkdownForMdx(source);
  const { content } = await compileMDX({
    source: normalized,
    components: mdxComponents,
    options: { mdxOptions },
  });
  return render(<article className="editorial-article">{content}</article>);
}

describe('MDXContent — Obsidian features, media & embed pipeline', () => {
  it('renders Obsidian [!note], [!tip], [!warning] callouts as <aside data-callout> and ==highlight== as <mark>', async () => {
    const mdx = `
본문 중 ==형광펜 하이라이트== 와 인라인 코드 \`const ok = a == b;\` 를 함께 검증합니다.

> [!note]
> 노트 콜아웃 내부의 ==강조 구문== 입니다.

> [!tip]
> 팁 콜아웃입니다.

> [!warning]
> 경고 콜아웃입니다.

\`\`\`ts
const untouched = x == y;
\`\`\`
`;

    const { container } = await renderMdx(mdx);

    const noteAside = container.querySelector('aside[data-callout="note"]');
    expect(noteAside).not.toBeNull();
    expect(noteAside?.textContent).toContain('노트 콜아웃 내부의');
    expect(noteAside?.textContent).not.toContain('[!note]');

    expect(container.querySelector('aside[data-callout="tip"]')).not.toBeNull();
    expect(
      container.querySelector('aside[data-callout="warning"]')
    ).not.toBeNull();

    const marks = Array.from(container.querySelectorAll('mark')).map(
      (el) => el.textContent
    );
    expect(marks).toEqual(['형광펜 하이라이트', '강조 구문']);

    // Code blocks and inline code must NEVER contain <mark>
    const codeMarks = container.querySelectorAll('code mark, pre mark');
    expect(codeMarks).toHaveLength(0);
  });

  it('safely handles empty blockquotes and blockquotes starting with non-text children', async () => {
    const mdx = `
>

> **강조 시작** 인용문입니다.
`;

    const { container } = await renderMdx(mdx);
    const blockquotes = container.querySelectorAll('blockquote');
    expect(blockquotes.length).toBeGreaterThanOrEqual(1);
    expect(container.querySelector('aside[data-callout]')).toBeNull();
  });

  it('unwraps standalone Markdown images so <figure> is never nested inside <p>', async () => {
    const mdx = `
앞 문단입니다.

![엔지니어링 감사 지면](/case-study/study-projects.png)

뒷 문단입니다.
`;

    const { container } = await renderMdx(mdx);
    const figure = container.querySelector('figure[data-media-figure="true"]');
    expect(figure).not.toBeNull();
    expect(container.querySelector('p figure')).toBeNull();
    expect(figure?.querySelector('figcaption')?.textContent).toContain(
      '엔지니어링 감사 지면'
    );
  });

  it('renders allowlisted <Embed> iframes with sandbox and blocks untrusted/lab URLs without mounting <iframe>', async () => {
    const mdx = `
<Embed
  url="https://youtu.be/aqz-KE-bpKQ"
  title="YouTube Demo"
  caption="정규화 검증"
/>

<Embed
  url="https://secret.lab.sonagi.space/private"
  title="Blocked Lab Embed"
/>
`;

    const { container } = await renderMdx(mdx);
    const iframes = container.querySelectorAll('iframe');
    expect(iframes).toHaveLength(1);
    expect(iframes[0].getAttribute('src')).toBe(
      'https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?rel=0'
    );
    expect(iframes[0].getAttribute('sandbox')).toContain('allow-scripts');
    expect(iframes[0].getAttribute('referrerpolicy')).toBe(
      'strict-origin-when-cross-origin'
    );

    const blocked = container.querySelector('[data-media-embed="blocked"]');
    expect(blocked).not.toBeNull();
    expect(blocked?.getAttribute('data-embed-reason')).toBe('blocked-host');
    expect(blocked?.querySelector('iframe')).toBeNull();
  });

  it('respects prefers-reduced-motion on <Video loop /> by pausing autoplay and showing controls', async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      const mdx = `
<Video
  src="/specimen/motion-clip.mp4"
  poster="/case-study/study-projects.png"
  loop
  caption="모션 클립 테스트"
/>
`;
      const { container } = await renderMdx(mdx);
      const video = container.querySelector('video');
      expect(video).not.toBeNull();
      expect(video?.hasAttribute('controls')).toBe(true);
      expect(video?.hasAttribute('autoplay')).toBe(false);
      expect(container.textContent).toContain('MOTION');
      expect(container.textContent).toContain('REDUCED MOTION');
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('intercepts fenced ```abc blocks before rehypeHighlight and routes them to AbcNotationBlock', async () => {
    const mdx = `
\`\`\`abc
X:1
T:Mindulle Rain Motif
M:4/4
L:1/8
K:C
E2 G2 c2 B2 | A2 E2 G4 |]
\`\`\`

<AbcNotation
  title="Explicit Score"
  caption="직접 마운트한 ABC 컴포넌트"
  notation="X:1\nT:Inline\nK:C\nC D E F |"
/>
`;

    const { container } = await renderMdx(mdx);
    const abcBlocks = container.querySelectorAll('[data-abc-block="true"]');
    expect(abcBlocks).toHaveLength(2);
    expect(abcBlocks[0].textContent).toContain('Mindulle Rain Motif');
    expect(abcBlocks[1].textContent).toContain('Explicit Score');
    expect(abcBlocks[1].textContent).toContain('직접 마운트한 ABC 컴포넌트');
    // Must not be rendered as a highlighted <code class="hljs"> block
    expect(container.querySelectorAll('code.hljs')).toHaveLength(0);
  });

  it('intercepts fenced ```mermaid, ```video, and ```draw blocks before rehypeHighlight', async () => {
    const mdx = `
\`\`\`mermaid
flowchart LR
  A[Note] --> B[Diagram]
\`\`\`

\`\`\`video
src: /specimen/motion-clip.mp4
poster: /case-study/study-projects.png
caption: 펜스 비디오 캡션
\`\`\`

\`\`\`draw
src: /case-study/study-notes.png
title: Architecture Board
file: arch.tldr
caption: 도면 스냅샷 캡션
\`\`\`
`;

    const { container } = await renderMdx(mdx);

    expect(container.querySelector('[data-mermaid-block="true"]')).not.toBeNull();
    const videoFigure = container.querySelector('[data-media-video="allowed"]');
    expect(videoFigure).not.toBeNull();
    expect(videoFigure?.querySelector('video')?.getAttribute('src')).toBe(
      '/specimen/motion-clip.mp4'
    );
    expect(videoFigure?.querySelector('video')?.getAttribute('preload')).toBe(
      'metadata'
    );
    expect(videoFigure?.textContent).toContain('펜스 비디오 캡션');

    const drawFigure = container.querySelector('[data-draw-block="allowed"]');
    expect(drawFigure).not.toBeNull();
    expect(drawFigure?.textContent).toContain('Architecture Board');
    expect(drawFigure?.textContent).toContain('arch.tldr');
    expect(drawFigure?.textContent).toContain('도면 스냅샷 캡션');
    expect(drawFigure?.querySelectorAll('a')).toHaveLength(0);

    // None of the rich-media fences should fall through to highlight.js
    expect(container.querySelectorAll('code.hljs')).toHaveLength(0);
  });

  it('safely renders standard HTML <video> tags, prevents autoplay with sound, and blocks XSS schemes', async () => {
    const mdx = `
<video controls poster="/case-study/study-projects.png" autoPlay>
  <source src="/specimen/motion-clip.mp4" type="video/mp4" />
</video>

![마크다운 MP4 클립](/specimen/motion-clip.mp4)

<video src="javascript:alert(1)" />

![대체 텍스트](/case-study/study-notes.png "명시적 타이틀 캡션")

[악성 링크](javascript:alert(1))
`;

    const { container } = await renderMdx(mdx);

    const allowedVideos = container.querySelectorAll(
      '[data-media-video="allowed"] video'
    );
    expect(allowedVideos).toHaveLength(2);
    expect(allowedVideos[0]?.getAttribute('src')).toBe('/specimen/motion-clip.mp4');
    // Unmuted autoPlay must NEVER force autoplay with sound
    expect(allowedVideos[0]?.hasAttribute('autoplay')).toBe(false);
    expect(allowedVideos[0]?.hasAttribute('controls')).toBe(true);
    expect(allowedVideos[1]?.getAttribute('src')).toBe('/specimen/motion-clip.mp4');
    expect(container.textContent).toContain('마크다운 MP4 클립');

    const blockedVideo = container.querySelector('[data-media-video="blocked"]');
    expect(blockedVideo).not.toBeNull();
    expect(blockedVideo?.querySelector('video')).toBeNull();

    // Standard Markdown image uses title as caption while keeping alt
    const figure = container.querySelector('figure[data-media-figure="true"]');
    expect(figure?.querySelector('img')?.getAttribute('alt')).toBe('대체 텍스트');
    expect(figure?.querySelector('figcaption')?.textContent).toContain(
      '명시적 타이틀 캡션'
    );

    // Dangerous javascript: link is neutralized
    expect(container.querySelector('a[href^="javascript:"]')).toBeNull();
    expect(container.querySelector('[data-unsafe-link="blocked"]')).not.toBeNull();
  });

  it('compiles all 15 existing published notes cleanly with rehypeRichMediaBlocks, rehypeObsidianFeatures, and rehypeUnwrapImages enabled', async () => {
    const publishedNotes = getAllNotes().filter((n) => n.published);
    expect(publishedNotes).toHaveLength(15);

    for (const meta of publishedNotes) {
      const full = getNoteBySlug(meta.slug);
      expect(full).toBeTruthy();
      const { content } = await compileMDX({
        source: normalizeMarkdownForMdx(full!.rawContent),
        components: mdxComponents,
        options: { mdxOptions },
      });
      expect(content).toBeTruthy();
    }
  });

  it('keeps /specimen/media unlisted (noindex) and excluded from notes, sitemap, and blog-graph', () => {
    expect(specimenMetadata.robots).toEqual({ index: false, follow: false });

    const noteSlugs = getAllNotes().map((n) => n.slug);
    expect(noteSlugs.some((s) => s.includes('specimen/media') || s === 'media')).toBe(
      false
    );

    const sitemapUrls = sitemap().map((e) => e.url);
    expect(sitemapUrls.some((u) => u.includes('/specimen'))).toBe(false);

    const graphIds = (blogGraph.nodes as Array<{ id: string }>).map(
      (n) => n.id
    );
    expect(graphIds.some((id) => id.includes('specimen/media') || id === 'media')).toBe(
      false
    );
  });
});
