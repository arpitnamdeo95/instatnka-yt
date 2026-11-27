import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getContentBySlug } from "@/lib/queries/content";
import { ContentDetailClient } from "@/components/content/ContentDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { content } = await getContentBySlug(slug);
  return {
    title: content.title_en,
    description: `Free preview quiz, Leitner flashcards, and PDF notes for ${content.title_en} (${content.month}).`,
    openGraph: {
      title: content.title_en,
      description: `Master ${content.title_en} for SSC & Railway exams on InstantKA.`,
      type: "article",
    },
  };
}

async function ContentDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { content, topic, questions, flashcards, pdfId } = await getContentBySlug(slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: content.title_en,
    description: `SSC & Railway Current Affairs class: ${content.title_en}`,
    embedUrl: `https://www.youtube.com/embed/${content.youtube_id}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ContentDetailClient
        content={content}
        topic={topic}
        questions={questions}
        flashcards={flashcards}
        pdfId={pdfId}
      />
    </>
  );
}

export default function ContentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12 text-sm text-slate-500">Loading class...</div>}>
      <ContentDetailLoader params={params} />
    </Suspense>
  );
}
