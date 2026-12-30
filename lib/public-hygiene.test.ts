import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { getAllNotes, getNoteBySlug } from './notes';
import { getAllSeries } from './series';
import sitemap from '@/app/sitemap';
import noteSummaries from '@/public/note-summaries.json';
import blogGraph from '@/public/blog-graph.json';

function stripMarkdownCode(markdown: string): string {
  const lines = markdown.split('\n');
  let fence: string | null = null;
  const kept: string[] = [];
  for (const line of lines) {
    const m = line.trimStart().match(/^(`{3,})/);
    if (m) {
      if (!fence) {
        fence = m[1];
      } else if (m[1].length >= fence.length) {
        fence = null;
      }
      continue;
    }
    if (!fence) kept.push(line);
  }
  return kept.join('\n').replace(/`[^`\n]+`/g, '');
}

function normalizeWikilinkKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/[-_\s]/g, ' ')
    .trim();
}

describe('Public Hygiene & Special Issues Catalog', () => {
  it('excludes unpublished UXUI Portfolio Structure sample from public notes, series, and sitemap', () => {
    const publicNotes = getAllNotes().filter((n) => n.published);
    const publicSlugs = publicNotes.map((n) => n.slug);

    expect(publicSlugs).not.toContain('UXUI Portfolio Structure');

    const seriesList = getAllSeries();
    const seriesNames = seriesList.map((s) => s.series);

    expect(seriesNames).not.toContain('UX/UI 디자이너 취업 및 포트폴리오 전략');
    expect(seriesNames).not.toContain('픽셀 퍼펙트 UI 엔지니어링 가이드');
    expect(seriesNames).toEqual([
      '민들레 시각 언어와 설치작품',
      '소나기 디자인 시스템 만들기',
    ]);
    expect(seriesList.map((s) => s.issueNumber)).toEqual(['01', '02']);

    const urls = sitemap().map((entry) => entry.url);
    expect(urls.some((u) => u.includes('UXUI'))).toBe(false);
    expect(urls.some((u) => u.includes('포트폴리오'))).toBe(false);
    expect(
      urls.some((u) =>
        u.includes(encodeURIComponent('픽셀 퍼펙트 UI 엔지니어링 가이드'))
      )
    ).toBe(false);

    // Unwrapped study notes remain published at their /notes/* URLs with empty series
    const unwrappedSlugs = [
      'Pixel-Perfect-Intro',
      'UI-Typography-Criteria',
      'Figma-AutoLayout-CSS-Flexbox',
      'Design-Token-Variables',
      'Component-Handoff-Pipeline',
    ];
    for (const slug of unwrappedSlugs) {
      const note = getNoteBySlug(slug);
      expect(note?.published).toBe(true);
      expect(note?.series).toBe('');
      expect(urls.some((u) => u.endsWith(`/notes/${slug}`))).toBe(true);
    }

    const flexboxNote = getNoteBySlug('Figma-AutoLayout-CSS-Flexbox');
    expect(flexboxNote?.rawContent).not.toContain('⭐️');

    // Static public/note-summaries.json must exclude unpublished notes completely
    const summaryEntries = Object.values(
      noteSummaries as Record<string, { slug: string; published?: boolean }>
    );
    expect(Object.keys(noteSummaries)).not.toContain('UXUI Portfolio Structure');
    expect(summaryEntries.every((entry) => entry.published === true)).toBe(true);
  });

  it('publishes both promoted wiki essays with zero retired or internal domain leaks', () => {
    const finale = getNoteBySlug('mds-ed06-specimen-redesign');
    const lexicon = getNoteBySlug('korean-design-vernacular');

    expect(finale?.published).toBe(true);
    expect(finale?.series).toBe('소나기 디자인 시스템 만들기');
    expect(finale?.seriesOrder).toBe(7);

    expect(lexicon?.published).toBe(true);
    expect(lexicon?.series).toBe('');

    for (const note of [finale, lexicon]) {
      expect(note?.rawContent).not.toMatch(/code\.sonagi\.space/i);
      expect(note?.rawContent).not.toMatch(/\.lab\.sonagi\.space/i);
      expect(note?.rawContent).not.toMatch(/localhost:\d+/i);
      expect(note?.rawContent).toContain('<Sidenote');
    }
  });

  it('contains zero color emojis in published markdown headings', () => {
    const colorEmojiRe =
      /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)/u;
    const publicNotes = getAllNotes().filter((n) => n.published);
    expect(publicNotes.length).toBeGreaterThan(0);

    const offenders: string[] = [];
    for (const meta of publicNotes) {
      const full = getNoteBySlug(meta.slug);
      expect(full).toBeTruthy();

      let inFence = false;
      for (const line of full!.rawContent.split('\n')) {
        if (/^```/.test(line.trim())) {
          inFence = !inFence;
          continue;
        }
        if (inFence) continue;
        if (/^#{1,6}\s+/.test(line) && colorEmojiRe.test(line)) {
          offenders.push(`${meta.slug}: ${line}`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it('includes Pretendard before monospace in --mds-font-mono to prevent Windows Gulim fallback', () => {
    const globalsCss = fs.readFileSync(
      path.join(process.cwd(), 'app', 'globals.css'),
      'utf8'
    );
    const monoMatch = globalsCss.match(/--mds-font-mono:\s*([^;]+);/);
    expect(monoMatch).toBeTruthy();
    const monoStack = monoMatch![1];
    const pretendardIdx = monoStack.indexOf('Pretendard');
    const monospaceIdx = monoStack.lastIndexOf('monospace');
    expect(pretendardIdx).toBeGreaterThan(-1);
    expect(monospaceIdx).toBeGreaterThan(pretendardIdx);
  });

  it('keeps in-essay BaselineMeasurePlate intact while omitting removed global [G] shortcut copy', () => {
    const caseStudy = getNoteBySlug('case-study-editorial-system');
    const specimen = getNoteBySlug('mds-ed06-specimen-redesign');
    expect(caseStudy?.rawContent).toContain('<BaselineMeasurePlate');
    expect(caseStudy?.rawContent).not.toContain('단축키 G');
    expect(specimen?.rawContent).not.toContain('[G]');
  });

  it('contains zero stray color emojis across ALL published notes', () => {
    const strayEmojiRe = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu;
    const publicNotes = getAllNotes().filter((n) => n.published);
    expect(publicNotes.length).toBeGreaterThan(0);

    const offenders: string[] = [];
    for (const meta of publicNotes) {
      const full = getNoteBySlug(meta.slug);
      expect(full).toBeTruthy();
      const matches = full!.rawContent.match(strayEmojiRe);
      if (matches && matches.length > 0) {
        offenders.push(`${meta.slug}: ${Array.from(new Set(matches)).join(' ')}`);
      }
    }

    expect(offenders).toEqual([]);
  });

  it('contains zero dead unpublished [[...]] wikilinks outside code blocks across ALL published notes', () => {
    const publicNotes = getAllNotes().filter((n) => n.published);
    const publishedKeys = new Set(
      publicNotes.map((n) => normalizeWikilinkKey(n.slug))
    );
    const wikilinkRe = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

    const deadLinks: string[] = [];
    for (const meta of publicNotes) {
      const full = getNoteBySlug(meta.slug);
      expect(full).toBeTruthy();
      const prose = stripMarkdownCode(full!.rawContent);

      for (const match of prose.matchAll(wikilinkRe)) {
        const target = match[1].split('#')[0].trim();
        if (!publishedKeys.has(normalizeWikilinkKey(target))) {
          deadLinks.push(`${meta.slug}: [[${match[1]}]]`);
        }
      }
    }

    expect(deadLinks).toEqual([]);

    // Repaired wikilinks in design-system-shape-color-semantics appear as real graph edges
    const edges = (
      blogGraph as { links: Array<{ source: string; target: string }> }
    ).links.map((l) => `${l.source}->${l.target}`);
    expect(edges).toContain(
      'design-system-shape-color-semantics->sonagi-design-system'
    );
    expect(edges).toContain(
      'design-system-shape-color-semantics->The-Gardener'
    );
  });

  it('keeps unpublished personal essay on disk (zero data loss) while excluding it from public lists, sitemap, and blog-graph', () => {
    const slug = '건강한_이별_연민이_거둬지는_순간';
    const noteFile = path.join(process.cwd(), 'content', 'notes', `${slug}.md`);
    expect(fs.existsSync(noteFile)).toBe(true);

    const direct = getNoteBySlug(slug);
    expect(direct?.published).toBe(false);

    const publicSlugs = getAllNotes()
      .filter((n) => n.published)
      .map((n) => n.slug);
    expect(publicSlugs).not.toContain(slug);
    expect(Object.keys(noteSummaries)).not.toContain(slug);

    const urls = sitemap().map((entry) => entry.url);
    expect(urls.some((u) => u.includes(slug) || u.includes(encodeURIComponent(slug)))).toBe(
      false
    );

    const blogGraphIds = (blogGraph.nodes as Array<{ id: string }>).map(
      (n) => n.id
    );
    expect(blogGraphIds).not.toContain(slug);
  });

  it('contains zero decorative Unsplash coverImage URLs across published notes and preserves archive MDS ED. 06 links', () => {
    for (const slug of ['sonagi-design-system', 'sonagi-design-system-blog']) {
      const note = getNoteBySlug(slug);
      expect(note?.published).toBe(true);
      expect(note?.coverImage).toBe('');
      expect(note?.rawContent).toContain('https://design.sonagi.space');
      expect(note?.rawContent).not.toMatch(/unsplash\.com/i);
    }

    const publicNotes = getAllNotes().filter((n) => n.published);
    for (const note of publicNotes) {
      expect(note.coverImage || '').not.toMatch(/unsplash\.com/i);
    }
  });

  it('contains zero test/sync-test/dummy orphan nodes in wiki-graph.json and blog-graph.json', () => {
    const wikiGraphRaw = fs.readFileSync(
      path.join(process.cwd(), 'data', 'wiki-graph.json'),
      'utf8'
    );
    const wikiGraph = JSON.parse(wikiGraphRaw) as {
      nodes: Array<{ id: string }>;
      links: Array<{ source: string | { id: string }; target: string | { id: string } }>;
    };
    const wikiIds = new Set(wikiGraph.nodes.map((n) => n.id));
    const forbiddenIds = [
      'sync-test-from-server',
      '[SYNC_TEST_2]_Restored_Sync',
      '[SYNC_TEST]_Gemini_CLI_Sync_Test',
      'hello-world',
      'Generated_sonagi_pixel_dummy_32x32_00001_',
      'sonagi_pixel_dummy_32x32_00001_.png',
      '노트-이름',
    ];

    for (const id of forbiddenIds) {
      expect(wikiIds.has(id)).toBe(false);
    }

    const blogGraphIds = new Set(
      (blogGraph.nodes as Array<{ id: string }>).map((n) => n.id)
    );
    for (const id of forbiddenIds) {
      expect(blogGraphIds.has(id)).toBe(false);
    }
  });
});
