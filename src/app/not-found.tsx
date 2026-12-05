import React from "react";
import Link from "next/link";
import { Mascot } from "@/components/ui/Mascot";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] bg-cream flex flex-col items-center justify-center px-4 text-center space-y-5">
      <Mascot mood="thinking" className="w-24 h-24" />
      <h1 className="font-serif text-4xl text-forest">Page Not Found</h1>
      <p className="text-sm text-muted max-w-md">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link href="/">
        <Button variant="primary">Back to Home</Button>
      </Link>
    </div>
  );
}
