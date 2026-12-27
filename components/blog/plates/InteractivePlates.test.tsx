import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import {
  ParasolSeedMorphPlate,
  MotionPhysicsComparatorPlate,
  BaselineMeasurePlate,
  sampleMediumDisplacement,
} from './index';
import { Sidenote } from '../Sidenote';

describe('Living Interactive Mini-Plates & Sidenote', () => {
  it('ParasolSeedMorphPlate morphs outer arc between Parasol (0%) and Dandelion Seed (100%)', () => {
    const { container, getByRole } = render(<ParasolSeedMorphPlate />);
    const outerArc = container.querySelector('[data-morph-arc="outer"]')!;
    const slider = getByRole('slider');

    const parasolD = outerArc.getAttribute('d');
    expect(parasolD).toContain('14.0');

    fireEvent.change(slider, { target: { value: '100' } });
    const seedD = outerArc.getAttribute('d');
    expect(seedD).toContain('130.0');
    expect(seedD).not.toBe(parasolD);
  });

  it('MotionPhysicsComparatorPlate switches mediums and models distinct physics', () => {
    const { container, getByRole } = render(<MotionPhysicsComparatorPlate />);
    const plate = container.querySelector(
      '[data-interactive-plate="motion-physics-comparator"]'
    )!;
    expect(plate).toHaveAttribute('data-active-medium', 'editorial');

    fireEvent.click(getByRole('tab', { name: 'Product UI' }));
    expect(plate).toHaveAttribute('data-active-medium', 'product');

    fireEvent.click(getByRole('tab', { name: 'Game VFX' }));
    expect(plate).toHaveAttribute('data-active-medium', 'vfx');

    // Physics sanity: Product UI reaches 1.0 by 180ms; Editorial reaches >80% early; VFX spikes immediately
    expect(sampleMediumDisplacement('product', 180)).toBeCloseTo(1, 2);
    expect(sampleMediumDisplacement('editorial', 100)).toBeGreaterThan(0.75);
    expect(sampleMediumDisplacement('vfx', 20)).toBeGreaterThan(1.0);
  });

  it('BaselineMeasurePlate toggles 6px baseline alignment and 68ch measure guard', () => {
    const { container } = render(<BaselineMeasurePlate />);
    const status = container.querySelector('[data-spec-status]')!;
    const baselineBtn = container.querySelector('[data-toggle-baseline]')!;
    const wideBtn = container.querySelector('[data-measure-btn="wide"]')!;

    expect(status).toHaveAttribute('data-spec-status', 'pass');

    fireEvent.click(baselineBtn);
    expect(status).toHaveAttribute('data-spec-status', 'broken');

    fireEvent.click(baselineBtn);
    expect(status).toHaveAttribute('data-spec-status', 'pass');

    fireEvent.click(wideBtn);
    expect(status).toHaveAttribute('data-spec-status', 'broken');
  });

  it('Sidenote uses unified click-to-toggle inline note with zero right-margin float collision', () => {
    const { container, getByRole } = render(
      <Sidenote number="1" label="TEST">
        여백 주석 본문입니다.
      </Sidenote>
    );
    const trigger = getByRole('button');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelector('.mds-sidenote-margin')).toBeNull();
    expect(container.querySelector('.mds-sidenote-inline')).toBeNull();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const inlineNote = container.querySelector('.mds-sidenote-inline');
    expect(inlineNote).not.toBeNull();
    expect(inlineNote?.textContent).toContain('NOTE 1 · TEST');

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(container.querySelector('.mds-sidenote-inline')).toBeNull();
  });
});
