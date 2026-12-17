"use client";

import React from "react";

export type AvatarId =
  | "male-1"
  | "male-2"
  | "male-3"
  | "male-4"
  | "female-1"
  | "female-2"
  | "female-3"
  | "female-4";

export interface AvatarOption {
  id: AvatarId;
  label: string;
  gender: "male" | "female";
  bg: string;
  ring: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  // 4 Male Avatars
  { id: "male-1", label: "Scholar", gender: "male", bg: "#DCECE2", ring: "#14382C" },
  { id: "male-2", label: "Achiever", gender: "male", bg: "#F5E4C3", ring: "#A54B22" },
  { id: "male-3", label: "Explorer", gender: "male", bg: "#D8E5F2", ring: "#1E40AF" },
  { id: "male-4", label: "Leader", gender: "male", bg: "#EFE1D1", ring: "#9A3412" },
  // 4 Female Avatars
  { id: "female-1", label: "Topper", gender: "female", bg: "#F7DFD4", ring: "#A54B22" },
  { id: "female-2", label: "Mentor", gender: "female", bg: "#DCECE2", ring: "#14382C" },
  { id: "female-3", label: "Dreamer", gender: "female", bg: "#EAE2F8", ring: "#5B21B6" },
  { id: "female-4", label: "Star", gender: "female", bg: "#F9ECCB", ring: "#B45309" },
];

export function isValidAvatarId(val: unknown): val is AvatarId {
  return typeof val === "string" && AVATAR_OPTIONS.some((a) => a.id === val);
}

export function AvatarArtwork({
  avatarId,
  className = "h-10 w-10",
}: {
  avatarId: AvatarId;
  className?: string;
}) {
  const opt = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} rounded-full shrink-0 select-none`}
      aria-label={opt.label}
    >
      <circle cx="32" cy="32" r="32" fill={opt.bg} />

      {/* MALE 1: Scholar with glasses & deep forest collar */}
      {avatarId === "male-1" && (
        <>
          <path d="M12 64c2-13 10-19 20-19s18 6 20 19" fill="#14382C" />
          <path d="M26 45l6 7 6-7" fill="#F6F0E3" />
          <circle cx="32" cy="29" r="13" fill="#E6B89C" />
          <path d="M19 26c1-10 7-14 13-14 8 0 13 5 13 14-3-4-7-6-13-6s-10 2-13 6z" fill="#1E293B" />
          <rect x="22" y="27" width="8" height="6" rx="2" fill="none" stroke="#14382C" strokeWidth="1.8" />
          <rect x="34" y="27" width="8" height="6" rx="2" fill="none" stroke="#14382C" strokeWidth="1.8" />
          <line x1="30" y1="30" x2="34" y2="30" stroke="#14382C" strokeWidth="1.8" />
          <circle cx="26" cy="30" r="1.4" fill="#14382C" />
          <circle cx="38" cy="30" r="1.4" fill="#14382C" />
          <path d="M28 36c2 2 6 2 8 0" fill="none" stroke="#8C4A2F" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}

      {/* MALE 2: Achiever with terracotta jacket & neat fade */}
      {avatarId === "male-2" && (
        <>
          <path d="M12 64c2-13 10-19 20-19s18 6 20 19" fill="#A54B22" />
          <path d="M27 45h10v19H27z" fill="#F6F0E3" />
          <circle cx="32" cy="29" r="13" fill="#D9A077" />
          <path d="M19 25c0-9 6-14 13-14s13 5 13 14c-3-3-8-4-13-4s-10 1-13 4z" fill="#231F20" />
          <circle cx="27" cy="29" r="1.6" fill="#1E293B" />
          <circle cx="37" cy="29" r="1.6" fill="#1E293B" />
          <path d="M27 36c2.5 2.5 7.5 2.5 10 0" fill="none" stroke="#7C3F23" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}

      {/* MALE 3: Explorer with sporty cap & hoodie */}
      {avatarId === "male-3" && (
        <>
          <path d="M12 64c2-13 10-19 20-19s18 6 20 19" fill="#1E3A5F" />
          <circle cx="32" cy="30" r="12.5" fill="#EAC09E" />
          <path d="M18 25c2-9 8-13 14-13s12 4 14 13H18z" fill="#14382C" />
          <path d="M18 24h30c1 0 2 1 1 2H18v-2z" fill="#E6A63A" />
          <circle cx="27" cy="30" r="1.6" fill="#1E293B" />
          <circle cx="37" cy="30" r="1.6" fill="#1E293B" />
          <path d="M28 36c2 2 6 2 8 0" fill="none" stroke="#8C4A2F" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}

      {/* MALE 4: Leader with beard & warm gold kurta */}
      {avatarId === "male-4" && (
        <>
          <path d="M12 64c2-13 10-19 20-19s18 6 20 19" fill="#B45309" />
          <path d="M30 45h4v12h-4z" fill="#E6A63A" />
          <circle cx="32" cy="29" r="13" fill="#C98F68" />
          <path d="M19 26c1-9 6-14 13-14s12 5 13 14c-4-4-8-5-13-5s-9 1-13 5z" fill="#1C1917" />
          <path d="M21 33c1 7 6 10 11 10s10-3 11-10c-3 3-7 4-11 4s-8-1-11-4z" fill="#1C1917" />
          <circle cx="27" cy="29" r="1.5" fill="#1C1917" />
          <circle cx="37" cy="29" r="1.5" fill="#1C1917" />
          <path d="M28 35c2 1.8 6 1.8 8 0" fill="none" stroke="#F6F0E3" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}

      {/* FEMALE 1: Topper with bun, bindi & terracotta top */}
      {avatarId === "female-1" && (
        <>
          <circle cx="32" cy="13" r="6" fill="#1F1A17" />
          <path d="M12 64c2-13 10-19 20-19s18 6 20 19" fill="#A54B22" />
          <path d="M20 28c0-10 5-15 12-15s12 5 12 15v10H20V28z" fill="#1F1A17" />
          <circle cx="32" cy="30" r="12" fill="#E6B89C" />
          <path d="M20 27c4-6 10-8 12-8s8 2 12 8c-4-3-8-4-12-4s-8 1-12 4z" fill="#1F1A17" />
          <circle cx="32" cy="26" r="1.2" fill="#A54B22" />
          <circle cx="27" cy="30" r="1.5" fill="#1E293B" />
          <circle cx="37" cy="30" r="1.5" fill="#1E293B" />
          <path d="M28 36c2 2 6 2 8 0" fill="none" stroke="#9A3412" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}

      {/* FEMALE 2: Mentor with glasses & emerald top */}
      {avatarId === "female-2" && (
        <>
          <path d="M12 64c2-13 10-19 20-19s18 6 20 19" fill="#14382C" />
          <path d="M18 30c0-11 6-17 14-17s14 6 14 17v12H18V30z" fill="#292524" />
          <circle cx="32" cy="30" r="12" fill="#DCAA86" />
          <path d="M20 26c3-5 8-7 12-7s9 2 12 7c-4-2-8-3-12-3s-8 1-12 3z" fill="#292524" />
          <circle cx="27" cy="30" r="4" fill="none" stroke="#E6A63A" strokeWidth="1.6" />
          <circle cx="37" cy="30" r="4" fill="none" stroke="#E6A63A" strokeWidth="1.6" />
          <line x1="31" y1="30" x2="33" y2="30" stroke="#E6A63A" strokeWidth="1.6" />
          <circle cx="27" cy="30" r="1.3" fill="#1E293B" />
          <circle cx="37" cy="30" r="1.3" fill="#1E293B" />
          <path d="M28 36c2 2 6 2 8 0" fill="none" stroke="#8C4A2F" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}

      {/* FEMALE 3: Dreamer with wavy hair & violet cardigan */}
      {avatarId === "female-3" && (
        <>
          <path d="M12 64c2-13 10-19 20-19s18 6 20 19" fill="#5B21B6" />
          <path d="M17 31c0-12 7-18 15-18s15 6 15 18c0 7-2 12-4 15H21c-2-3-4-8-4-15z" fill="#3B2314" />
          <circle cx="32" cy="30" r="12" fill="#F0C6A8" />
          <path d="M20 26c4-6 9-7 12-7s8 1 12 7c-5-2-9-3-12-3s-7 1-12 3z" fill="#3B2314" />
          <circle cx="27" cy="30" r="1.5" fill="#1E293B" />
          <circle cx="37" cy="30" r="1.5" fill="#1E293B" />
          <path d="M28 36c2 2.2 6 2.2 8 0" fill="none" stroke="#9D174D" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}

      {/* FEMALE 4: Star with side ponytail & warm gold top */}
      {avatarId === "female-4" && (
        <>
          <circle cx="46" cy="24" r="6" fill="#1C1917" />
          <path d="M12 64c2-13 10-19 20-19s18 6 20 19" fill="#D97706" />
          <path d="M19 28c0-10 6-15 13-15s13 5 13 15v8H19v-8z" fill="#1C1917" />
          <circle cx="32" cy="30" r="12" fill="#D49B74" />
          <path d="M20 26c4-5 8-7 12-7s8 2 12 7c-4-2-8-3-12-3s-8 1-12 3z" fill="#1C1917" />
          <circle cx="27" cy="30" r="1.5" fill="#1C1917" />
          <circle cx="37" cy="30" r="1.5" fill="#1C1917" />
          <circle cx="32" cy="25.5" r="1.1" fill="#E6A63A" />
          <path d="M28 36c2 2 6 2 8 0" fill="none" stroke="#7C2D12" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
