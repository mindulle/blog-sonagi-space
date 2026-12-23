import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

/**
 * Mindulle Canonical Favicon 32 — Option 1: THE SINGLE SEED
 * Mirrors mindulle/mindulle-brand assets/svg/favicons/favicon-32.svg
 * (Optically thickened 3-element core for razor-sharp 32px tab legibility)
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
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 1. Outer Open Arc (Parachute Canopy) */}
        <path
          d="M 5.5 11.2 A 11.5 11.5 0 0 1 26.5 11.2"
          stroke="#161616"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* 2. Architectural Vertical Stem */}
        <line
          x1="16"
          y1="8.8"
          x2="16"
          y2="21.2"
          stroke="#161616"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* 3. Burnished Amber Seed Dot */}
        <circle cx="16" cy="26.5" r="2.8" fill="#B4690E" />
      </svg>
    </div>,
    {
      ...size,
    }
  );
}
