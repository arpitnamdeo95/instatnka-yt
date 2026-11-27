import { describe, it, expect } from "vitest";
import crypto from "crypto";
import { PDFDocument } from "pdf-lib";
import { hasAccess, canRegisterDevice } from "@/lib/access";
import { calculateNextStreak, getIstDateString } from "@/lib/ist";
import { scheduleLeitnerReview } from "@/lib/leitner";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { watermarkPdf, generateCertificatePdf } from "@/lib/pdf";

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
});
