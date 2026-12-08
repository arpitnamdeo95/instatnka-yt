"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { brandConfig } from "@/config/brand";

export function Footer() {
  const pathname = usePathname();
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/partner") ||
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
            <Link href="/" className="inline-flex items-baseline gap-1">
              <span className="font-bold text-2xl text-cream">{brandConfig.logoText}</span>
              <span className="font-bold text-2xl text-terracotta">{brandConfig.logoMark}</span>
            </Link>
            <p className="text-sm text-cream/75">
              {brandConfig.course.titleEn} — Crisp 15-20 minute lessons &amp; slide-style e-books.
            </p>
            <p className="text-xs text-cream/60">
              {brandConfig.legalBusinessName} • GSTIN: {brandConfig.gstNumber}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-cream mb-3">Course</h3>
            <ul className="space-y-2 text-sm text-cream/75">
              <li><Link href="/#preview" className="hover:text-gold">Free Preview</Link></li>
              <li><Link href="/course" className="hover:text-gold">Course Player</Link></li>
              <li><Link href="/blog" className="hover:text-gold">Current Affairs Blog</Link></li>
              <li><Link href="/word-rain" className="hover:text-gold">Word Rain Game</Link></li>
              <li><Link href="/sitemap.xml" className="hover:text-gold">Sitemap</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-cream mb-3">Account</h3>
            <ul className="space-y-2 text-sm text-cream/75">
              <li><Link href="/login" className="hover:text-gold">Log in</Link></li>
              <li><Link href="/account" className="hover:text-gold">Manage Devices</Link></li>
              <li><Link href="/partner" className="hover:text-gold">Partner Ledger</Link></li>
              <li><Link href="/admin" className="text-gold hover:underline">Admin Console</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-cream mb-3">Legal &amp; Support</h3>
            <ul className="space-y-2 text-sm text-cream/75">
              <li><Link href="/terms" className="hover:text-gold">Terms of Service</Link></li>
              <li><Link href="/refund" className="hover:text-gold">Refund Policy</Link></li>
              <li><Link href="/privacy" className="hover:text-gold">Privacy Policy</Link></li>
              <li>
                <a
                  href={`https://wa.me/${brandConfig.supportWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold hover:underline"
                >
                  WhatsApp Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-cream/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream/65">
          <p>© 2026 {brandConfig.legalBusinessName} ({brandConfig.name}). All rights reserved.</p>
          <p>Optimised for fast mobile learning.</p>
        </div>
      </div>
    </footer>
  );
}
