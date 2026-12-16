import React from "react";
import Link from "next/link";
import { microgkConfig } from "@/config/microgk";
import {
  getSeedModuleBySlug,
  getSeedQuestionsForModule,
} from "@/lib/microgk-seed";
import { MicroGkPlayer } from "@/components/microgk/MicroGkPlayer";

export async function generateStaticParams() {
  return [{ moduleSlug: microgkConfig.defaultModuleSlug }];
}

export default async function TryModulePage({
  params,
}: {
  params: Promise<{ moduleSlug: string }>;
}) {
  const { moduleSlug } = await params;
  const mod = getSeedModuleBySlug(moduleSlug);

  if (!mod || !mod.isFreeSample) {
    return (
      <div
        className="min-h-screen bg-[#F6F0E3] text-[#14382C] flex items-center justify-center p-6"
        style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
      >
        <div className="w-full max-w-[440px] rounded-3xl bg-[#ECE4D0] p-6 text-center space-y-4">
          <h1
            className="text-2xl font-bold"
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            Module not available as free sample
          </h1>
          <p className="text-base text-[#14382C]/75">
            Start with our free Kerala Current Affairs sample or browse all topics.
          </p>
          <div className="flex flex-col gap-2.5 pt-1">
            <Link
              href={`/try/${microgkConfig.defaultModuleSlug}`}
              className="min-h-[48px] rounded-2xl bg-[#14382C] text-[#F6F0E3] text-base font-semibold flex items-center justify-center"
            >
              Try Free Sample
            </Link>
            <Link
              href="/topics"
              className="min-h-[48px] rounded-2xl border border-[#14382C]/25 text-[#14382C] text-base font-semibold flex items-center justify-center"
            >
              See All Topics
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const questions = getSeedQuestionsForModule(mod.id);
  return <MicroGkPlayer module={mod} questions={questions} />;
}
