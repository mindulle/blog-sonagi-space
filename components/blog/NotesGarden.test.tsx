import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { NotesGarden } from './NotesGarden';
import { GazetteMasthead } from '@/components/editorial/GazetteMasthead';
import { getAllNotes } from '@/lib/notes';

describe('NotesGarden single-row archive & editorial format column', () => {
  it('renders a single calm filter bar without legacy topic row or graph button, and shows FORMAT + READ columns', () => {
    const published = getAllNotes().filter((n) => n.published);
    const { container, getByPlaceholderText, getByText } = render(
      <NotesGarden initialNotes={published} />
    );

    // No redundant second topic filter bar or legacy knowledge graph button
    expect(container.textContent).not.toContain('All Sections');
    expect(container.textContent).not.toContain('Design Systems');
    expect(container.textContent).not.toContain('지식 지도');

    // Clean single filter row with format tabs + search input
    expect(container.querySelector('[data-notes-filter-bar]')).not.toBeNull();
    expect(getByPlaceholderText('Search index...')).toBeTruthy();

    // Meaningful FORMAT & READ columns instead of repetitive SECTION / DESIGN
    expect(container.textContent).toContain('FORMAT');
    expect(container.textContent).toContain('READ');
    expect(container.textContent).not.toContain('SECTION');
    expect(container.textContent).toContain('ISSUE 02 · EP 05');
    expect(container.textContent).toContain('ISSUE 01 · EP 03');
    expect(container.textContent).toContain('REFERENCE');
    expect(container.textContent).toContain('ESSAY');
    expect(container.textContent).toMatch(/\d+ MIN/);

    // Clicking ESSAY filters cleanly
    const essayBtn = getByText(/^ESSAY \(\d+\)$/);
    fireEvent.click(essayBtn);
    const rows = container.querySelectorAll('ul > li');
    expect(rows.length).toBe(2);
  });
});

describe('GazetteMasthead mobile craft', () => {
  it('hides redundant middle MINDULLE JOURNAL on < sm and applies balanced subtitle wrapping', () => {
    const { container } = render(
      <GazetteMasthead vol="ED. 06" issue="SPECIAL ISSUES" dateStr="Dec 27, 2026" />
    );

    const middleLabel = Array.from(container.querySelectorAll('span')).find(
      (el) => el.textContent?.trim() === 'MINDULLE JOURNAL'
    );
    expect(middleLabel).toBeTruthy();
    expect(middleLabel?.className).toContain('hidden');
    expect(middleLabel?.className).toContain('sm:inline');

    const subtitle = Array.from(container.querySelectorAll('p')).find((el) =>
      el.textContent?.includes('에디토리얼 저널')
    );
    expect(subtitle).toBeTruthy();
    expect(subtitle?.className).toContain('text-balance');
    expect(subtitle?.className).toContain('break-keep');
  });
});
