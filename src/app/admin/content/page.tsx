"use client";

import React, { useState } from "react";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { DEMO_CLASSES, DEMO_TOPICS } from "@/lib/demo-data";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AdminContentPage() {
  const [classes, setClasses] = useState(DEMO_CLASSES);

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Content Classes & PDFs
          </h1>
          <p className="text-sm text-slate-500">
            Manage YouTube classes, bilingual titles, topics, SEO tags, and protected PDFs.
          </p>
        </div>
        <Button variant="primary">
          <Plus className="h-4 w-4" /> New Content Page
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Title (EN / HI)</th>
                <th className="px-5 py-3.5">Topic</th>
                <th className="px-5 py-3.5">Month</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classes.map((c) => {
                const topic = DEMO_TOPICS.find((t) => t.id === c.topic_id);
                return (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{c.title_en}</p>
                      <p className="text-xs text-slate-500">{c.title_hi}</p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant="violet">{topic?.name_en || "GK"}</Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{c.month}</td>
                    <td className="px-5 py-4">
                      <Badge variant={c.published ? "success" : "default"}>
                        {c.published ? "Published" : "Draft"}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" aria-label="View">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" aria-label="Edit">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600"
                          onClick={() => setClasses((prev) => prev.filter((x) => x.id !== c.id))}
                          aria-label="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
