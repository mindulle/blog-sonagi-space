'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { sanitizeMediaSrc, type VideoAspect } from '@/lib/media-embed';

export interface MediaVideoProps {
  src: string;
  poster?: string;
  caption?: string;
  title?: string;
  loop?: boolean | 'true' | 'false';
  muted?: boolean | 'true' | 'false';
  autoPlay?: boolean | 'true' | 'false';
  aspect?: VideoAspect;
  className?: string;
}

const VIDEO_ASPECT_CLASS: Record<VideoAspect, string> = {
  '16/9': 'aspect-video mds-media-video__stage--framed',
  '4/3': 'mds-embed-ratio--4-3 mds-media-video__stage--framed',
  '16/10': 'mds-embed-ratio--16-10 mds-media-video__stage--framed',
  auto: '',
};

function toBooleanFlag(value?: boolean | 'true' | 'false'): boolean {
  return value === true || value === 'true';
}

/**
 * Editorial `<Video>` / ```` ```video ```` / `<video>` Component.
 *
 * Allows only root-relative `/...` paths or safe `https://` URLs.
 * Never forces autoplay with sound. Under `prefers-reduced-motion: reduce`,
 * automatically disables autoplay, pauses playback, and restores native controls.
 */
export function MediaVideo({
  src,
  poster,
  caption,
  title,
  loop = false,
  muted = false,
  autoPlay = false,
  aspect = '16/9',
  className = '',
}: MediaVideoProps) {
  const isLoop = toBooleanFlag(loop);
  const isMutedProp = toBooleanFlag(muted);
  const isAutoPlayProp = toBooleanFlag(autoPlay);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const safeSrc = sanitizeMediaSrc(src);
  const safePoster = poster ? sanitizeMediaSrc(poster) ?? undefined : undefined;
  const displayCaption = (caption ?? title ?? '').trim();
  const wantsAutoPlay = isLoop || (isAutoPlayProp && isMutedProp);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotionPreference = () => {
      setPrefersReducedMotion(mq.matches);
    };

    syncMotionPreference();

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', syncMotionPreference);
      return () => mq.removeEventListener('change', syncMotionPreference);
    }

    mq.addListener(syncMotionPreference);
    return () => mq.removeListener(syncMotionPreference);
  }, []);

  useEffect(() => {
    if (!wantsAutoPlay || !prefersReducedMotion) return;
    const el = videoRef.current;
    if (el && !el.paused) {
      el.pause();
    }
  }, [wantsAutoPlay, prefersReducedMotion]);

  if (!safeSrc) {
    return (
      <figure
        className={`mds-media-video mds-media-blocked ${className}`.trim()}
        data-media-video="blocked"
      >
        <div className="mds-media-chrome flex items-center justify-between gap-2 px-3 py-2 font-mono text-xs uppercase">
          <span className="inline-flex items-center gap-1.5 mds-media-caption__tag">
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            <span>VIDEO · BLOCKED</span>
          </span>
          <span className="mds-media-caption__credit">UNSAFE SOURCE</span>
        </div>
        <div className="mds-media-blocked__body px-4 py-5">
          <p className="mds-media-blocked__desc text-xs leading-relaxed m-0">
            허용된 로컬 경로 또는 HTTPS 비디오 출처가 아니어서 재생을 차단했습니다.
          </p>
        </div>
      </figure>
    );
  }

  const isSilentLoopActive = isLoop && !prefersReducedMotion;
  const effectiveAutoPlay = wantsAutoPlay && !prefersReducedMotion;
  const showControls = !isSilentLoopActive;
  const effectiveMuted = isLoop || effectiveAutoPlay ? true : isMutedProp;
  const tagLabel = isLoop ? 'MOTION' : 'VIDEO';
  const stageAspectClass = VIDEO_ASPECT_CLASS[aspect] ?? VIDEO_ASPECT_CLASS['16/9'];
  const isFramed = aspect !== 'auto';

  return (
    <figure
      className={`mds-media-video ${className}`.trim()}
      data-media-video="allowed"
      data-video-mode={isLoop ? 'motion' : 'video'}
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
    >
      <div className={`mds-media-video__stage overflow-hidden ${stageAspectClass}`.trim()}>
        <video
          ref={videoRef}
          src={safeSrc}
          poster={safePoster}
          playsInline
          preload="metadata"
          controls={showControls}
          muted={effectiveMuted}
          loop={isLoop}
          autoPlay={effectiveAutoPlay}
          aria-label={displayCaption || '임베드 비디오'}
          className={`mds-media-video__el block w-full ${isFramed ? 'h-full mds-media-video__el--framed' : 'h-auto'}`}
        />
      </div>

      {(displayCaption || (wantsAutoPlay && prefersReducedMotion)) && (
        <figcaption className="mds-media-caption flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2.5 font-mono text-xs">
          <span>
            <span className="mds-media-caption__tag">{tagLabel}</span>
            {displayCaption ? (
              <>
                <span aria-hidden="true"> · </span>
                <span className="mds-media-caption__text">{displayCaption}</span>
              </>
            ) : null}
          </span>
          {wantsAutoPlay && prefersReducedMotion ? (
            <span className="mds-media-caption__credit">
              REDUCED MOTION · PAUSED
            </span>
          ) : null}
        </figcaption>
      )}
    </figure>
  );
}

export const Video = MediaVideo;
