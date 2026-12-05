import React from "react";
import { LedgerConsole } from "@/components/admin/LedgerConsole";

export default function PartnerReadOnlyLedgerPage() {
  return (
    <div className="min-h-screen bg-cream p-4 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <LedgerConsole readOnly />
      </div>
    </div>
  );
}
