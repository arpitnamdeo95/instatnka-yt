"use client";

import React from "react";
import { Plus, Award, Clock } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AdminMockTestsPage() {
  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Mock Test Builder
          </h1>
          <p className="text-sm text-slate-500">
            Configure sections, duration, negative marking, and certificate pass marks.
          </p>
        </div>
        <Button variant="primary">
          <Plus className="h-4 w-4" /> Create Mock Test
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="success">Published</Badge>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> 30 mins
            </span>
          </div>
          <h2 className="font-display font-bold text-slate-900">
            SSC CGL Tier-1: Current Affairs & GK Full Mock #1
          </h2>
          <p className="text-xs text-slate-600">
            Negative Marking: -0.50 • Certificate Threshold: 60%
          </p>
          <div className="flex gap-2 pt-2">
            <Button variant="outline" size="sm">Manage Questions</Button>
            <Button variant="ghost" size="sm">
              <Award className="h-4 w-4" /> Settings
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
