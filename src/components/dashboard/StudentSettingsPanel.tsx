"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  User,
  Sliders,
  Smartphone,
  ShieldCheck,
  Save,
  Download,
  Trash2,
  CheckCircle2,
  Mail,
  Laptop,
  Crown,
  Sparkles,
  ArrowRight,
  Timer,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import type { TrialStatus } from "@/components/dashboard/DashboardHeroBanner";
import { ProfileAvatarCard } from "@/components/auth/ProfileAvatarCard";

interface DeviceRow {
  id: string;
  label: string;
  last_seen_at: string;
}

interface StudentSettingsPanelProps {
  displayName: string;
  displayEmail: string;
  initialPhone: string;
  displayRole: string;
  hasPurchased: boolean;
  trial?: TrialStatus;
  coursePriceInr: number;
  originalPriceInr?: number;
  purchase: {
    id: string;
    amountInr: number;
    status: string;
    purchasedAt: string;
    expiresAt: string;
  } | null;
  onUnlockClick: () => void;
  onProfileUpdated: (name: string, phone: string) => void;
}

const PREFS_KEY = "instantka_student_prefs_v1";

export function StudentSettingsPanel({
  displayName,
  displayEmail,
  initialPhone,
  displayRole,
  hasPurchased,
  trial,
  coursePriceInr,
  originalPriceInr,
  purchase,
  onUnlockClick,
  onProfileUpdated,
}: StudentSettingsPanelProps) {
  const [name, setName] = useState(displayName);
  const [phone, setPhone] = useState(initialPhone);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  // Study preferences
  const [targetExam, setTargetExam] = useState("UPSC CSE");
  const [dailyGoalMins, setDailyGoalMins] = useState("30");
  const [playbackSpeed, setPlaybackSpeed] = useState("1.25x");
  const [autoOpenSlides, setAutoOpenSlides] = useState(true);
  const [prefsMsg, setPrefsMsg] = useState("");

  // Registered devices
  const [devices, setDevices] = useState<DeviceRow[]>([]);
  const [loadingDevices, setLoadingDevices] = useState(true);
  const [dpdpMsg, setDpdpMsg] = useState("");
  const [magicSentMsg, setMagicSentMsg] = useState("");

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setName(displayName);
      setPhone(initialPhone);
      try {
        const raw = localStorage.getItem(PREFS_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p.targetExam) setTargetExam(p.targetExam);
          if (p.dailyGoalMins) setDailyGoalMins(p.dailyGoalMins);
          if (p.playbackSpeed) setPlaybackSpeed(p.playbackSpeed);
          if (typeof p.autoOpenSlides === "boolean") setAutoOpenSlides(p.autoOpenSlides);
        }
      } catch {
        // ignore
      }
    });

    fetch("/api/account/devices")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.devices)) setDevices(d.devices);
      })
      .catch(() => {})
      .finally(() => setLoadingDevices(false));

    return () => cancelAnimationFrame(raf);
  }, [displayName, initialPhone]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
      });
      const d = await res.json();
      setSavingProfile(false);
      if (res.ok) {
        onProfileUpdated(d.name || name.trim(), d.phone || phone.trim());
        setProfileMsg("Profile saved to your account!");
        setTimeout(() => setProfileMsg(""), 3000);
      } else {
        setProfileMsg(d.error || "Could not update profile.");
      }
    } catch {
      setSavingProfile(false);
      setProfileMsg("Network error saving profile.");
    }
  };

  const handleSavePrefs = () => {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ targetExam, dailyGoalMins, playbackSpeed, autoOpenSlides })
      );
      setPrefsMsg("Study preferences saved!");
      setTimeout(() => setPrefsMsg(""), 2500);
    } catch {
      setPrefsMsg("Could not save preferences.");
    }
  };

  const handleRemoveDevice = async (deviceId: string) => {
    const res = await fetch(`/api/account/devices?id=${encodeURIComponent(deviceId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setDevices((prev) => prev.filter((d) => d.id !== deviceId));
    }
  };

  const handleSendFreshLink = async () => {
    if (!displayEmail) return;
    setMagicSentMsg("Sending fresh sign-in link...");
    const res = await fetch("/api/auth/magic-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: displayEmail, next: "/dashboard" }),
    });
    setMagicSentMsg(
      res.ok
        ? "Fresh sign-in link sent from noreply@instantka.com!"
        : "Could not send link right now."
    );
  };

  const handleDpdpExport = async () => {
    setDpdpMsg("Preparing your data export...");
    const res = await fetch("/api/account/dpdp");
    if (!res.ok) {
      setDpdpMsg("Could not export data. Please sign in first.");
      return;
    }
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "instantka_my_data.json";
    a.click();
    URL.revokeObjectURL(url);
    setDpdpMsg("Data export downloaded.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#14382C] dark:text-white">
          {hasPurchased ? "Premium Member Profile & Settings" : "My Profile & Account"}
        </h2>
        <p className="text-sm text-slate-500">
          {hasPurchased
            ? "Your VIP Premium membership details, study preferences, active devices, and GST invoice."
            : "Manage your profile, check your 3-day free trial status, or upgrade to Premium anytime."}
        </p>
      </div>

      {/* VIP PREMIUM MEMBERSHIP PASS (PAID) OR BUY PREMIUM COURSE CARD (FREE TRIAL) */}
      {hasPurchased ? (
        <Tilt3DCard
          maxTilt={0}
          className="rounded-[30px] bg-gradient-to-br from-[#0F172A] via-[#14382C] to-[#1B4A3A] border-2 border-amber-400/60 p-6 sm:p-8 text-white shadow-[0_24px_60px_-16px_rgba(245,176,65,0.3)] relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-amber-400/25 blur-[80px]"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-400 text-[#14382C] px-3.5 py-1 text-xs font-extrabold shadow-md">
                  <Crown className="h-3.5 w-3.5 fill-current" /> PREMIUM VIP MEMBER
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 px-3 py-1 text-xs font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Full Course Unlocked
                </span>
              </div>

              <div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold flex items-center gap-2">
                  {displayName} <Sparkles className="h-5 w-5 text-amber-300" />
                </h3>
                <p className="text-xs sm:text-sm text-white/75 mt-0.5">
                  {displayEmail} • 2026 Current Affairs Year-End Course (Full Access)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-amber-200/90 pt-1">
                <span>
                  Status: <strong className="text-white">Active Premium</strong>
                </span>
                {purchase?.purchasedAt && (
                  <span>
                    Member Since:{" "}
                    <strong className="text-white">
                      {new Date(purchase.purchasedAt).toLocaleDateString("en-IN")}
                    </strong>
                  </span>
                )}
                {purchase?.expiresAt && (
                  <span>
                    Valid Till:{" "}
                    <strong className="text-amber-300">
                      {new Date(purchase.expiresAt).toLocaleDateString("en-IN")}
                    </strong>
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {purchase?.id && (
                <a
                  href={`/api/invoice/${purchase.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 text-[#14382C] px-5 py-2.5 text-xs font-extrabold hover:from-white hover:to-white transition-all shadow-lg"
                >
                  <Download className="h-4 w-4" /> Download GST Invoice
                </a>
              )}
              <Link
                href="/course"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white px-5 py-2.5 text-xs font-bold transition-colors"
              >
                Open My Course <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Tilt3DCard>
      ) : (
        <div className="rounded-[30px] bg-gradient-to-br from-[#14382C] via-[#1B2B7C] to-[#A54B22] p-6 sm:p-8 text-white shadow-xl border border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                  trial?.expired ? "bg-rose-500 text-white" : "bg-[#E6A63A] text-[#14382C]"
                }`}
              >
                <Timer className="h-3.5 w-3.5" />
                {trial?.expired
                  ? "Your 3-Day Free Trial Has Ended"
                  : `3-Day Free Trial • ${trial?.daysLeft ?? 3} ${
                      (trial?.daysLeft ?? 3) === 1 ? "Day" : "Days"
                    } Left`}
              </span>
              <span className="text-xs font-semibold text-white/80">
                One-time payment • 1 full year access
              </span>
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl font-bold">
              Upgrade to Premium &amp; Unlock Your Full 2026 Course
            </h3>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              Get unlimited access to every HD video lesson, swipeable mobile Slide E-Book, 2-device login, VIP Premium Profile badge, and downloadable GST Tax Invoice.
            </p>
          </div>

          <div className="shrink-0">
            <Button
              variant="secondary"
              size="lg"
              onClick={onUnlockClick}
              className="bg-gradient-to-r from-amber-300 to-yellow-400 text-[#14382C] hover:from-white hover:to-white border-none font-extrabold shadow-xl"
            >
              <Crown className="h-4 w-4" />
              Buy Premium — ₹{coursePriceInr}
              {originalPriceInr && originalPriceInr > coursePriceInr && (
                <span className="line-through text-xs opacity-70 ml-1">₹{originalPriceInr}</span>
              )}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* USERNAME & 4 MALE / 4 FEMALE AVATAR SELECTOR */}
      <ProfileAvatarCard />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CARD 1: EDIT PROFILE */}
        <div className="rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.07] p-6 sm:p-7 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#14382C] dark:text-white flex items-center gap-2">
              <User className="h-4 w-4 text-[#A54B22]" /> Profile Details
            </h3>
            <Badge variant="violet">{displayRole.toUpperCase()}</Badge>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-white/5 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Registered Email (Verified)
              </label>
              <input
                type="email"
                disabled
                value={displayEmail}
                className="w-full h-10 px-3.5 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-white/[0.03] text-xs font-mono text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                WhatsApp / Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full h-10 px-3.5 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-white/5 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Button type="submit" variant="primary" size="sm" isLoading={savingProfile}>
                <Save className="h-3.5 w-3.5" /> Save Profile
              </Button>
              {profileMsg && (
                <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {profileMsg}
                </span>
              )}
            </div>
          </form>
        </div>

        {/* CARD 2: LEARNING & PLAYER PREFERENCES */}
        <div className="rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.07] p-6 sm:p-7 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#14382C] dark:text-white flex items-center gap-2">
              <Sliders className="h-4 w-4 text-emerald-600" /> Learning &amp; App Preferences
            </h3>
            <ThemeToggle />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Target Exam</label>
              <select
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-white/5 text-sm font-medium"
              >
                <option value="UPSC CSE">UPSC CSE</option>
                <option value="SSC CGL / CHSL">SSC CGL / CHSL</option>
                <option value="Banking & RBI">Banking &amp; RBI</option>
                <option value="State PSC">State PSC</option>
                <option value="Railways & Defence">Railways &amp; Defence</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Daily Revision Goal
              </label>
              <select
                value={dailyGoalMins}
                onChange={(e) => setDailyGoalMins(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-white/5 text-sm font-medium"
              >
                <option value="15">15 mins / day</option>
                <option value="30">30 mins / day</option>
                <option value="45">45 mins / day</option>
                <option value="60">60 mins / day</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Default Video Speed
              </label>
              <select
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-white/5 text-sm font-medium"
              >
                <option value="1x">1x (Normal)</option>
                <option value="1.25x">1.25x (Crisp)</option>
                <option value="1.5x">1.5x (Fast Revision)</option>
                <option value="2x">2x (Sprint)</option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="w-full h-10 px-3 rounded-xl border border-black/10 dark:border-white/10 bg-[#ECE4D0] dark:bg-white/5 flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoOpenSlides}
                  onChange={(e) => setAutoOpenSlides(e.target.checked)}
                  className="h-4 w-4 accent-blue-600"
                />
                Auto-open Slide E-Book
              </label>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <Button type="button" variant="teal" size="sm" onClick={handleSavePrefs}>
              <Save className="h-3.5 w-3.5" /> Save Preferences
            </Button>
            {prefsMsg && (
              <span className="text-xs font-semibold text-emerald-600">{prefsMsg}</span>
            )}
          </div>
        </div>

        {/* CARD 3: REGISTERED DEVICES & LOGIN SECURITY */}
        <div className="rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.07] p-6 sm:p-7 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#14382C] dark:text-white flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#A54B22]" /> Active Devices (Max 2)
            </h3>
            <Badge variant="default">{devices.length} / 2 Used</Badge>
          </div>

          {loadingDevices ? (
            <p className="text-xs text-slate-400">Checking registered devices...</p>
          ) : devices.length === 0 ? (
            <p className="text-xs text-slate-500">
              Your current browser is active. Up to 2 devices (e.g. Mobile + Laptop) can access your course.
            </p>
          ) : (
            <div className="space-y-2">
              {devices.map((dev) => (
                <div
                  key={dev.id}
                  className="rounded-2xl bg-[#ECE4D0] dark:bg-white/[0.04] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Laptop className="h-4 w-4 text-slate-500 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{dev.label || "Registered Browser"}</p>
                      <p className="text-[11px] text-slate-400">
                        Last active: {new Date(dev.last_seen_at).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveDevice(dev.id)}
                    className="text-red-500 hover:underline text-[11px] font-semibold cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-black/[0.05] dark:border-white/[0.07] space-y-2">
            <Button type="button" variant="outline" size="sm" onClick={handleSendFreshLink}>
              <Mail className="h-3.5 w-3.5" /> Email Me a Fresh Sign-In Link
            </Button>
            {magicSentMsg && <p className="text-xs font-semibold text-[#A54B22]">{magicSentMsg}</p>}
          </div>
        </div>

        {/* CARD 4: ENROLLMENT, GST INVOICE & PRIVACY */}
        <div className="rounded-[28px] bg-white dark:bg-[#142620] border border-black/[0.05] dark:border-white/[0.07] p-6 sm:p-7 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#14382C] dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Billing, Invoice &amp; Privacy
            </h3>
            <Badge variant={hasPurchased ? "success" : "amber"}>
              {hasPurchased ? "Full Access" : "Free Preview"}
            </Badge>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-black/[0.05] dark:border-white/[0.07]">
              <span className="text-slate-500">Course Validity</span>
              <span className="font-semibold">
                {purchase?.expiresAt
                  ? `Valid until ${new Date(purchase.expiresAt).toLocaleDateString("en-IN")}`
                  : hasPurchased
                  ? "Active (12 Months)"
                  : "Not Enrolled Yet"}
              </span>
            </div>
            {purchase && (
              <div className="flex justify-between py-1.5 border-b border-black/[0.05] dark:border-white/[0.07]">
                <span className="text-slate-500">Amount Paid</span>
                <span className="font-bold text-emerald-600">₹{purchase.amountInr} (GST Included)</span>
              </div>
            )}
          </div>

          {purchase?.id ? (
            <a
              href={`/api/invoice/${purchase.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button variant="primary" size="md" className="w-full">
                <Download className="h-4 w-4" /> Download 3D GST Tax Invoice (PDF)
              </Button>
            </a>
          ) : !hasPurchased ? (
            <Button variant="primary" size="md" className="w-full" onClick={onUnlockClick}>
              Unlock Full Course • ₹{coursePriceInr}
            </Button>
          ) : null}

          <div className="flex flex-wrap gap-2.5 pt-2 border-t border-black/[0.05] dark:border-white/[0.07]">
            <Button variant="outline" size="sm" onClick={handleDpdpExport}>
              <Download className="h-3.5 w-3.5" /> Export My Data (DPDP JSON)
            </Button>
            <Link href="/contact">
              <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50">
                <Trash2 className="h-3.5 w-3.5" /> Delete Account
              </Button>
            </Link>
          </div>
          {dpdpMsg && <p className="text-xs font-semibold text-[#A54B22]">{dpdpMsg}</p>}
        </div>
      </div>
    </div>
  );
}
