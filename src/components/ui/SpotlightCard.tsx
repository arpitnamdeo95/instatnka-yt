"use client";

import React, { useRef, useState } from "react";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  spotlightColor?: string;
  maxTilt?: number;
}

export function SpotlightCard({
  children,
  spotlightColor = "rgba(37, 99, 235, 0.14)",
  maxTilt = 5,
  className = "",
  ...props
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 50, y: 50, active: false });
  const [tilt, setTilt] = useState("perspective(1000px) rotateX(0deg) rotateY(0deg)");

  if (maxTilt <= 0) {
    return (
      <div className={`relative overflow-hidden ${className}`} {...props}>
        <div className="relative z-10 h-full">{children}</div>
      </div>
    );
  }

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width;
    const py = y / rect.height;
    setCoords({ x, y, active: true });
    const ry = (px - 0.5) * (maxTilt * 2);
    const rx = (0.5 - py) * (maxTilt * 2);
    setTilt(
      `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`
    );
  };

  const handleLeave = () => {
    setCoords((c) => ({ ...c, active: false }));
    setTilt("perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)");
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: tilt,
        transition: "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`relative overflow-hidden will-change-transform ${className}`}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${coords.x}px ${coords.y}px, ${spotlightColor}, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
