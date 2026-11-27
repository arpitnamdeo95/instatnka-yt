"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

export interface DemoSessionUser {
  id: string;
  name: string;
  email: string;
  role: "student" | "admin";
  trialDaysLeft: number;
  referralCode: string;
}

export const DEMO_CREDENTIALS = {
  student: {
    email: "student@instantka.com",
    password: "Student@123",
    user: {
      id: "demo-student-1",
      name: "Aarav Sharma",
      email: "student@instantka.com",
      role: "student" as const,
      trialDaysLeft: 6,
      referralCode: "IKA-AARAV26",
    },
  },
  admin: {
    email: "admin@instantka.com",
    password: "Admin@123",
    user: {
      id: "demo-admin-1",
      name: "InstantKA Admin",
      email: "admin@instantka.com",
      role: "admin" as const,
      trialDaysLeft: 365,
      referralCode: "IKA-ADMIN",
    },
  },
};

interface AuthContextValue {
  user: DemoSessionUser | null;
  loginWithCredentials: (
    email: string,
    password: string
  ) => { ok: true; user: DemoSessionUser } | { ok: false; error: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const STORAGE_KEY = "instantka_demo_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DemoSessionUser | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          setUser(JSON.parse(raw));
        }
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const loginWithCredentials = useCallback((email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    if (
      normalized === DEMO_CREDENTIALS.student.email &&
      password === DEMO_CREDENTIALS.student.password
    ) {
      const u = DEMO_CREDENTIALS.student.user;
      setUser(u);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      return { ok: true as const, user: u };
    }
    if (
      normalized === DEMO_CREDENTIALS.admin.email &&
      password === DEMO_CREDENTIALS.admin.password
    ) {
      const u = DEMO_CREDENTIALS.admin.user;
      setUser(u);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      return { ok: true as const, user: u };
    }
    return {
      ok: false as const,
      error: "Invalid email or password. Use the Student or Admin demo credentials below.",
    };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loginWithCredentials, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
