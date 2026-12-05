"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import type { SingleCourseData } from "@/lib/course-data";
import { StarLadder } from "@/components/ui/StarLadder";
import { Mascot } from "@/components/ui/Mascot";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function ProgressPage() {
  const [course, setCourse] = useState<SingleCourseData | null>(null);
  const [completedCount, setCompletedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/course/catalog")
      .then((r) => r.json())
      .then((d) => {
        setCourse(d.course || null);
        if (d.progressMap) {
          const done = Object.values(d.progressMap).filter(
            (p) => (p as { completed?: boolean }).completed
          ).length;
          setCompletedCount(done);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalParts = course
    ? course.chapters.reduce((a, c) => a + c.parts.length, 0)
    : 0;

  return (
    <div className="min-h-screen bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex items-center gap-4">
          <Mascot mood={completedCount > 0 ? "celebrating" : "happy"} className="w-16 h-16 shrink-0" />
          <div>
            <Badge variant="teal" className="mb-1">Learning Progress</Badge>
            <h1 className="font-serif text-3xl text-forest">Your Star Ladder &amp; Next Step</h1>
          </div>
        </div>

        <StarLadder completedCount={completedCount} totalCount={totalParts} />

        {loading ? (
          <Card className="p-8 text-center text-sm text-muted">Loading progress...</Card>
        ) : !course ? (
          <Card className="p-8 text-center space-y-3">
            <p className="text-sm text-muted">No live course loaded yet. Connect Supabase and seed your course.</p>
            <Link href="/course">
              <Button variant="primary">Open Course</Button>
            </Link>
          </Card>
        ) : (
          <Card className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase text-peacock font-bold">What To Do Next</p>
              <h2 className="font-serif text-xl text-forest">{course.title}</h2>
              <p className="text-xs text-muted flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> {completedCount} of {totalParts} parts completed
              </p>
            </div>
            <Link href="/course">
              <Button variant="primary">
                Continue Course <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  );
}
