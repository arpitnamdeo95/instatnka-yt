import type { Metadata } from "next";
import { brandConfig } from "@/config/brand";
import { BLOG_POSTS } from "@/lib/blog-data";
import { BlogIndexClient } from "@/components/blog/BlogIndexClient";

export const metadata: Metadata = {
  title: "2026 Current Affairs & GK Revision Blog",
  description:
    "Free high-yield 2026 Current Affairs notes, Union Budget highlights, ISRO missions, RBI banking updates, and revision strategies for UPSC, SSC, Banking & State PSC.",
  alternates: {
    canonical: `${brandConfig.domain}/blog`,
  },
  openGraph: {
    title: `2026 Current Affairs & GK Blog | ${brandConfig.name}`,
    description:
      "Concise exam-ready Current Affairs articles and revision guides for Indian competitive exams.",
    url: `${brandConfig.domain}/blog`,
    type: "website",
  },
};

export default function BlogIndexPage() {
  return <BlogIndexClient posts={BLOG_POSTS} />;
}
