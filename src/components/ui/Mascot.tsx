import React from "react";

interface MascotProps {
  mood?: "happy" | "thinking" | "celebrating";
  className?: string;
}

/**
 * Original lightweight inline SVG mascot ("Kaveri" the Lamp-Bearer Elephant).
 */
export function Mascot({ mood = "happy", className = "w-20 h-20" }: MascotProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`InstantKA Mascot (${mood})`}
    >
      {/* Background Crest Halo */}
      <circle cx="60" cy="60" r="54" fill="#142341" stroke="#F5B041" strokeWidth="3" />
      {mood === "celebrating" && (
        <>
          <circle cx="24" cy="24" r="3" fill="#F5B041" />
          <circle cx="96" cy="24" r="3" fill="#E85D3F" />
          <circle cx="98" cy="86" r="2.5" fill="#0D9488" />
        </>
      )}

      {/* Ears */}
      <ellipse cx="30" cy="56" rx="16" ry="22" fill="#2A4478" stroke="#F5B041" strokeWidth="2" />
      <ellipse cx="90" cy="56" rx="16" ry="22" fill="#2A4478" stroke="#F5B041" strokeWidth="2" />

      {/* Head */}
      <circle cx="60" cy="58" r="26" fill="#3B5B99" />

      {/* Gold Forehead Crest */}
      <path d="M52 38 L60 30 L68 38 L60 44 Z" fill="#F5B041" />

      {/* Eyes */}
      {mood === "celebrating" ? (
        <>
          <path d="M46 53 Q50 48 54 53" stroke="#FFFEF7" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M66 53 Q70 48 74 53" stroke="#FFFEF7" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="50" cy="54" r="3.5" fill="#FFFEF7" />
          <circle cx="51" cy="53" r="1.5" fill="#142341" />
          <circle cx="70" cy="54" r="3.5" fill="#FFFEF7" />
          <circle cx="71" cy="53" r="1.5" fill="#142341" />
        </>
      )}

      {/* Trunk holding small brass lamp */}
      <path
        d={
          mood === "thinking"
            ? "M60 63 Q64 78 52 84"
            : "M60 63 Q60 80 72 82"
        }
        stroke="#4D71B8"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />

      {/* Brass Lamp (Nilavilakku flame) */}
      <circle cx="76" cy="80" r="5" fill="#F5B041" />
      <path d="M76 69 Q80 75 76 78 Q72 75 76 69 Z" fill="#E85D3F" />
    </svg>
  );
}
