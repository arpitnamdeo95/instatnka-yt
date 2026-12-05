"use client";

import React from "react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] bg-cream flex flex-col items-center justify-center px-4 text-center space-y-4">
      <h1 className="font-serif text-3xl text-forest">Something went wrong</h1>
      <p className="text-sm text-muted max-w-md">
        We hit a temporary issue loading this page. Please try again.
      </p>
      <Button variant="primary" onClick={reset}>
        Try Again
      </Button>
    </div>
  );
}
