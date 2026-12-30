import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MermaidDiagramBlock } from './MermaidDiagramBlock';

const mockInitialize = vi.fn();
const mockRender = vi.fn(
  async (_id: string, source: string) => ({
    svg: `<svg class="mermaid-svg" viewBox="0 0 320 120"><text>${source.slice(0, 16)}</text></svg>`,
    bindFunctions: vi.fn(),
  })
);

vi.mock('mermaid', () => ({
  default: {
    initialize: (...args: unknown[]) => mockInitialize(...args),
    render: (id: string, source: string) => mockRender(id, source),
  },
}));

const SAMPLE_MERMAID = `%% title: Render Pipeline
flowchart LR
  A[Markdown] --> B[SVG]`;

describe('MermaidDiagramBlock', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.documentElement.classList.remove('dark');
  });

  it('dynamically loads mermaid with securityLevel strict, renders SVG, and toggles raw source', async () => {
    const { container } = render(
      <MermaidDiagramBlock
        source={SAMPLE_MERMAID}
        caption="에디토리얼 파이프라인 흐름"
      />
    );

    await waitFor(() => {
      expect(
        container
          .querySelector('[data-mermaid-block="true"]')
          ?.getAttribute('data-mermaid-state')
      ).toBe('ready');
    });

    expect(mockInitialize).toHaveBeenCalledTimes(1);
    expect(mockInitialize.mock.calls[0][0]).toMatchObject({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
    });

    expect(mockRender).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-mermaid-canvas] svg')).not.toBeNull();
    expect(container.textContent).toContain('DIAGRAM · Render Pipeline');
    expect(container.textContent).toContain('에디토리얼 파이프라인 흐름');

    // Toggle raw Mermaid source drawer
    const toggleBtn = screen.getByRole('button', { name: 'MERMAID' });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');
    expect(container.querySelector('.mds-mermaid-source')?.textContent).toContain(
      'flowchart LR'
    );
  });

  it('re-renders diagram when html.dark theme class changes', async () => {
    const { container } = render(<MermaidDiagramBlock source={SAMPLE_MERMAID} />);

    await waitFor(() => {
      expect(
        container
          .querySelector('[data-mermaid-block="true"]')
          ?.getAttribute('data-mermaid-state')
      ).toBe('ready');
    });

    expect(mockRender).toHaveBeenCalledTimes(1);

    document.documentElement.classList.add('dark');

    await waitFor(() => {
      expect(mockRender).toHaveBeenCalledTimes(2);
    });
  });

  it('falls back cleanly to raw source with accessible error note on syntax error', async () => {
    mockRender.mockRejectedValueOnce(new Error('Parse error on line 1'));

    const { container } = render(
      <MermaidDiagramBlock source="flowchart INVALID >>>" />
    );

    await waitFor(() => {
      expect(
        container
          .querySelector('[data-mermaid-block="true"]')
          ?.getAttribute('data-mermaid-state')
      ).toBe('error');
    });

    expect(screen.getByRole('note').textContent).toContain('Mermaid');
    expect(container.querySelector('.mds-mermaid-source')?.textContent).toContain(
      'flowchart INVALID >>>'
    );
  });

  it('rejects oversized source (>32 KiB) without invoking mermaid.render', async () => {
    const hugeSource = 'A --> B\n'.repeat(5000);
    const { container } = render(<MermaidDiagramBlock source={hugeSource} />);

    await waitFor(() => {
      expect(
        container
          .querySelector('[data-mermaid-block="true"]')
          ?.getAttribute('data-mermaid-state')
      ).toBe('error');
    });

    expect(mockRender).not.toHaveBeenCalled();
    expect(screen.getByRole('note').textContent).toContain('32 KiB');
  });
});
