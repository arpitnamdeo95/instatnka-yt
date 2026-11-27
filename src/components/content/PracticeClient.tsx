"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, PlayCircle, FileText, ArrowRight } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import type { DemoContentItem, DemoTopic } from "@/lib/demo-data";
import { Card, Badge } from "@/components/ui/Card";

export function PracticeClient({
  classes,
  topics,
}: {
  classes: DemoContentItem[];
  topics: DemoTopic[];
}) {
  const { locale, t } = useLocale();
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [query, setQuery] = useState("");

  const months = Array.from(new Set(classes.map((c) => c.month)));

  const filtered = classes.filter((item) => {
    const matchesTopic = selectedTopic === "all" || item.topic_id === selectedTopic;
    const matchesMonth = selectedMonth === "all" || item.month === selectedMonth;
    const title = (locale === "hi" ? item.title_hi : item.title_en).toLowerCase();
    const matchesQuery = !query || title.includes(query.toLowerCase());
    return matchesTopic && matchesMonth && matchesQuery;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
          Classes & Topic Practice
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Every YouTube class paired with its quiz, Leitner flashcards, and PDF notes.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("common.search")}
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
        >
          <option value="all">{t("common.allMonths")}</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          value={selectedTopic}
          onChange={(e) => setSelectedTopic(e.target.value)}
          className="h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
        >
          <option value="all">{t("common.allTopics")}</option>
          {topics.map((tp) => (
            <option key={tp.id} value={tp.id}>
              {locale === "hi" ? tp.name_hi : tp.name_en}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-12 text-center text-slate-500">
          No classes match your current filter. Try clearing the search or topic filter.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const topic = topics.find((tp) => tp.id === item.topic_id);
            return (
              <Link key={item.id} href={`/c/${item.slug}`}>
                <Card hover className="p-5 h-full flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="violet">
                        {topic ? (locale === "hi" ? topic.name_hi : topic.name_en) : "GK"}
                      </Badge>
                      <span className="text-xs font-medium text-slate-400">{item.month}</span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                      {locale === "hi" ? item.title_hi : item.title_en}
                    </h2>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-semibold text-indigo-600">
                    <span className="flex items-center gap-1.5">
                      <PlayCircle className="h-4 w-4" /> Video + 5 Free Qs
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" /> PDF <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
