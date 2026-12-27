import React from 'react';

/**
 * Desktop-only (>= 1280px, completely hidden on < 1280px) quiet Vienna Secession
 * × Mindulle vertical editorial marginalia for standalone articles.
 *
 * Positioned cleanly in the LEFT outer margin ONLY (`data-standalone-backdrop="left"`)
 * to balance the Right Sticky Rail without overlapping the 720px center prose column.
 * Intentionally lighter (13% DAY / 11% NIGHT) than the Special Issue bookplates so
 * serialized monographs remain the grand flagship.
 */
export function StandaloneMarginBackdrop() {
  return (
    <div
      data-standalone-backdrop="left"
      aria-hidden="true"
      className="mds-standalone-backdrop"
    >
      <div className="mds-standalone-backdrop__wing">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 220 720"
          preserveAspectRatio="xMinYMid meet"
          fill="none"
          aria-hidden="true"
          className="mds-standalone-backdrop__svg"
        >
          {/* Architectural Vienna Secession double vertical hairlines (left frame) */}
          <g
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="22" y1="42" x2="22" y2="678" strokeWidth="1.25" />
            <line x1="30" y1="58" x2="30" y2="662" strokeWidth="0.75" />

            {/* Top stepped Secession corner bracket */}
            <path d="M 14 42 H 46 V 54" strokeWidth="1.1" />
            <path d="M 30 58 H 56" strokeWidth="0.75" />
            <rect
              x="20"
              y="32"
              width="4"
              height="4"
              fill="currentColor"
              stroke="none"
            />
            <circle cx="38" cy="48" r="1.5" fill="currentColor" stroke="none" />

            {/* Bottom stepped Secession corner bracket */}
            <path d="M 14 678 H 46 V 666" strokeWidth="1.1" />
            <path d="M 30 662 H 56" strokeWidth="0.75" />
            <rect
              x="20"
              y="684"
              width="4"
              height="4"
              fill="currentColor"
              stroke="none"
            />
            <circle cx="38" cy="672" r="1.5" fill="currentColor" stroke="none" />

            {/* Central axial stem interrupted cleanly by the medallion */}
            <line x1="84" y1="86" x2="84" y2="280" strokeWidth="0.9" />
            <line x1="84" y1="440" x2="84" y2="634" strokeWidth="0.9" />

            {/* Golden-interval Secession horizontal cross-ticks */}
            <line x1="74" y1="184" x2="94" y2="184" strokeWidth="0.8" />
            <line x1="78" y1="234" x2="90" y2="234" strokeWidth="0.7" />
            <line x1="78" y1="486" x2="90" y2="486" strokeWidth="0.7" />
            <line x1="74" y1="536" x2="94" y2="536" strokeWidth="0.8" />

            {/* Subtle horizontal ties to outer double hairline */}
            <line
              x1="30"
              y1="184"
              x2="66"
              y2="184"
              strokeWidth="0.6"
              strokeDasharray="2 4"
            />
            <line
              x1="30"
              y1="536"
              x2="66"
              y2="536"
              strokeWidth="0.6"
              strokeDasharray="2 4"
            />
          </g>

          {/* Restrained Art Nouveau organic S-curve stem flourish — TOP */}
          <g
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Primary whiplash S-curve rising into curling bud */}
            <path
              d="M 84 184 C 84 152, 54 146, 54 114 C 54 84, 84 68, 110 74 C 126 78, 134 92, 124 104 C 116 114, 102 110, 104 98"
              strokeWidth="1.2"
            />
            {/* Secondary echo hairline curve */}
            <path
              d="M 84 170 C 66 154, 62 132, 66 112 C 70 92, 92 80, 112 84"
              strokeWidth="0.7"
              opacity="0.75"
            />
            {/* Counter-sweeping delicate botanical leaf & tendril */}
            <path
              d="M 84 152 C 106 144, 130 130, 146 110"
              strokeWidth="0.85"
            />
            <path
              d="M 102 142 C 118 144, 132 138, 142 126"
              strokeWidth="0.65"
              opacity="0.7"
            />
            {/* Crown seed dot & terminal finials */}
            <circle cx="84" cy="70" r="2.2" fill="currentColor" stroke="none" />
            <circle cx="84" cy="56" r="1.2" fill="currentColor" stroke="none" />
            <circle
              cx="148"
              cy="108"
              r="1.4"
              fill="currentColor"
              stroke="none"
            />
          </g>

          {/* Restrained Art Nouveau organic S-curve stem flourish — BOTTOM */}
          <g
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Inverted whiplash S-curve descending into rooted scroll */}
            <path
              d="M 84 536 C 84 568, 54 574, 54 606 C 54 636, 84 652, 110 646 C 126 642, 134 628, 124 616 C 116 606, 102 610, 104 622"
              strokeWidth="1.2"
            />
            {/* Secondary echo hairline curve */}
            <path
              d="M 84 550 C 66 566, 62 588, 66 608 C 70 628, 92 640, 112 636"
              strokeWidth="0.7"
              opacity="0.75"
            />
            {/* Counter-sweeping delicate botanical leaf & tendril */}
            <path
              d="M 84 568 C 106 576, 130 590, 146 610"
              strokeWidth="0.85"
            />
            <path
              d="M 102 578 C 118 576, 132 582, 142 594"
              strokeWidth="0.65"
              opacity="0.7"
            />
            {/* Rooted seed dots & terminal finials */}
            <circle
              cx="84"
              cy="650"
              r="2.2"
              fill="currentColor"
              stroke="none"
            />
            <circle
              cx="84"
              cy="664"
              r="1.2"
              fill="currentColor"
              stroke="none"
            />
            <circle
              cx="148"
              cy="612"
              r="1.4"
              fill="currentColor"
              stroke="none"
            />
          </g>

          {/* Central Geometric Single-Seed Medallion + Dotted Orbital Ring */}
          <g
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Outer dotted orbital ring */}
            <circle
              cx="84"
              cy="360"
              r="64"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
            {/* Cardinal orbital compass ticks */}
            <line x1="84" y1="286" x2="84" y2="296" strokeWidth="1" />
            <line x1="84" y1="424" x2="84" y2="434" strokeWidth="1" />
            <line x1="12" y1="360" x2="20" y2="360" strokeWidth="1" />
            <line x1="148" y1="360" x2="162" y2="360" strokeWidth="0.9" />

            {/* Diagonal orbital micro-studs (45 deg) */}
            <circle
              cx="39"
              cy="315"
              r="1.4"
              fill="currentColor"
              stroke="none"
            />
            <circle
              cx="129"
              cy="315"
              r="1.4"
              fill="currentColor"
              stroke="none"
            />
            <circle
              cx="39"
              cy="405"
              r="1.4"
              fill="currentColor"
              stroke="none"
            />
            <circle
              cx="129"
              cy="405"
              r="1.4"
              fill="currentColor"
              stroke="none"
            />

            {/* Inscribed Vienna Secession diamond hairline */}
            <polygon
              points="84,306 138,360 84,414 30,360"
              strokeWidth="0.65"
              opacity="0.55"
            />

            {/* Secondary orbital hairline ring */}
            <circle cx="84" cy="360" r="46" strokeWidth="0.8" opacity="0.85" />

            {/* Inner medallion frame */}
            <circle cx="84" cy="360" r="30" strokeWidth="1.25" />

            {/* Subtle Art Nouveau flanking bract curves around medallion */}
            <path
              d="M 46 332 C 36 346, 36 374, 46 388"
              strokeWidth="0.9"
              opacity="0.75"
            />
            <path
              d="M 122 332 C 132 346, 132 374, 122 388"
              strokeWidth="0.9"
              opacity="0.75"
            />

            {/* Mindulle Option 1 — Quiet Single Seed Emblem */}
            {/* Outer parachute canopy arc */}
            <path d="M 69 351 A 17 17 0 0 1 99 351" strokeWidth="1.5" />
            {/* Inner echo canopy arc */}
            <path
              d="M 75 357 A 10 10 0 0 1 93 357"
              strokeWidth="0.95"
              opacity="0.65"
            />
            {/* Delicate radiating pappus filaments */}
            <line x1="84" y1="346" x2="77" y2="339" strokeWidth="0.7" />
            <line x1="84" y1="346" x2="91" y2="339" strokeWidth="0.7" />
            {/* Architectural vertical seed stem */}
            <line x1="84" y1="344" x2="84" y2="373" strokeWidth="1.4" />
            {/* Monochrome achene seed dot */}
            <circle
              cx="84"
              cy="379"
              r="2.4"
              fill="currentColor"
              stroke="none"
            />
          </g>

          {/* Rightward fading architectural guide rule for smooth horizontal mask feathering */}
          <g stroke="currentColor" strokeLinecap="round" opacity="0.65">
            <line
              x1="164"
              y1="146"
              x2="164"
              y2="574"
              strokeWidth="0.65"
              strokeDasharray="1 5"
            />
            <path d="M 156 146 H 176" strokeWidth="0.65" />
            <path d="M 156 574 H 176" strokeWidth="0.65" />
            <circle
              cx="164"
              cy="360"
              r="1.5"
              fill="currentColor"
              stroke="none"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
