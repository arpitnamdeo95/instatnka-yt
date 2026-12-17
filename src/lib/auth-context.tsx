"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { isValidAvatarId, type AvatarId } from "@/components/ui/UserAvatar";
import { ProfileOnboardingModal } from "@/components/auth/ProfileOnboardingModal";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "student" | "admin" | "partner";
  trialDaysLeft: number;
  avatarId?: AvatarId;
}

interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  openProfileModal: () => void;
  updateUserProfile: (username: string, avatarId: AvatarId) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getLocalProfile(userId: string): { name?: string; avatarId?: AvatarId; done?: boolean } {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(`microgk_user_profile_${userId}`);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveLocalProfile(userId: string, name: string, avatarId: AvatarId) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      `microgk_user_profile_${userId}`,
      JSON.stringify({ name, avatarId, done: true })
    );
  } catch {
    // ignore
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const loadUser = useCallback(async () => {
    try {
      const supabase = createClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        setUser(null);
        setOnboardingOpen(false);
        setLoading(false);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("name, email, role")
        .eq("id", authUser.id)
        .single();

      const local = getLocalProfile(authUser.id);
      const metaAvatar = authUser.user_metadata?.avatar_id;
      const resolvedAvatar: AvatarId | undefined = isValidAvatarId(metaAvatar)
        ? metaAvatar
        : isValidAvatarId(local.avatarId)
        ? local.avatarId
        : undefined;

      const resolvedRole = (profile?.role as "student" | "admin" | "partner") || "student";
      const resolvedName =
        (authUser.user_metadata?.username as string) ||
        local.name ||
        profile?.name ||
        (authUser.user_metadata?.full_name as string) ||
        authUser.email?.split("@")[0] ||
        "Student";

      setUser({
        id: authUser.id,
        name: resolvedName,
        email: profile?.email || authUser.email || "",
        role: resolvedRole,
        trialDaysLeft: 0,
        avatarId: resolvedAvatar,
      });

      const alreadyOnboarded =
        Boolean(authUser.user_metadata?.onboarding_done) ||
        Boolean(resolvedAvatar) ||
        Boolean(local.done);

      if (resolvedRole === "student" && !alreadyOnboarded) {
        setOnboardingOpen(true);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      loadUser();
    });
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });
    return () => {
      cancelAnimationFrame(raf);
      subscription.unsubscribe();
    };
  }, [loadUser]);

  const updateUserProfile = useCallback(
    async (username: string, avatarId: AvatarId) => {
      if (!user) return;
      saveLocalProfile(user.id, username, avatarId);
      setUser((prev) => (prev ? { ...prev, name: username, avatarId } : prev));

      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: username, avatarId }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Could not update profile.");
      }
    },
    [user]
  );

  const logout = useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    setOnboardingOpen(false);
  }, []);

  const openProfileModal = useCallback(() => {
    if (user) setOnboardingOpen(true);
  }, [user]);

  return (
    <AuthContext.Provider
      value={{ user, loading, logout, openProfileModal, updateUserProfile }}
    >
      {children}
      {user && (
        <ProfileOnboardingModal
          open={onboardingOpen}
          initialName={user.name}
          initialAvatarId={user.avatarId || "male-1"}
          canDismiss={Boolean(user.avatarId)}
          onClose={() => setOnboardingOpen(false)}
          onSave={updateUserProfile}
        />
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
