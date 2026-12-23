import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';
import { EndMark } from './EndMark';

describe('EndMark', () => {
  it('renders the monochrome Option 1 THE SINGLE SEED editorial mark', () => {
    const { container } = render(<EndMark size={18} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg?.getAttribute('data-motif')).toBe('endmark');
    expect(svg?.getAttribute('data-brand-symbol')).toBe('option-1-single-seed');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg?.getAttribute('width')).toBe('18');
    expect(svg?.getAttribute('height')).toBe('18');

    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(2);
    expect(paths[0].getAttribute('stroke')).toBe('currentColor');
    expect(paths[0].getAttribute('stroke-width')).toBe('2');

    const stem = container.querySelector('line');
    expect(stem).toBeInTheDocument();
    expect(stem?.getAttribute('stroke')).toBe('currentColor');
    expect(stem?.getAttribute('stroke-width')).toBe('2');

    const seedDot = container.querySelector('circle');
    expect(seedDot).toBeInTheDocument();
    expect(seedDot?.getAttribute('fill')).toBe('currentColor');
  });

  it('forwards custom size and className', () => {
    const { container } = render(<EndMark size={16} className="ml-0" />);
    const wrapper = container.firstElementChild;
    const svg = container.querySelector('svg');
    expect(wrapper?.className).toContain('ml-0');
    expect(svg?.getAttribute('width')).toBe('16');
    expect(svg?.getAttribute('height')).toBe('16');
  });
});
