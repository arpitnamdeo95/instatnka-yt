"use client";

import React, { useState } from "react";
import { UploadCloud, CheckCircle2 } from "lucide-react";

/**
 * Converts an uploaded PDF into optimised WebP page images directly inside the Admin browser
 * using pdfjs-dist and uploads them to the private Supabase `ebooks` bucket.
 */
export function PdfToWebpUploader({
  partId,
  courseId = "11111111-1111-1111-1111-111111111111",
}: {
  partId: string;
  courseId?: string;
}) {
  const [status, setStatus] = useState("");
  const [converting, setConverting] = useState(false);

  const handlePdfSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setConverting(true);
    setStatus("Converting PDF pages to WebP in browser...");

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

      const buf = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: buf }).promise;
      let uploaded = 0;

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;

        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), "image/webp", 0.82)
        );
        if (!blob) continue;

        const form = new FormData();
        form.append("partId", partId);
        form.append("courseId", courseId);
        form.append("pageNumber", String(pageNum));
        form.append("file", blob, `page-${pageNum}.webp`);

        const res = await fetch("/api/admin/ebook-upload", {
          method: "POST",
          body: form,
        });
        if (res.ok) uploaded += 1;
      }

      setStatus(
        uploaded > 0
          ? `Uploaded ${uploaded} of ${pdf.numPages} WebP pages to private storage.`
          : `Converted ${pdf.numPages} pages to WebP (create 'ebooks' bucket & sign in as admin to upload).`
      );
    } catch {
      setStatus("Could not parse PDF in browser. Ensure it is a valid PDF file.");
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="rounded-xl border border-dashed border-forest/25 bg-cream p-3 space-y-2">
      <label className="flex items-center gap-2 text-xs font-semibold text-forest cursor-pointer">
        <UploadCloud className="h-4 w-4 text-peacock" />
        <span>{converting ? "Converting & Uploading..." : "Upload E-Book PDF (Auto-converts to WebP)"}</span>
        <input
          type="file"
          accept="application/pdf"
          disabled={converting}
          onChange={handlePdfSelect}
          className="hidden"
        />
      </label>
      {status && (
        <p className="text-[11px] text-peacock flex items-center gap-1">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{status}</span>
        </p>
      )}
    </div>
  );
}
