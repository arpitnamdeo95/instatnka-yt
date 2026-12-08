"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Clock, ArrowRight, Sparkles, BookOpen } from "lucide-react";
import type { BlogPost } from "@/lib/blog-data";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";
import { Button } from "@/components/ui/Button";

export function BlogIndexClient({ posts }: { posts: BlogPost[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category)));
    return ["All", ...unique];
  }, [posts]);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      const matchesCat = category === "All" || p.category === category;
      const q = search.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.keywords.some((k) => k.toLowerCase().includes(q));
      return matchesCat && matchesQ;
    });
  }, [posts, category, search]);

  return (
    <div className="min-h-screen bg-[#F2F3F7] dark:bg-[#0B101B] text-[#181A1F] dark:text-slate-100 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Hero Bento Header */}
        <div className="rounded-[32px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-7 sm:p-10 shadow-sm flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C9F269] text-[#181A1F] px-3.5 py-1 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5" /> Free Exam Notes &amp; SEO Guides
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#181A1F] dark:text-white">
              2026 Current Affairs &amp; GK Revision Blog
            </h1>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 leading-relaxed">
              Crisp, high-yield study guides for UPSC, SSC CGL, Banking, Railways, and State PSC aspirants—written for fast revision.
            </p>
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles, topics, exams..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-[#F2F3F7] dark:bg-white/10 border border-black/[0.06] dark:border-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                category === cat
                  ? "bg-[#181A1F] dark:bg-blue-600 text-white shadow-sm"
                  : "bg-white dark:bg-[#121A2B] text-slate-600 dark:text-slate-300 border border-black/[0.05] hover:border-blue-500/30"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 3D Bento Articles Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-[28px] bg-white dark:bg-[#121A2B] p-12 text-center text-sm text-slate-500">
            No articles match &quot;{search}&quot;.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="block group h-full">
                <Tilt3DCard
                  maxTilt={7}
                  className="h-full rounded-[26px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] shadow-sm flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div
                      className={`h-32 bg-gradient-to-br ${post.gradient} p-5 flex flex-col justify-between text-white`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-white/20 backdrop-blur-md px-3 py-0.5 text-[11px] font-bold">
                          {post.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/90">
                          <Clock className="h-3 w-3" /> {post.readMinutes} min read
                        </span>
                      </div>
                      <BookOpen className="h-5 w-5 text-white/80" />
                    </div>

                    <div className="p-6 space-y-2.5">
                      <p className="text-[11px] font-mono text-slate-400">
                        {new Date(post.publishedAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                      <h2 className="text-lg font-bold leading-snug text-[#181A1F] dark:text-white group-hover:text-[#2563EB] transition-colors">
                        {post.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 flex items-center justify-between text-xs font-bold text-[#2563EB]">
                    <span>Read Revision Guide</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Tilt3DCard>
              </Link>
            ))}
          </div>
        )}

        {/* Course CTA Banner */}
        <div className="rounded-[32px] bg-gradient-to-r from-[#181A1F] via-[#1E2942] to-[#1D4ED8] p-7 sm:p-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block rounded-full bg-[#C9F269] text-[#181A1F] px-3 py-0.5 text-xs font-bold">
              Want All 12 Months in Crisp Videos + Slide E-Books?
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Enroll in the 2026 Current Affairs Year-End Course
            </h2>
            <p className="text-sm text-white/80">
              15–20 minute HD lessons paired with mobile Slide E-Books, private notes, and 1-year access.
            </p>
          </div>
          <Link href="/#buy" className="shrink-0">
            <Button variant="primary" size="lg" className="bg-white text-[#181A1F] hover:bg-[#C9F269]">
              Enroll Now <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
