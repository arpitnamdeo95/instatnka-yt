"use client";

import React, { useState } from "react";

export interface RadarAxis {
  label: string;
  value: number; // 0 to 100
  detail?: string;
}

interface RadarMastery3DProps {
  axes: RadarAxis[];
}

export function RadarMastery3D({ axes }: RadarMastery3DProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const count = Math.max(3, axes.length);
  const cx = 160;
  const cy = 140;
  const maxR = 88;

  const getPoint = (index: number, pct: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (Math.max(12, Math.min(100, pct)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const getLabelPoint = (index: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = maxR + 28;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const polygonPoints = axes
    .map((axis, idx) => {
      const pt = getPoint(idx, axis.value);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(" ");

  const rings = [25, 50, 75, 100];

  return (
    <div
      className="relative flex flex-col items-center justify-center select-none"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ rx: -py * 14, ry: px * 14 });
      }}
      onMouseLeave={() => {
        setTilt({ rx: 0, ry: 0 });
        setHoveredIdx(null);
      }}
    >
      {/* Floating 3D Perspective Stage */}
      <div
        style={{
          transform: `perspective(900px) rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg)`,
          transition: "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
          transformStyle: "preserve-3d",
        }}
        className="relative w-full max-w-[330px]"
      >
        {/* Ambient 3D Cobalt Glow Behind Mesh */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-36 w-36 rounded-full bg-[#14382C]/25 blur-3xl"
        />

        <svg viewBox="0 0 320 280" className="w-full h-auto overflow-visible relative z-10">
          <defs>
            <radialGradient id="cobaltPlasma" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#0052FF" stopOpacity="0.95" />
              <stop offset="52%" stopColor="#A54B22" stopOpacity="0.62" />
              <stop offset="85%" stopColor="#60A5FA" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.06" />
            </radialGradient>
            <filter id="blueGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Concentric Hexagonal Grid Rings */}
          {rings.map((rPct) => {
            const pts = Array.from({ length: count })
              .map((_, i) => {
                const pt = getPoint(i, rPct);
                return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
              })
              .join(" ");
            return (
              <polygon
                key={rPct}
                points={pts}
                fill="none"
                stroke="currentColor"
                className="text-slate-300/70 dark:text-white/15"
                strokeWidth={rPct === 100 ? "1.1" : "0.75"}
              />
            );
          })}

          {/* Axis Spokes + Arrows */}
          {axes.map((_, i) => {
            const end = getPoint(i, 106);
            return (
              <line
                key={i}
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke="#3B82F6"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
            );
          })}

          {/* Glowing 3D Data Polygon */}
          <polygon
            points={polygonPoints}
            fill="url(#cobaltPlasma)"
            stroke="#8C3E1B"
            strokeWidth="2"
            strokeLinejoin="round"
            filter="url(#blueGlow)"
            className="transition-all duration-500"
          />

          {/* Interactive Vertices */}
          {axes.map((axis, i) => {
            const pt = getPoint(i, axis.value);
            const active = hoveredIdx === i;
            return (
              <g
                key={axis.label}
                onMouseEnter={() => setHoveredIdx(i)}
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 6.5 : 4}
                  fill="#8C3E1B"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  className="transition-all duration-150"
                />
                {active && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="11"
                    fill="#3B82F6"
                    fillOpacity="0.22"
                  />
                )}
              </g>
            );
          })}

          {/* Axis Labels */}
          {axes.map((axis, i) => {
            const lp = getLabelPoint(i);
            const active = hoveredIdx === i;
            return (
              <text
                key={`lbl-${axis.label}`}
                x={lp.x}
                y={lp.y}
                textAnchor="middle"
                dominantBaseline="middle"
                onMouseEnter={() => setHoveredIdx(i)}
                className={`text-[11px] font-medium cursor-pointer transition-colors ${
                  active
                    ? "fill-blue-600 font-bold"
                    : "fill-slate-600 dark:fill-slate-300"
                }`}
              >
                {axis.label}
              </text>
            );
          })}
        </svg>

        {/* Live Floating Hover Pill */}
        {hoveredIdx !== null && axes[hoveredIdx] && (
          <div className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#181A1F] text-white px-3.5 py-1 text-[11px] font-semibold shadow-lg whitespace-nowrap flex items-center gap-1.5 z-20">
            <span className="h-2 w-2 rounded-full bg-blue-400" />
            <span>{axes[hoveredIdx].label}:</span>
            <span className="text-[#E6A63A] font-mono">{axes[hoveredIdx].value}%</span>
            {axes[hoveredIdx].detail && (
              <span className="text-white/60">• {axes[hoveredIdx].detail}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
