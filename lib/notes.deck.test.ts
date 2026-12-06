import { describe, it, expect } from 'vitest';
import { normalizeLeadText, shouldShowDeck } from './notes';

describe('normalizeLeadText', () => {
  it('strips markdown emphasis, headings, quotes and images', () => {
    expect(normalizeLeadText('## **제목** `코드`')).toBe('제목 코드');
    expect(normalizeLeadText('> 인용문')).toBe('인용문');
    expect(normalizeLeadText('텍스트 ![이미지](/a.png) 끝')).toBe('텍스트 끝');
  });

  it('collapses whitespace and normalizes dashes', () => {
    expect(normalizeLeadText('가   나\n다')).toBe('가 나 다');
    expect(normalizeLeadText('본문 — 부제')).toBe('본문 - 부제');
  });

  it('unwraps wikilinks to their alias or target', () => {
    expect(normalizeLeadText('[[노트|보이는 이름]]')).toBe('보이는 이름');
    expect(normalizeLeadText('[[노트]]')).toBe('노트');
  });
});

describe('shouldShowDeck', () => {
  it('hides the deck when the excerpt repeats the first body paragraph', () => {
    const body = `# 제목

디자인 포트폴리오에서 자기 프로젝트가 약하게 읽히는 이유는 실력이 아니라 제약이 없기 때문입니다. 이 글은 그 약점을 기록입니다.

두 번째 단락입니다.`;
    const excerpt =
      '디자인 포트폴리오에서 자기 프로젝트가 약하게 읽히는 이유는 실력이 아니라 제약이 없기 때문입니다.';
    expect(shouldShowDeck(excerpt, body)).toBe(false);
  });

  it('keeps the deck when the frontmatter excerpt differs from the body', () => {
    const body = `# The Gardener

> "정원은 완성을 목표로 하지 않는다."

본문 첫 단락입니다.`;
    const excerpt =
      '정원사로서의 집필 철학과 디지털 정원의 멘탈 모델을 소개합니다.';
    expect(shouldShowDeck(excerpt, body)).toBe(true);
  });

  it('skips structural lines (headings, quotes, series banners) when comparing', () => {
    const body = `# 제목

> 📚 시리즈: 어른들을_위한_마음_공부

관계에서 권한과 책임은 늘 한 세트다.`;
    const excerpt = '관계에서 권한과 책임은 늘 한 세트다.';
    expect(shouldShowDeck(excerpt, body)).toBe(false);
  });

  it('returns false when there is no excerpt', () => {
    expect(shouldShowDeck('', '# 제목\n\n본문')).toBe(false);
  });
});
