import { describe, it, expect } from 'vitest';
import { GET } from './route';

describe('RSS Feed API Route', () => {
  it('returns valid RSS 2.0 XML with Mindulle Journal metadata and published notes only', async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('application/xml');

    const xml = await response.text();

    expect(xml).toContain('version="2.0"');
    expect(xml).toContain(
      '<title><![CDATA[민들레 발행지 • Mindulle Journal]]></title>'
    );
    expect(xml).toContain('https://blog.sonagi.space/rss.xml');
    expect(xml).toContain('The Gardener');
    expect(xml).toContain('mds-ed06-specimen-redesign');
    expect(xml).toContain('korean-design-vernacular');
    expect(xml).not.toContain('UXUI Portfolio Structure');
    expect(xml).not.toContain('UX/UI 디자이너 취업 및 포트폴리오 전략');
  });
});
