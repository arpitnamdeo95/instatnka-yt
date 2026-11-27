"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
    <footer className="border-t border-forest/15 bg-forest text-cream/85 pb-20 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-baseline gap-0.5">
              <span className="font-serif text-2xl text-cream">instant</span>
              <span className="font-devanagari font-bold text-2xl text-terracotta">कअ</span>
            </Link>
            <p className="text-sm text-cream/70">
              Visual Current Affairs & GK learning platform for SSC and Railway aspirants in English & Hindi.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-cream mb-3">Study Tools</h3>
            <ul className="space-y-2 text-sm text-cream/75">
              <li><Link href="/practice" className="hover:text-gold">Classes & Quizzes</Link></li>
              <li><Link href="/daily" className="hover:text-gold">Daily 10 Quiz</Link></li>
              <li><Link href="/flashcards" className="hover:text-gold">Leitner Flashcards</Link></li>
              <li><Link href="/mock-tests" className="hover:text-gold">SSC & Railway Mocks</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-cream mb-3">Account</h3>
            <ul className="space-y-2 text-sm text-cream/75">
              <li><Link href="/pricing" className="hover:text-gold">Yearly Pass (₹449)</Link></li>
              <li><Link href="/login" className="hover:text-gold">Log in / Demo Credentials</Link></li>
              <li><Link href="/account" className="hover:text-gold">Manage Account</Link></li>
              <li><Link href="/admin" className="text-gold hover:underline">Admin Console</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-cream mb-3">Legal</h3>
            <ul className="space-y-2 text-sm text-cream/75">
              <li><Link href="/terms" className="hover:text-gold">Terms of Service</Link></li>
              <li><Link href="/refund" className="hover:text-gold">Refund Policy</Link></li>
              <li><Link href="/privacy" className="hover:text-gold">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-cream/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream/65">
          <p>© 2026 instantकअ (instantka.com). All rights reserved.</p>
          <p>Built for clarity and speed on 4G mobile networks.</p>
        </div>
      </div>
    </footer>
  );
}
