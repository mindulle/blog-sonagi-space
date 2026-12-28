import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

/**
 * Mindulle Canonical Dark-Ink Tile Favicon — THE SINGLE SEED (ED. 06)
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
        <rect x="2" y="2" width="60" height="60" rx="14" fill="#111318" />
        <rect
          x="2.75"
          y="2.75"
          width="58.5"
          height="58.5"
          rx="13.25"
          stroke="#F5F0E6"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
        <path
          d="M 16.5 23 A 17 17 0 0 1 47.5 23"
          stroke="#F5F0E6"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <line
          x1="32"
          y1="18.5"
          x2="32"
          y2="44.5"
          stroke="#F5F0E6"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="32" cy="51.5" r="4.2" fill="#FFC852" />
      </svg>
    </div>,
    {
      ...size,
    }
  );
}
