import React from "react";
import { Mascot } from "@/components/ui/Mascot";
import { StarLadder } from "@/components/ui/StarLadder";
import { Card, Badge, Skeleton } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "Design System",
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen bg-cream py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-10">
        <div>
          <Badge variant="violet">Internal Design System (Noindex)</Badge>
          <h1 className="font-serif text-4xl text-forest mt-2">InstantKA UI Tokens &amp; States</h1>
        </div>

        {/* Color Swatches */}
        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-xl text-forest">Color Tokens</h2>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs font-mono">
            {[
              { name: "Ivory", bg: "bg-cream border" },
              { name: "Navy", bg: "bg-forest text-cream" },
              { name: "Indigo", bg: "bg-forest-2 text-cream" },
              { name: "Gold", bg: "bg-gold text-forest" },
              { name: "Coral", bg: "bg-terracotta text-cream" },
              { name: "Teal", bg: "bg-peacock text-cream" },
            ].map((c) => (
              <div key={c.name} className={`h-16 rounded-xl flex items-center justify-center font-bold ${c.bg}`}>
                {c.name}
              </div>
            ))}
          </div>
        </Card>

        {/* Mascot Moods */}
        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-xl text-forest">Mascot States</h2>
          <div className="flex flex-wrap gap-6">
            <Mascot mood="happy" />
            <Mascot mood="thinking" />
            <Mascot mood="celebrating" />
          </div>
        </Card>

        {/* Buttons & Badges */}
        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-xl text-forest">Buttons &amp; Badges</h2>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="teal">Navy / Teal</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="default">Default</Badge>
            <Badge variant="violet">Teal Outline</Badge>
            <Badge variant="teal">Dark Pill</Badge>
            <Badge variant="amber">Gold Crest</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="danger">Error</Badge>
          </div>
        </Card>

        {/* Star Ladder & Skeletons */}
        <StarLadder completedCount={3} totalCount={6} />
        <Card className="p-6 space-y-3">
          <h2 className="font-serif text-xl text-forest">Loading Skeletons</h2>
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
        </Card>
      </div>
    </div>
  );
}
