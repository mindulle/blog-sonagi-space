/**
 * Editorial Media & Embed URL Normalizer and Strict Allowlist.
 *
 * Security & public-hygiene policy:
 * - Embeds MUST use HTTPS and match the explicit public allowlist.
 * - Private/retired surfaces (`*.lab.sonagi.space`, `code.sonagi.space`,
 *   `play.sonagi.space`, `ide.sonagi.space`) and dangerous protocols
 *   (`http:`, `javascript:`, `data:`, `blob:`) are strictly rejected.
 */

export type EmbedBlockReason =
  | 'invalid-url'
  | 'insecure-protocol'
  | 'blocked-host'
  | 'untrusted-host'
  | 'invalid-youtube-id';

export type ResolvedEmbed =
  | {
      allowed: true;
      embedUrl: string;
      openUrl: string;
      provider: string;
      host: string;
    }
  | {
      allowed: false;
      reason: EmbedBlockReason;
      host?: string;
    };

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{6,20}$/;

const BLOCKED_EXACT_HOSTS = new Set([
  'lab.sonagi.space',
  'code.sonagi.space',
  'play.sonagi.space',
  'ide.sonagi.space',
]);

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

const CODESANDBOX_HOSTS = new Set(['codesandbox.io', 'www.codesandbox.io']);
const STACKBLITZ_HOSTS = new Set(['stackblitz.com', 'www.stackblitz.com']);
const PUBLIC_SONAGI_EMBED_HOSTS = new Set([
  'atelier.sonagi.space',
  'design.sonagi.space',
  'check.sonagi.space',
]);

export function isBlockedMediaHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (!host) return true;
  if (BLOCKED_EXACT_HOSTS.has(host)) return true;
  if (host.endsWith('.lab.sonagi.space')) return true;
  if (host.endsWith('.code.sonagi.space')) return true;
  if (host.endsWith('.play.sonagi.space')) return true;
  if (host.endsWith('.ide.sonagi.space')) return true;
  return false;
}

function extractYouTubeId(parsed: URL): string | null {
  const host = parsed.hostname.toLowerCase();
  const segments = parsed.pathname.split('/').filter(Boolean);

  let candidate: string | null = null;

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    candidate = segments[0] ?? null;
  } else if (segments[0] === 'watch') {
    candidate = parsed.searchParams.get('v');
  } else if (
    (segments[0] === 'shorts' || segments[0] === 'embed') &&
    segments[1]
  ) {
    candidate = segments[1];
  }

  if (!candidate || !YOUTUBE_ID_RE.test(candidate)) {
    return null;
  }
  return candidate;
}

function isAllowedCsbAppHost(host: string): boolean {
  if (!host.endsWith('.csb.app')) return false;
  const sub = host.slice(0, -'.csb.app'.length);
  return sub.length > 0 && /^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/.test(sub);
}

/**
 * Validates and normalizes an external embed URL against the strict allowlist.
 * Never returns `allowed: true` for untrusted, insecure, or blocked hosts.
 */
export function resolveEmbedUrl(rawUrl: string): ResolvedEmbed {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { allowed: false, reason: 'invalid-url' };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { allowed: false, reason: 'invalid-url' };
  }

  if (parsed.protocol !== 'https:') {
    return { allowed: false, reason: 'insecure-protocol' };
  }

  if (parsed.username || parsed.password) {
    return { allowed: false, reason: 'invalid-url' };
  }

  const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
  if (!host) {
    return { allowed: false, reason: 'invalid-url' };
  }

  if (isBlockedMediaHost(host)) {
    return { allowed: false, reason: 'blocked-host', host };
  }

  // 1. YouTube -> privacy-enhanced youtube-nocookie.com/embed/<ID>?rel=0
  if (YOUTUBE_HOSTS.has(host)) {
    const videoId = extractYouTubeId(parsed);
    if (!videoId) {
      return { allowed: false, reason: 'invalid-youtube-id', host };
    }
    return {
      allowed: true,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
      openUrl: `https://www.youtube.com/watch?v=${videoId}`,
      provider: 'YOUTUBE',
      host: 'www.youtube-nocookie.com',
    };
  }

  // 2. CodeSandbox (`codesandbox.io`, `*.csb.app`)
  if (CODESANDBOX_HOSTS.has(host) || isAllowedCsbAppHost(host)) {
    return {
      allowed: true,
      embedUrl: parsed.toString(),
      openUrl: parsed.toString(),
      provider: 'CODESANDBOX',
      host,
    };
  }

  // 3. StackBlitz (`stackblitz.com`)
  if (STACKBLITZ_HOSTS.has(host)) {
    return {
      allowed: true,
      embedUrl: parsed.toString(),
      openUrl: parsed.toString(),
      provider: 'STACKBLITZ',
      host,
    };
  }

  // 4. Sonagi Draw (`draw.sonagi.space`) — ensure `embed=1` query param
  if (host === 'draw.sonagi.space') {
    const normalized = new URL(parsed.toString());
    if (!normalized.searchParams.has('embed')) {
      normalized.searchParams.set('embed', '1');
    }
    return {
      allowed: true,
      embedUrl: normalized.toString(),
      openUrl: parsed.toString(),
      provider: 'DRAW.SONAGI.SPACE',
      host,
    };
  }

  // 5. GitHub Pages (`mindulle.github.io`)
  if (host === 'mindulle.github.io') {
    return {
      allowed: true,
      embedUrl: parsed.toString(),
      openUrl: parsed.toString(),
      provider: 'MINDULLE.GITHUB.IO',
      host,
    };
  }

  // 6. Public Sonagi editorial surfaces
  if (PUBLIC_SONAGI_EMBED_HOSTS.has(host)) {
    return {
      allowed: true,
      embedUrl: parsed.toString(),
      openUrl: parsed.toString(),
      provider: host.toUpperCase(),
      host,
    };
  }

  return { allowed: false, reason: 'untrusted-host', host };
}

/**
 * Validates a media asset source (`<Video>` / `<Figure>`).
 * Allows root-relative `/...` paths (excluding protocol-relative `//...`)
 * and `https://` URLs whose hosts are not on the strict blocklist.
 */
export function sanitizeMediaSrc(rawSrc?: string | null): string | null {
  if (typeof rawSrc !== 'string') return null;
  const trimmed = rawSrc.trim();
  if (!trimmed) return null;

  // Reject control characters or backslashes
  if (/[\u0000-\u001f\u007f\\]/.test(trimmed)) return null;

  // Root-relative local asset (e.g. `/case-study/study-projects.png`)
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return null;
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  if (isBlockedMediaHost(parsed.hostname)) return null;

  return parsed.toString();
}
