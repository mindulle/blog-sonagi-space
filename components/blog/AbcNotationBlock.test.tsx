import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AbcNotationBlock } from './AbcNotationBlock';

const mockStop = vi.fn();
const mockStart = vi.fn();
const mockPrime = vi.fn().mockResolvedValue({ status: 'ok', duration: 2.5 });
const mockInit = vi.fn().mockResolvedValue({});
const mockSupportsAudio = vi.fn(() => true);
const mockRenderAbc = vi.fn(
  (
    el: HTMLElement,
    _notation: string,
    _options?: Record<string, unknown>
  ) => {
    el.innerHTML =
      '<svg class="abcjs-svg" viewBox="0 0 400 120"><path d="M0 10 H400" stroke="currentColor" /></svg>';
    return [{ lines: [] }];
  }
);

vi.mock('abcjs', () => ({
  default: {
    renderAbc: (...args: Parameters<typeof mockRenderAbc>) =>
      mockRenderAbc(...args),
    synth: {
      supportsAudio: () => mockSupportsAudio(),
      CreateSynth: class {
        init = mockInit;
        prime = mockPrime;
        start = mockStart;
        stop = mockStop;
      },
    },
  },
  renderAbc: (...args: Parameters<typeof mockRenderAbc>) =>
    mockRenderAbc(...args),
  synth: {
    supportsAudio: () => mockSupportsAudio(),
    CreateSynth: class {
      init = mockInit;
      prime = mockPrime;
      start = mockStart;
      stop = mockStop;
    },
  },
}));

const SAMPLE_ABC = `X:1
T:Mindulle Rain Motif
M:4/4
L:1/8
K:C
E2 G2 c2 B2 | A2 E2 G4 |]`;

describe('AbcNotationBlock', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSupportsAudio.mockReturnValue(true);
  });

  it('dynamically imports abcjs, renders SVG with currentColor ink, and toggles raw ABC source', async () => {
    const { container } = render(
      <AbcNotationBlock
        notation={SAMPLE_ABC}
        caption="C 장조 8마디 테스트 악보"
      />
    );

    await waitFor(() => {
      expect(
        container.querySelector('[data-abc-block="true"]')?.getAttribute(
          'data-abc-state'
        )
      ).toBe('ready');
    });

    expect(mockRenderAbc).toHaveBeenCalledTimes(1);
    const [, passedNotation, passedOptions] = mockRenderAbc.mock.calls[0];
    expect(passedNotation).toContain('T:Mindulle Rain Motif');
    expect(passedOptions).toMatchObject({
      responsive: 'resize',
      add_classes: true,
      foregroundColor: 'currentColor',
    });

    expect(container.querySelector('[data-abc-canvas] svg')).not.toBeNull();
    expect(container.textContent).toContain('SCORE · Mindulle Rain Motif');
    expect(container.textContent).toContain('C 장조 8마디 테스트 악보');

    // Toggle raw ABC source panel
    const toggleBtn = screen.getByRole('button', { name: 'ABC' });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');
    expect(container.querySelector('.mds-abc-source')?.textContent).toContain(
      'E2 G2 c2 B2'
    );
  });

  it('handles Play / Stop synth lifecycle and degrades gracefully when Web Audio is unavailable', async () => {
    const originalAudioContext = window.AudioContext;

    // 1. Unsupported environment -> graceful status note, no throw
    mockSupportsAudio.mockReturnValue(false);
    const { container, unmount } = render(
      <AbcNotationBlock notation={SAMPLE_ABC} />
    );

    await waitFor(() => {
      expect(
        container.querySelector('[data-abc-block="true"]')?.getAttribute(
          'data-abc-state'
        )
      ).toBe('ready');
    });

    const playBtn = screen.getByRole('button', { name: /신스 재생/ });
    fireEvent.click(playBtn);
    expect(screen.getByRole('status').textContent).toContain('미지원');
    unmount();

    // 2. Supported environment -> init, prime, start, and stop cleanly
    mockSupportsAudio.mockReturnValue(true);
    const mockClose = vi.fn().mockResolvedValue(undefined);
    const mockResume = vi.fn().mockResolvedValue(undefined);
    (window as unknown as { AudioContext: unknown }).AudioContext = class {
      state = 'running';
      resume = mockResume;
      close = mockClose;
    };

    try {
      const rendered = render(<AbcNotationBlock notation={SAMPLE_ABC} />);
      await waitFor(() => {
        expect(
          rendered.container
            .querySelector('[data-abc-block="true"]')
            ?.getAttribute('data-abc-state')
        ).toBe('ready');
      });

      const startBtn = screen.getByRole('button', { name: /신스 재생/ });
      fireEvent.click(startBtn);

      await waitFor(() => {
        expect(mockStart).toHaveBeenCalledTimes(1);
      });

      const stopBtn = screen.getByRole('button', { name: '악보 재생 정지' });
      fireEvent.click(stopBtn);
      expect(mockStop).toHaveBeenCalledTimes(1);
    } finally {
      (window as unknown as { AudioContext: unknown }).AudioContext =
        originalAudioContext;
    }
  });
});
