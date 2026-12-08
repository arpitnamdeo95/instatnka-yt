import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { BLOG_POSTS, getBlogPostBySlug } from "@/lib/blog-data";
import { Button } from "@/components/ui/Button";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: "Article Not Found" };
  }

  const canonicalUrl = `${brandConfig.domain}/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.metaDescription,
    keywords: post.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: post.title,
      description: post.metaDescription,
      url: canonicalUrl,
      type: "article",
      publishedTime: post.publishedAt,
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.metaDescription,
    datePublished: post.publishedAt,
    author: {
      "@type": "Organization",
      name: brandConfig.name,
      url: brandConfig.domain,
    },
    publisher: {
      "@type": "Organization",
      name: brandConfig.name,
      url: brandConfig.domain,
    },
    mainEntityOfPage: `${brandConfig.domain}/blog/${post.slug}`,
  };

  return (
    <div className="min-h-screen bg-[#F2F3F7] dark:bg-[#0B101B] text-[#181A1F] dark:text-slate-100 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#181A1F] dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to All Revision Guides
        </Link>

        {/* Article Hero Bento Card */}
        <header className="rounded-[32px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] overflow-hidden shadow-sm">
          <div className={`bg-gradient-to-br ${post.gradient} p-7 sm:p-10 text-white space-y-4`}>
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
              <span className="rounded-full bg-[#C9F269] text-[#181A1F] px-3 py-0.5 font-bold">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1 text-white/90">
                <Clock className="h-3.5 w-3.5" /> {post.readMinutes} min read
              </span>
              <span className="text-white/75">• Published {post.publishedAt}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
              {post.title}
            </h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
              {post.excerpt}
            </p>
          </div>

          {/* Key Exam Takeaways */}
          <div className="p-6 sm:p-8 bg-[#F8F9FB] dark:bg-white/[0.03] border-b border-black/[0.05] dark:border-white/[0.07] space-y-3">
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#2563EB]">
              Key Exam Takeaways
            </p>
            <ul className="space-y-2 text-sm text-[#181A1F] dark:text-slate-200">
              {post.keyTakeaways.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Article Body Sections */}
          <div className="p-6 sm:p-10 space-y-8">
            {post.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="font-serif text-2xl font-bold text-[#181A1F] dark:text-white">
                  {sec.heading}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {sec.body}
                </p>
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="space-y-2 pt-1 text-sm text-slate-600 dark:text-slate-300">
                    {sec.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB] mt-2 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* SEO Keyword Tags */}
            <div className="pt-6 border-t border-black/[0.05] dark:border-white/[0.08] flex flex-wrap gap-2">
              {post.keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-full bg-[#F2F3F7] dark:bg-white/10 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  #{kw}
                </span>
              ))}
            </div>
          </div>
        </header>

        {/* Course Conversion CTA */}
        <div className="rounded-[28px] bg-gradient-to-br from-[#181A1F] via-[#1D2944] to-[#1D4ED8] p-7 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-lg">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C9F269]">
              <Sparkles className="h-3.5 w-3.5" /> {brandConfig.name} Year-End Edition
            </span>
            <h3 className="font-serif text-2xl font-bold">
              Master All 2026 Current Affairs in 15–20 Min Video Lessons
            </h3>
            <p className="text-xs sm:text-sm text-white/80">
              Includes Slide E-Books, 3D Progress Dashboard, and 1-year access.
            </p>
          </div>
          <Link href="/#buy" className="shrink-0">
            <Button variant="primary" size="md" className="bg-white text-[#181A1F] hover:bg-[#C9F269]">
              Enroll Now <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Related Guides */}
        <div className="space-y-4 pt-4">
          <h3 className="font-serif text-2xl font-bold text-[#181A1F] dark:text-white">
            More 2026 Revision Guides
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/blog/${r.slug}`}
                className="rounded-[22px] bg-white dark:bg-[#121A2B] border border-black/[0.05] dark:border-white/[0.08] p-5 hover:border-blue-500/40 transition-all shadow-xs space-y-2"
              >
                <span className="text-[11px] font-bold text-[#2563EB]">{r.category}</span>
                <p className="font-bold text-sm leading-snug text-[#181A1F] dark:text-white line-clamp-2">
                  {r.title}
                </p>
                <p className="text-xs text-slate-400">{r.readMinutes} min read →</p>
              </Link>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}
