import { describe, it, expect } from "vitest";
import crypto from "crypto";
import { PDFDocument } from "pdf-lib";
import { hasAccess, canRegisterDevice } from "@/lib/access";
import { calculateNextStreak, getIstDateString } from "@/lib/ist";
import { scheduleLeitnerReview } from "@/lib/leitner";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { watermarkPdf, generateCertificatePdf } from "@/lib/pdf";
import { calculateLedgerEntry } from "@/lib/ledger";
import { getVideoProvider } from "@/lib/video/provider";
import { validateProductionEnv, assertNoDemoRowsInProduction } from "@/lib/env-guard";
import { checkRateLimit } from "@/lib/rate-limit";
import { buildGstInvoiceHtml } from "@/lib/invoice";
import { pgUuid } from "@/lib/validation";

describe("Access Control & Device Limits", () => {
  it("grants access during 7-day trial", () => {
    const future = new Date(Date.now() + 3 * 86400_000).toISOString();
    expect(hasAccess({ role: "student", trial_ends_at: future }, [])).toBe(true);
  });

  it("denies access after trial if no active subscription", () => {
    const past = new Date(Date.now() - 86400_000).toISOString();
    expect(hasAccess({ role: "student", trial_ends_at: past }, [])).toBe(false);
  });

  it("grants access with active subscription even after trial ends", () => {
    const past = new Date(Date.now() - 86400_000).toISOString();
    const starts = new Date(Date.now() - 86400_000).toISOString();
    const ends = new Date(Date.now() + 300 * 86400_000).toISOString();
    expect(
      hasAccess({ role: "student", trial_ends_at: past }, [
        { is_active: true, starts_at: starts, ends_at: ends },
      ])
    ).toBe(true);
  });

  it("always grants access to admin", () => {
    const past = new Date(Date.now() - 86400_000).toISOString();
    expect(hasAccess({ role: "admin", trial_ends_at: past }, [])).toBe(true);
  });

  it("enforces max 2 active devices", () => {
    expect(canRegisterDevice(["d1"], "d2").allowed).toBe(true);
    expect(canRegisterDevice(["d1", "d2"], "d2").allowed).toBe(true);
    expect(canRegisterDevice(["d1", "d2"], "d3")).toEqual({
      allowed: false,
      reason: "LIMIT_REACHED",
    });
  });
});

describe("IST Daily Streak & Leitner Flashcards", () => {
  it("computes IST date string", () => {
    const utcMidnight = new Date("2026-11-27T00:00:00Z");
    expect(getIstDateString(utcMidnight)).toBe("2026-11-27");
  });

  it("increments streak on consecutive IST days and resets after missed day", () => {
    expect(calculateNextStreak(3, 5, "2026-11-26", "2026-11-27")).toEqual({
      current: 4,
      longest: 5,
      lastActivityDate: "2026-11-27",
    });

    expect(calculateNextStreak(4, 5, "2026-11-24", "2026-11-27")).toEqual({
      current: 1,
      longest: 5,
      lastActivityDate: "2026-11-27",
    });
  });

  it("promotes Leitner box on Knew it and resets to 1 on Forgot", () => {
    const now = new Date("2026-11-27T00:00:00Z");
    const up = scheduleLeitnerReview(2, true, now);
    expect(up.box).toBe(3);

    const down = scheduleLeitnerReview(4, false, now);
    expect(down.box).toBe(1);
  });
});

describe("Razorpay Webhook & PDF Generation", () => {
  it("verifies valid Razorpay HMAC signature and rejects invalid", () => {
    const secret = "test_webhook_secret";
    const body = JSON.stringify({ event: "payment.captured" });
    const sig = crypto.createHmac("sha256", secret).update(body).digest("hex");

    expect(verifyRazorpayWebhookSignature(body, sig, secret)).toBe(true);
    expect(verifyRazorpayWebhookSignature(body, "bad_sig", secret)).toBe(false);
    expect(verifyRazorpayWebhookSignature(body, null, secret)).toBe(false);
  });

  it("stamps watermark onto PDF and generates certificate PDF", async () => {
    const doc = await PDFDocument.create();
    doc.addPage([400, 400]);
    const raw = await doc.save();

    const watermarked = await watermarkPdf(raw, "+919876543210");
    expect(watermarked.byteLength).toBeGreaterThan(raw.byteLength);

    const cert = await generateCertificatePdf({
      studentName: "Rahul Kumar",
      testTitle: "SSC CGL Mock #1",
      scoreText: "85%",
      issuedDate: "27 Nov 2026",
      code: "IKA-2026-TEST",
    });
    expect(cert.byteLength).toBeGreaterThan(500);
  });

  it("calculates partner revenue ledger accurately across share bases and refunds", () => {
    const netSale = calculateLedgerEntry({
      grossPaise: 49900,
      gstBps: 1800,
      gatewayFeePaise: 1180,
      shareBps: 3000,
      shareBase: "net_of_fees_and_gst",
    });
    expect(netSale.gstPaise).toBeGreaterThan(0);
    expect(netSale.netPaise).toBe(49900 - netSale.gstPaise - 1180);
    expect(netSale.partnerSharePaise).toBe(Math.round((netSale.netPaise * 3000) / 10000));

    const refundedSale = calculateLedgerEntry({
      grossPaise: 49900,
      gstBps: 1800,
      gatewayFeePaise: 1180,
      refundPaise: 49900,
      shareBps: 3000,
      shareBase: "net_of_fees_and_gst",
    });
    expect(refundedSale.netPaise).toBe(0);
    expect(refundedSale.partnerSharePaise).toBe(0);
  });

  it("returns expiring playback URL from swappable video provider", () => {
    const res = getVideoProvider().getSignedPlaybackUrl("demo-preview-video-id", 1800);
    expect(res.playbackUrl).toContain("http");
    expect(res.expiresAt).toBeGreaterThan(Math.floor(Date.now() / 1000));
  });

  it("blocks production startup with test keys or demo rows", () => {
    const envCheck = validateProductionEnv({
      NODE_ENV: "production",
      NEXT_PUBLIC_RAZORPAY_KEY_ID: "rzp_test_123",
    });
    expect(envCheck.ok).toBe(false);
    expect(envCheck.errors.length).toBeGreaterThan(0);

    expect(() =>
      assertNoDemoRowsInProduction([{ is_demo: true }], "production")
    ).toThrow();
    expect(() =>
      assertNoDemoRowsInProduction([{ is_demo: false }], "production")
    ).not.toThrow();
  });

  it("enforces sliding-window rate limits and generates GST invoice HTML", () => {
    const k = `test_${Date.now()}`;
    expect(checkRateLimit(k, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(k, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(k, 2, 60_000).allowed).toBe(false);

    const html = buildGstInvoiceHtml({
      invoiceNumber: "INV-001",
      issuedDate: "2026-12-04",
      buyerName: "Rahul",
      buyerEmail: "rahul@example.com",
      courseTitle: "2026 Current Affairs",
      totalPaise: 49900,
    });
    expect(html).toContain("TAX INVOICE");
    expect(html).toContain("499.00");
  });

  it("validates both Postgres seed UUIDs and RFC v4 UUIDs", () => {
    expect(pgUuid().safeParse("11111111-1111-1111-1111-111111111111").success).toBe(true);
    expect(pgUuid().safeParse("33333333-3333-3333-3333-333333333302").success).toBe(true);
    expect(pgUuid().safeParse(crypto.randomUUID()).success).toBe(true);
    expect(pgUuid().safeParse("not-a-uuid").success).toBe(false);
  });
});
