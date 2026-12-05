import React from "react";
import { Mail, MessageCircle, Building2 } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { Card } from "@/components/ui/Card";

export const metadata = { title: "Contact Support" };

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-cream py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="font-serif text-3xl sm:text-4xl text-forest">Contact &amp; Support</h1>
        <Card className="p-6 space-y-4">
          <div className="flex items-start gap-3">
            <Building2 className="h-5 w-5 text-peacock mt-0.5" />
            <div>
              <p className="font-semibold text-forest">{brandConfig.legalBusinessName}</p>
              <p className="text-xs text-muted">GSTIN: {brandConfig.gstNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm text-forest">
            <Mail className="h-5 w-5 text-terracotta" />
            <a href={`mailto:${brandConfig.supportEmail}`} className="hover:underline">
              {brandConfig.supportEmail}
            </a>
          </div>
          <div className="flex items-center gap-3 text-sm text-forest">
            <MessageCircle className="h-5 w-5 text-emerald-600" />
            <a
              href={`https://wa.me/${brandConfig.supportWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              WhatsApp Support (+{brandConfig.supportWhatsapp})
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}
