import React, { Suspense } from "react";
import { getPublishedClasses } from "@/lib/queries/content";
import { PracticeClient } from "@/components/content/PracticeClient";

async function PracticeLoader() {
  const { classes, topics } = await getPublishedClasses();
  return <PracticeClient classes={classes} topics={topics} />;
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Loading classes...</div>}>
      <PracticeLoader />
    </Suspense>
  );
}
