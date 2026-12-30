'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Music, Play, Square } from 'lucide-react';
import type { MidiBuffer, TuneObject } from 'abcjs';

export interface AbcNotationBlockProps {
  notation: string;
  title?: string;
  caption?: string;
  className?: string;
}

type AbcJsModule = typeof import('abcjs');

const ABC_MAX_SOURCE_BYTES = 20 * 1024;

/**
 * Extract the `T:` title header from raw ABC notation if no explicit title prop
 * was provided.
 */
function extractAbcTitle(notation: string): string | null {
  const match = notation.match(/^T:\s*(.+)$/m);
  return match ? match[1].trim() : null;
}

/**
 * Zero-Bloat Dynamic ABC.js Sheet Music & Web Audio Synth Playback Component.
 *
 * CRITICAL BUNDLE HYGIENE: `abcjs` is loaded ONLY via dynamic `import('abcjs')`
 * inside `useEffect` so regular blog notes without `abc` notation pull 0 KB of `abcjs`.
 */
export function AbcNotationBlock({
  notation,
  title,
  caption,
  className = '',
}: AbcNotationBlockProps) {
  const trimmedNotation = notation.trim();
  const displayTitle =
    title?.trim() || extractAbcTitle(trimmedNotation) || 'ABC NOTATION';
  const displayCaption = caption?.trim() || '';

  const canvasRef = useRef<HTMLDivElement>(null);
  const abcjsRef = useRef<AbcJsModule | null>(null);
  const visualObjRef = useRef<TuneObject | null>(null);
  const synthRef = useRef<MidiBuffer | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const playbackTimerRef = useRef<number | null>(null);

  const [renderState, setRenderState] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPriming, setIsPriming] = useState(false);
  const [audioStatus, setAudioStatus] = useState<string>('');
  const [showSource, setShowSource] = useState(false);
  const sourceId = useId();

  const stopPlayback = useCallback(() => {
    if (playbackTimerRef.current !== null) {
      window.clearTimeout(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
    try {
      synthRef.current?.stop();
    } catch {
      // Ignore synth stop errors in restricted audio contexts
    }
    setIsPlaying(false);
    setIsPriming(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const container = canvasRef.current;

    if (!container || !trimmedNotation) {
      if (container) container.innerHTML = '';
      setRenderState('error');
      return;
    }

    if (new TextEncoder().encode(trimmedNotation).length > ABC_MAX_SOURCE_BYTES) {
      container.innerHTML = '';
      setRenderState('error');
      return;
    }

    setRenderState('loading');
    setAudioStatus('');

    (async () => {
      try {
        const mod = await import('abcjs');
        if (cancelled) return;
        const abcjs = ((mod as unknown as { default?: AbcJsModule }).default ??
          mod) as AbcJsModule;

        abcjsRef.current = abcjs;
        container.innerHTML = '';

        const tunes = abcjs.renderAbc(container, trimmedNotation, {
          responsive: 'resize',
          add_classes: true,
          foregroundColor: 'currentColor',
        });

        const tune = tunes?.[0] ?? null;
        if (!tune || !container.querySelector('svg')) {
          container.innerHTML = '';
          visualObjRef.current = null;
          setRenderState('error');
          return;
        }

        visualObjRef.current = tune;
        setRenderState('ready');
      } catch {
        if (!cancelled) {
          container.innerHTML = '';
          setRenderState('error');
        }
      }
    })();

    return () => {
      cancelled = true;
      stopPlayback();
      visualObjRef.current = null;
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      synthRef.current = null;
    };
  }, [trimmedNotation, stopPlayback]);

  const handleTogglePlay = useCallback(async () => {
    if (isPlaying || isPriming) {
      stopPlayback();
      return;
    }

    const abcjs = abcjsRef.current;
    const visualObj = visualObjRef.current;
    if (!abcjs || !visualObj) {
      setAudioStatus('악보 로딩 중');
      return;
    }

    const AudioContextCtor =
      typeof window !== 'undefined'
        ? window.AudioContext ||
          (
            window as unknown as {
              webkitAudioContext?: typeof AudioContext;
            }
          ).webkitAudioContext
        : undefined;

    if (!AudioContextCtor || !abcjs.synth?.supportsAudio?.()) {
      setAudioStatus('Web Audio 미지원');
      return;
    }

    setIsPriming(true);
    setAudioStatus('신스 준비 중…');

    try {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioContextCtor();
      }
      const audioContext = audioCtxRef.current;
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }

      const synth = new abcjs.synth.CreateSynth();
      synthRef.current = synth;

      await synth.init({
        audioContext,
        visualObj,
      });

      const primed = await synth.prime();
      synth.start();

      setIsPriming(false);
      setIsPlaying(true);
      setAudioStatus('재생 중');

      const durationMs =
        typeof primed?.duration === 'number' && primed.duration > 0
          ? Math.ceil(primed.duration * 1000) + 300
          : 0;

      if (durationMs > 0) {
        playbackTimerRef.current = window.setTimeout(() => {
          setIsPlaying(false);
          setAudioStatus('');
          playbackTimerRef.current = null;
        }, durationMs);
      }
    } catch {
      stopPlayback();
      setAudioStatus('오디오 재생 불가');
    }
  }, [isPlaying, isPriming, stopPlayback]);

  return (
    <figure
      className={`mds-abc-block ${className}`.trim()}
      data-abc-block="true"
      data-abc-state={renderState}
    >
      <div className="mds-media-chrome flex flex-wrap items-center justify-between gap-2 pl-3 pr-1.5 py-1 font-mono text-xs uppercase">
        <span className="inline-flex items-center gap-1.5 mds-media-caption__tag truncate py-1.5">
          <Music className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">SCORE · {displayTitle}</span>
        </span>

        <div className="inline-flex items-center gap-2 shrink-0">
          {audioStatus ? (
            <span
              className="mds-media-caption__credit text-xs normal-case"
              role="status"
              aria-live="polite"
            >
              {audioStatus}
            </span>
          ) : null}

          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={renderState !== 'ready'}
            aria-label={
              isPlaying ? '악보 재생 정지' : `${displayTitle} 신스 재생`
            }
            aria-pressed={isPlaying}
            className="mds-abc-play-btn mds-focus-ring inline-flex items-center justify-center gap-1.5 min-w-11 min-h-11 px-3 font-mono text-xs uppercase"
          >
            {isPlaying ? (
              <>
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
                <span>STOP</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>PLAY</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mds-abc-stage px-3 py-4 sm:px-5 sm:py-5">
        {renderState === 'loading' ? (
          <p className="mds-media-caption__credit font-mono text-xs m-0 py-6 text-center">
            LOADING SCORE…
          </p>
        ) : null}

        {renderState === 'error' ? (
          <p className="mds-media-blocked__desc text-xs m-0 py-4">
            ABC 악보를 렌더링하지 못했습니다. 아래 원문 표기를 확인해 주세요.
          </p>
        ) : null}

        <div
          ref={canvasRef}
          className="mds-abc-canvas w-full overflow-x-auto"
          data-abc-canvas="true"
        />
      </div>

      <figcaption className="mds-media-caption flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 font-mono text-xs">
        <span>
          <span className="mds-media-caption__tag">SCORE</span>
          {displayCaption ? (
            <>
              <span aria-hidden="true"> · </span>
              <span className="mds-media-caption__text">{displayCaption}</span>
            </>
          ) : (
            <>
              <span aria-hidden="true"> · </span>
              <span className="mds-media-caption__text">{displayTitle}</span>
            </>
          )}
        </span>

        <button
          type="button"
          onClick={() => setShowSource((prev) => !prev)}
          aria-expanded={showSource || renderState === 'error'}
          aria-controls={sourceId}
          className="mds-media-ext-link mds-focus-ring inline-flex items-center gap-1 min-h-9 px-2 font-mono text-xs uppercase"
        >
          <span>ABC</span>
          {showSource || renderState === 'error' ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </figcaption>

      {showSource || renderState === 'error' ? (
        <pre
          id={sourceId}
          className="mds-abc-source m-0 px-4 py-3 font-mono text-xs overflow-x-auto"
        >
          <code>{trimmedNotation}</code>
        </pre>
      ) : null}
    </figure>
  );
}

export const AbcNotation = AbcNotationBlock;
