import React from 'react';
import { ArrowUpRight, ShieldAlert } from 'lucide-react';
import { resolveEmbedUrl, type EmbedBlockReason } from '@/lib/media-embed';

export type EmbedAspect = '16/9' | '4/3' | '16/10' | 'tall';

export interface MediaEmbedProps {
  url: string;
  title: string;
  caption?: string;
  aspect?: EmbedAspect;
  className?: string;
}

const ASPECT_CLASS: Record<EmbedAspect, string> = {
  '16/9': 'aspect-video',
  '4/3': 'mds-embed-ratio--4-3',
  '16/10': 'mds-embed-ratio--16-10',
  tall: 'mds-embed-ratio--tall',
};

const BLOCK_REASON_LABEL: Record<EmbedBlockReason, string> = {
  'invalid-url': 'INVALID URL',
  'insecure-protocol': 'HTTPS REQUIRED',
  'blocked-host': 'RESTRICTED SURFACE',
  'untrusted-host': 'UNTRUSTED HOST',
  'invalid-youtube-id': 'INVALID VIDEO ID',
};

/**
 * Responsive, Allowlisted Editorial Embed Component (`<Embed>`).
 *
 * Strictly validates URLs via `resolveEmbedUrl` before mounting any `<iframe>`.
 * Untrusted, non-HTTPS, or restricted-surface URLs render a safe static
 * fallback card without ever mounting an `<iframe>`.
 */
export function MediaEmbed({
  url,
  title,
  caption,
  aspect = '16/9',
  className = '',
}: MediaEmbedProps) {
  const resolved = resolveEmbedUrl(url);
  const displayCaption = (caption ?? title ?? '').trim();

  if (!resolved.allowed) {
    const reasonLabel = BLOCK_REASON_LABEL[resolved.reason];
    return (
      <figure
        className={`mds-media-embed mds-media-blocked ${className}`.trim()}
        data-media-embed="blocked"
        data-embed-reason={resolved.reason}
      >
        <div className="mds-media-chrome flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-xs uppercase">
          <span className="inline-flex items-center gap-1.5 mds-media-caption__tag">
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            <span>EMBED · BLOCKED</span>
          </span>
          <span className="mds-media-caption__credit">{reasonLabel}</span>
        </div>

        <div className="mds-media-blocked__body px-4 py-5">
          <p className="mds-media-blocked__title text-sm font-medium m-0 mb-1.5">
            {title || '외부 임베드가 차단되었습니다'}
          </p>
          <p className="mds-media-blocked__desc text-xs leading-relaxed m-0">
            허용된 공개 임베드 출처(HTTPS)가 아니어서 보안 및 공개 위생 정책에
            따라 프레임을 마운트하지 않았습니다.
          </p>
        </div>

        {displayCaption ? (
          <figcaption className="mds-media-caption flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2.5 font-mono text-xs">
            <span>
              <span className="mds-media-caption__tag">EMBED</span>
              <span aria-hidden="true"> · </span>
              <span className="mds-media-caption__text">{displayCaption}</span>
            </span>
          </figcaption>
        ) : null}
      </figure>
    );
  }

  const ratioClass = ASPECT_CLASS[aspect] ?? ASPECT_CLASS['16/9'];

  return (
    <figure
      className={`mds-media-embed ${className}`.trim()}
      data-media-embed="allowed"
      data-embed-provider={resolved.provider}
    >
      <div className="mds-media-chrome flex items-center justify-between gap-2 pl-3 pr-1 font-mono text-xs uppercase">
        <span className="mds-media-caption__tag truncate py-2">
          EMBED · {resolved.provider}
        </span>
        <a
          href={resolved.openUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mds-media-ext-link mds-focus-ring inline-flex items-center gap-1 shrink-0 min-h-11 px-2.5 font-mono text-xs"
        >
          <span>새 탭에서 열기</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className={`mds-embed-stage relative w-full overflow-hidden ${ratioClass}`}>
        <iframe
          src={resolved.embedUrl}
          title={title}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="mds-embed-iframe block w-full h-full border-0"
        />
      </div>

      {displayCaption ? (
        <figcaption className="mds-media-caption flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2.5 font-mono text-xs">
          <span>
            <span className="mds-media-caption__tag">EMBED</span>
            <span aria-hidden="true"> · </span>
            <span className="mds-media-caption__text">{displayCaption}</span>
          </span>
        </figcaption>
      ) : null}
    </figure>
  );
}

export const Embed = MediaEmbed;
