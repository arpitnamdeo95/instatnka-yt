"use client";

import React from "react";

/**
 * Exact Arch Window SVG illustration matching the reference site's
 * Golden Sun + Rays + Sage Hills inside a Forest-bordered Cream Arch.
 */
export function Fallback2DHero() {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * 30 * Math.PI) / 180;
    return {
      x1: 190 + Math.cos(angle) * 62,
      y1: 175 + Math.sin(angle) * 62,
      x2: 190 + Math.cos(angle) * 82,
      y2: 175 + Math.sin(angle) * 82,
    };
  });

  return (
    <svg
      viewBox="0 0 380 460"
      className="w-full max-w-[360px] h-full drop-shadow-[10px_14px_0px_rgba(18,56,41,0.1)]"
      role="img"
      aria-label="Illustrated arch window with golden sun and sage hills"
    >
      <path
        d="M30 440 V190 C30 85 100 20 190 20 C280 20 350 85 350 190 V440 Z"
        fill="#FBF8F1"
        stroke="#123829"
        strokeWidth="3"
      />
      <clipPath id="hero-arch-clip">
        <path d="M46 426 V192 C46 98 110 36 190 36 C270 36 334 98 334 192 V426 Z" />
      </clipPath>
      <g clipPath="url(#hero-arch-clip)">
        <rect x="46" y="36" width="288" height="390" fill="#F5EFE4" />
        <path
          d="M46 210 Q190 175 334 210 V310 H46 Z"
          fill="#D96038"
          fillOpacity="0.22"
        />
        <circle cx="190" cy="175" r="52" fill="#E2A53A" />
        {rays.map((r, i) => (
          <line
            key={i}
            x1={r.x1}
            y1={r.y1}
            x2={r.x2}
            y2={r.y2}
            stroke="#E2A53A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        ))}
        {/* Sage Hills */}
        <path
          d="M46 310 Q130 250 220 295 T334 280 V426 H46 Z"
          fill="#A9C4A5"
        />
        <path
          d="M46 355 Q170 310 334 360 V426 H46 Z"
          fill="#123829"
          fillOpacity="0.14"
        />
      </g>
    </svg>
  );
}
