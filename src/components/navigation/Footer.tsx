"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TrainFront } from "lucide-react";

export function Footer() {
  const pathname = usePathname();
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/dashboard") ||
    (pathname.startsWith("/mock-tests/") && pathname !== "/mock-tests")
  ) {
    return null;
  }

  return (
    <footer className="border-t border-slate-200 bg-[#0A1128] text-slate-300 pb-20 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2 text-white">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#6366F1] to-[#14B8A6]">
                <TrainFront className="h-4 w-4" />
              </div>
              <span className="font-display text-lg font-bold">
                Instant<span className="text-[#14B8A6]">KA</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400">
              Smart Current Affairs & GK revision platform for SSC and Railway aspirants across India.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Study Tools</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/practice" className="hover:text-white">Classes & Quizzes</Link></li>
              <li><Link href="/daily" className="hover:text-white">Daily 10 Quiz</Link></li>
              <li><Link href="/flashcards" className="hover:text-white">Leitner Flashcards</Link></li>
              <li><Link href="/mock-tests" className="hover:text-white">SSC & Railway Mocks</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Account</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/pricing" className="hover:text-white">Yearly Pass (₹449)</Link></li>
              <li><Link href="/login" className="hover:text-white">7-Day Free Trial</Link></li>
              <li><Link href="/account" className="hover:text-white">Manage Account</Link></li>
              <li><Link href="/admin" className="hover:text-amber-300">Admin Panel</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
              <li><Link href="/refund" className="hover:text-white">Refund Policy</Link></li>
              <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 InstantKA (instantka.com). All rights reserved.</p>
          <p>Built for speed on 4G mobile networks.</p>
        </div>
      </div>
    </footer>
  );
}
