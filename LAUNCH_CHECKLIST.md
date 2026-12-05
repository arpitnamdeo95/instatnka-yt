# Launch Checklist (Prompt 3)

- [x] **Sales Page, Free Preview & Guest Checkout** (`src/app/page.tsx`, `CheckoutModal.tsx`)
- [x] **Idempotent Razorpay Webhook & Auto-Account Creation** (`src/app/api/payments/webhook/route.ts`)
- [x] **Course Player, Bunny Stream Signed URLs & Dynamic Watermark** (`src/components/course/ProtectedVideoPlayer.tsx`, `src/lib/video/provider.ts`)
- [x] **Slide E-Book Viewer & Browser PDF-to-WebP Uploader** (`src/components/course/SlideEbookViewer.tsx`, `src/components/admin/PdfToWebpUploader.tsx`)
- [x] **Forgot Access / Resend Link** (`/forgot-access`, `/api/auth/resend-access`)
- [x] **GST-Ready Tax Invoice** (`src/lib/invoice.ts`, `/api/invoice/[purchaseId]`)
- [x] **Consent-Gated Meta Pixel & Conversions API** (`src/lib/meta.ts`, `ConsentBanner.tsx`, `/api/meta/capi`)
- [x] **Rate Limiting on Leads & Recovery** (`src/lib/rate-limit.ts`)
- [x] **DPDP Data Export & Deletion** (`/api/account/dpdp`)
- [x] **Daily Razorpay Reconciliation & Failed Webhook Queue** (`/api/cron/reconcile`, `/admin/health`)
- [x] **Partner Revenue Ledger & Read-Only Partner Role** (`src/lib/ledger.ts`, `/admin/ledger`, `/partner`)
- [ ] **Production Keys:** Add live Supabase, Razorpay (`rzp_live_`), Bunny Stream, Resend, and Meta CAPI keys in `.env.local` / Vercel.
- [ ] **Legal & Tax Sign-off:** Have `/terms`, `/refund`, `/privacy`, and GST invoice format reviewed by legal/CA before paid ads go live.
- [ ] **Real-Device IG/FB In-App Browser Test:** Verify UPI app switching on a physical Android phone inside Instagram and Facebook in-app browsers.
