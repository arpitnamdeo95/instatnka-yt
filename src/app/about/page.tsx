import React from "react";
import Link from "next/link";
import { brandConfig } from "@/config/brand";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-cream py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="font-serif text-3xl sm:text-4xl text-forest">About {brandConfig.name}</h1>
        <Card className="p-6 space-y-4 text-sm text-ink leading-relaxed">
          <p>
            {brandConfig.name} ({brandConfig.legalBusinessName}) builds focused, mobile-first Current Affairs and General Knowledge courses designed for fast revision on any smartphone.
          </p>
          <p>
            Our {brandConfig.course.titleEn} distills a full year of appointments, budgets, schemes, awards, sports, and science updates into 15–20 minute lessons and slide-style e-books.
          </p>
          <Link href="/" className="inline-block pt-2">
            <Button variant="primary">Explore the Course</Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
