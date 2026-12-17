"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Save, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import {
  AVATAR_OPTIONS,
  AvatarArtwork,
  type AvatarId,
} from "@/components/ui/UserAvatar";

export function ProfileAvatarCard() {
  const { user, updateUserProfile } = useAuth();
  const [username, setUsername] = useState(user?.name || "");
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarId>(user?.avatarId || "male-1");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setUsername(user.name);
      if (user.avatarId) setSelectedAvatar(user.avatarId);
    }
  }, [user]);

  const maleAvatars = AVATAR_OPTIONS.filter((a) => a.gender === "male");
  const femaleAvatars = AVATAR_OPTIONS.filter((a) => a.gender === "female");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const cleaned = username.trim().replace(/\s+/g, " ");
    if (cleaned.length < 2 || cleaned.length > 24) {
      setStatus({ tone: "err", text: "Username must be between 2 and 24 characters." });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      await updateUserProfile(cleaned, selectedAvatar);
      setStatus({ tone: "ok", text: "Username & avatar updated!" });
    } catch (err) {
      setStatus({
        tone: "err",
        text: err instanceof Error ? err.message : "Could not save changes.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-3xl bg-white dark:bg-[#142620] border border-[#14382C]/12 dark:border-white/10 p-4 sm:p-5 space-y-4 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="rounded-full ring-2 ring-[#E6A63A] shrink-0">
            <AvatarArtwork avatarId={selectedAvatar} className="h-12 w-12" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#A54B22] flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Username &amp; Avatar
            </p>
            <h2
              className="text-base sm:text-lg font-bold text-[#14382C] dark:text-white truncate"
              style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
            >
              {user ? `Hello ${username.trim() || user.name}` : "Personalize Your Profile"}
            </h2>
          </div>
        </div>
      </div>

      {!user ? (
        <div className="rounded-2xl bg-[#F6F0E3] dark:bg-white/5 p-3.5 flex items-center justify-between gap-3">
          <p className="text-xs text-[#14382C]/80 dark:text-slate-300">
            Sign in to save your custom username and avatar across devices.
          </p>
          <Link
            href="/login"
            className="min-h-[40px] px-4 rounded-xl bg-[#14382C] text-[#F6F0E3] text-xs font-bold inline-flex items-center shrink-0"
          >
            Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="profile-username-input"
              className="block text-xs font-bold text-[#14382C]/75 dark:text-slate-300"
            >
              Username
            </label>
            <input
              id="profile-username-input"
              type="text"
              maxLength={24}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setStatus(null);
              }}
              placeholder="Enter your username"
              className="w-full min-h-[46px] rounded-2xl bg-[#F6F0E3] dark:bg-[#0E1C17] border border-[#14382C]/15 dark:border-white/15 px-3.5 text-sm font-semibold text-[#14382C] dark:text-white focus:outline-none focus:border-[#14382C]"
            />
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-[#14382C]/65 dark:text-slate-400">
              Male Avatars
            </p>
            <div className="grid grid-cols-4 gap-2">
              {maleAvatars.map((av) => {
                const active = selectedAvatar === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      setSelectedAvatar(av.id);
                      setStatus(null);
                    }}
                    className={`relative rounded-2xl p-2 flex flex-col items-center gap-1 border-2 transition-all cursor-pointer active:scale-95 ${
                      active
                        ? "bg-[#F6F0E3] dark:bg-white/10 border-[#14382C] dark:border-[#E6A63A] shadow-xs"
                        : "bg-[#F6F0E3]/60 dark:bg-white/5 border-transparent hover:border-[#14382C]/25"
                    }`}
                  >
                    {active && (
                      <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-[#14382C] text-[#E6A63A] flex items-center justify-center">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <AvatarArtwork avatarId={av.id} className="h-10 w-10" />
                    <span className="text-[10px] font-bold text-[#14382C] dark:text-slate-200">
                      {av.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] font-bold text-[#14382C]/65 dark:text-slate-400 pt-1">
              Female Avatars
            </p>
            <div className="grid grid-cols-4 gap-2">
              {femaleAvatars.map((av) => {
                const active = selectedAvatar === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      setSelectedAvatar(av.id);
                      setStatus(null);
                    }}
                    className={`relative rounded-2xl p-2 flex flex-col items-center gap-1 border-2 transition-all cursor-pointer active:scale-95 ${
                      active
                        ? "bg-[#F6F0E3] dark:bg-white/10 border-[#14382C] dark:border-[#E6A63A] shadow-xs"
                        : "bg-[#F6F0E3]/60 dark:bg-white/5 border-transparent hover:border-[#14382C]/25"
                    }`}
                  >
                    {active && (
                      <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-[#14382C] text-[#E6A63A] flex items-center justify-center">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <AvatarArtwork avatarId={av.id} className="h-10 w-10" />
                    <span className="text-[10px] font-bold text-[#14382C] dark:text-slate-200">
                      {av.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {status && (
            <p
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                status.tone === "ok"
                  ? "bg-[#A9C4AA]/40 text-[#14382C]"
                  : "bg-[#F5DDD1] text-[#A54B22]"
              }`}
            >
              {status.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[48px] rounded-2xl bg-[#14382C] hover:bg-[#1B4A3A] disabled:opacity-60 text-[#F6F0E3] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Save className="h-4 w-4 text-[#E6A63A]" />
            {saving ? "Saving..." : "Save Username & Avatar"}
          </button>
        </form>
      )}
    </section>
  );
}
