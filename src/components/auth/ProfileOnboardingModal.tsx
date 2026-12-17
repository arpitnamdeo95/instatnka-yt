"use client";

import React, { useEffect, useState } from "react";
import { Check, Sparkles, X } from "lucide-react";
import {
  AVATAR_OPTIONS,
  AvatarArtwork,
  type AvatarId,
} from "@/components/ui/UserAvatar";

interface ProfileOnboardingModalProps {
  open: boolean;
  initialName: string;
  initialAvatarId?: AvatarId;
  canDismiss?: boolean;
  onClose: () => void;
  onSave: (username: string, avatarId: AvatarId) => Promise<void>;
}

export function ProfileOnboardingModal({
  open,
  initialName,
  initialAvatarId = "male-1",
  canDismiss = true,
  onClose,
  onSave,
}: ProfileOnboardingModalProps) {
  const [username, setUsername] = useState(initialName);
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarId>(initialAvatarId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setUsername(initialName);
      setSelectedAvatar(initialAvatarId);
      setError(null);
    }
  }, [open, initialName, initialAvatarId]);

  if (!open) return null;

  const maleAvatars = AVATAR_OPTIONS.filter((a) => a.gender === "male");
  const femaleAvatars = AVATAR_OPTIONS.filter((a) => a.gender === "female");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = username.trim().replace(/\s+/g, " ");
    if (cleaned.length < 2 || cleaned.length > 24) {
      setError("Please enter a username between 2 and 24 characters.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(cleaned, selectedAvatar);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-[#14382C]/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Set up your username and avatar"
    >
      <div className="w-full max-w-[440px] max-h-[92vh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] bg-[#F6F0E3] text-[#14382C] p-5 sm:p-6 shadow-2xl space-y-5">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E6A63A] text-[#14382C] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="h-3 w-3" /> Personalize Profile
            </span>
            <h2
              className="text-2xl font-bold leading-snug"
              style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
            >
              Pick Your Username &amp; Avatar
            </h2>
            <p className="text-xs text-[#14382C]/70">
              Your username and avatar will appear across your microGK study portal.
            </p>
          </div>
          {canDismiss && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile setup"
              className="h-10 w-10 rounded-xl flex items-center justify-center text-[#14382C]/70 hover:bg-[#ECE4D0] shrink-0 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Live Preview Pill */}
        <div className="rounded-2xl bg-[#14382C] text-[#F6F0E3] p-3.5 flex items-center gap-3.5 shadow-sm">
          <div className="rounded-full p-0.5 bg-[#E6A63A]">
            <AvatarArtwork avatarId={selectedAvatar} className="h-12 w-12" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#A9C4AA]">
              Live Preview
            </p>
            <p className="text-base font-bold truncate">
              Hello {username.trim() || "Student"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Step 1: Create Username */}
          <div className="space-y-1.5">
            <label
              htmlFor="mgk-username-input"
              className="block text-xs font-extrabold uppercase tracking-wider text-[#A54B22]"
            >
              1. Create Username
            </label>
            <input
              id="mgk-username-input"
              type="text"
              maxLength={24}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError(null);
              }}
              placeholder="e.g. AnanyaPSC or Rahul2026"
              className="w-full min-h-[48px] rounded-2xl bg-white border border-[#14382C]/20 px-4 text-base font-semibold text-[#14382C] placeholder:text-[#14382C]/40 focus:outline-none focus:border-[#14382C]"
            />
          </div>

          {/* Step 2: Choose Avatar (4 Male + 4 Female) */}
          <div className="space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#A54B22]">
              2. Choose Avatar
            </p>

            <div className="space-y-2">
              <p className="text-[11px] font-bold text-[#14382C]/65">Male Avatars</p>
              <div className="grid grid-cols-4 gap-2">
                {maleAvatars.map((av) => {
                  const active = selectedAvatar === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setSelectedAvatar(av.id)}
                      className={`relative rounded-2xl p-2 flex flex-col items-center gap-1 border-2 transition-all cursor-pointer active:scale-95 ${
                        active
                          ? "bg-white border-[#14382C] shadow-sm scale-[1.03]"
                          : "bg-[#ECE4D0]/70 border-transparent hover:bg-white"
                      }`}
                    >
                      {active && (
                        <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-[#14382C] text-[#E6A63A] flex items-center justify-center shadow-xs">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                      <AvatarArtwork avatarId={av.id} className="h-11 w-11" />
                      <span className="text-[10px] font-bold text-[#14382C]">{av.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold text-[#14382C]/65">Female Avatars</p>
              <div className="grid grid-cols-4 gap-2">
                {femaleAvatars.map((av) => {
                  const active = selectedAvatar === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setSelectedAvatar(av.id)}
                      className={`relative rounded-2xl p-2 flex flex-col items-center gap-1 border-2 transition-all cursor-pointer active:scale-95 ${
                        active
                          ? "bg-white border-[#14382C] shadow-sm scale-[1.03]"
                          : "bg-[#ECE4D0]/70 border-transparent hover:bg-white"
                      }`}
                    >
                      {active && (
                        <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-[#14382C] text-[#E6A63A] flex items-center justify-center shadow-xs">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                      <AvatarArtwork avatarId={av.id} className="h-11 w-11" />
                      <span className="text-[10px] font-bold text-[#14382C]">{av.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-[#F5DDD1] px-3.5 py-2 text-xs font-semibold text-[#A54B22]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[50px] rounded-2xl bg-[#14382C] hover:bg-[#1B4A3A] disabled:opacity-60 text-[#F6F0E3] text-base font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
          >
            {saving ? "Saving..." : "Save & Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}
