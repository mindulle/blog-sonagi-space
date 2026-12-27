import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import {
  MonolinePlateSvg,
  hashSeedKey,
  resolvePlateVariant,
} from './MonolinePlateSvg';

describe('MonolinePlateSvg deterministic generative geometry', () => {
  it('preserves signature variants for curated flagship series', () => {
    expect(resolvePlateVariant('민들레 시각 언어와 설치작품')).toBe('seed');
    expect(resolvePlateVariant('소나기 디자인 시스템 만들기')).toBe('specimen');
    expect(resolvePlateVariant('픽셀 퍼펙트 UI 엔지니어링 가이드')).toBe('grid');
    expect(resolvePlateVariant('four-medium-design-grammar')).toBe('motion');
    expect(resolvePlateVariant('korean-design-vernacular')).toBe('vernacular');
    expect(resolvePlateVariant('AI 디자인 동질화를 깨는 공학')).toBe('journal');
  });

  it('produces identical SVG markup deterministically for the same seedKey', () => {
    const key = 'AI 디자인 동질화를 깨는 공학';
    const first = render(<MonolinePlateSvg variant="journal" seedKey={key} />);
    const second = render(<MonolinePlateSvg variant="journal" seedKey={key} />);

    expect(first.container.innerHTML).toBe(second.container.innerHTML);
    expect(hashSeedKey(key)).toBe(hashSeedKey(key));
  });

  it('generates distinct Swiss geometric compositions for different future series titles', () => {
    const titleA = 'AI 디자인 동질화를 깨는 공학';
    const titleB = '에이전트와 함께 검증하기';

    const renderedA = render(
      <MonolinePlateSvg variant="journal" seedKey={titleA} />
    );
    const renderedB = render(
      <MonolinePlateSvg variant="journal" seedKey={titleB} />
    );

    expect(hashSeedKey(titleA)).not.toBe(hashSeedKey(titleB));
    expect(renderedA.container.innerHTML).not.toBe(renderedB.container.innerHTML);
    // Both must keep pure CSS-variable DAY/NIGHT parity (no hardcoded hex)
    expect(renderedA.container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,6}/);
    expect(renderedB.container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,6}/);
  });
});
