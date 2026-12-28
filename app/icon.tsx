import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

/**
 * Mindulle Canonical Warm-Cotton Paper Tile Favicon — Layer 1 Public Surfaces (ED. 06)
 * Unified with public/favicon.svg for 100% legibility on light and dark browser tabs.
 */
export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'transparent',
      }}
    >
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="2" y="2" width="60" height="60" rx="14" fill="#FBF9F5" />
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="13"
          stroke="#161616"
          strokeOpacity="0.82"
          strokeWidth="2.4"
        />
        <path
          d="M 16.5 23.5 A 17 17 0 0 1 47.5 23.5"
          stroke="#161616"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <line
          x1="32"
          y1="19"
          x2="32"
          y2="44"
          stroke="#161616"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="32" cy="51" r="4.2" fill="#D97706" />
      </svg>
    </div>,
    {
      ...size,
    }
  );
}
