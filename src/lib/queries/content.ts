import { createClient } from "@/lib/supabase/server";
import {
  DEMO_CLASSES,
  DEMO_FLASHCARDS,
  DEMO_QUESTIONS,
  DEMO_TOPICS,
  type DemoContentItem,
  type DemoFlashcard,
  type DemoQuestion,
  type DemoTopic,
} from "@/lib/demo-data";

function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return Boolean(url && !url.includes("placeholder"));
}

export async function getPublishedClasses(): Promise<{
  classes: DemoContentItem[];
  topics: DemoTopic[];
}> {
  if (!isSupabaseConfigured()) {
    return { classes: DEMO_CLASSES, topics: DEMO_TOPICS };
  }

  try {
    const supabase = await createClient();
    const [{ data: items }, { data: topics }] = await Promise.all([
      supabase
        .from("content_items")
        .select("id, slug, title_en, title_hi, youtube_id, month, topic_id, published, pdf_files(title)")
        .eq("published", true)
        .order("created_at", { ascending: false }),
      supabase.from("topics").select("id, slug, name_en, name_hi").order("name_en"),
    ]);

    if (!items || items.length === 0) {
      return { classes: DEMO_CLASSES, topics: DEMO_TOPICS };
    }

    const mapped: DemoContentItem[] = items.map((row) => {
      const pdfRel = row.pdf_files as { title?: string } | { title?: string }[] | null;
      const pdfTitle = Array.isArray(pdfRel) ? pdfRel[0]?.title : pdfRel?.title;
      return {
        id: row.id,
        slug: row.slug,
        title_en: row.title_en,
        title_hi: row.title_hi,
        youtube_id: row.youtube_id,
        month: row.month,
        topic_id: row.topic_id || "",
        published: row.published,
        pdf_title: pdfTitle || `${row.slug}.pdf`,
      };
    });

    return {
      classes: mapped,
      topics: topics && topics.length > 0 ? topics : DEMO_TOPICS,
    };
  } catch {
    return { classes: DEMO_CLASSES, topics: DEMO_TOPICS };
  }
}

export async function getContentBySlug(slug: string): Promise<{
  content: DemoContentItem;
  topic: DemoTopic | null;
  questions: DemoQuestion[];
  flashcards: DemoFlashcard[];
  pdfId: string | null;
}> {
  if (!isSupabaseConfigured()) {
    const content = DEMO_CLASSES.find((c) => c.slug === slug) || DEMO_CLASSES[0];
    const topic = DEMO_TOPICS.find((t) => t.id === content.topic_id) || null;
    const questions = DEMO_QUESTIONS.filter((q) => q.content_id === content.id);
    const flashcards = DEMO_FLASHCARDS.filter((f) => f.content_id === content.id);
    return { content, topic, questions, flashcards, pdfId: null };
  }

  try {
    const supabase = await createClient();
    const { data: item } = await supabase
      .from("content_items")
      .select("*, topics(*), pdf_files(id, title)")
      .eq("slug", slug)
      .single();

    if (!item) {
      const content = DEMO_CLASSES.find((c) => c.slug === slug) || DEMO_CLASSES[0];
      const topic = DEMO_TOPICS.find((t) => t.id === content.topic_id) || null;
      return {
        content,
        topic,
        questions: DEMO_QUESTIONS.filter((q) => q.content_id === content.id),
        flashcards: DEMO_FLASHCARDS.filter((f) => f.content_id === content.id),
        pdfId: null,
      };
    }

    const [{ data: questions }, { data: flashcards }] = await Promise.all([
      supabase
        .from("questions")
        .select("*")
        .eq("content_id", item.id)
        .order("preview_order", { ascending: true, nullsFirst: false }),
      supabase.from("flashcards").select("*").eq("content_id", item.id),
    ]);

    const pdfRel = item.pdf_files as
      | { id?: string; title?: string }
      | { id?: string; title?: string }[]
      | null;
    const pdfObj = Array.isArray(pdfRel) ? pdfRel[0] : pdfRel;

    return {
      content: {
        id: item.id,
        slug: item.slug,
        title_en: item.title_en,
        title_hi: item.title_hi,
        youtube_id: item.youtube_id,
        month: item.month,
        topic_id: item.topic_id || "",
        published: item.published,
        pdf_title: pdfObj?.title || `${item.slug}.pdf`,
      },
      topic: item.topics || null,
      questions: (questions as DemoQuestion[]) || [],
      flashcards: (flashcards || []).map((f) => ({ ...f, box: 1 })),
      pdfId: pdfObj?.id || null,
    };
  } catch {
    const content = DEMO_CLASSES.find((c) => c.slug === slug) || DEMO_CLASSES[0];
    return {
      content,
      topic: DEMO_TOPICS.find((t) => t.id === content.topic_id) || null,
      questions: DEMO_QUESTIONS.filter((q) => q.content_id === content.id),
      flashcards: DEMO_FLASHCARDS.filter((f) => f.content_id === content.id),
      pdfId: null,
    };
  }
}
