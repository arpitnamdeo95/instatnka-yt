import { Resend } from "resend";

export interface EmailProvider {
  sendReceipt(params: {
    to: string;
    studentName: string;
    amountInr: number;
    paymentId: string;
  }): Promise<{ ok: boolean }>;
}

class ResendEmailProvider implements EmailProvider {
  async sendReceipt({
    to,
    studentName,
    amountInr,
    paymentId,
  }: {
    to: string;
    studentName: string;
    amountInr: number;
    paymentId: string;
  }) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.info(`[MockEmail] Receipt to ${to}: ₹${amountInr} (${paymentId})`);
      return { ok: true };
    }
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: process.env.EMAIL_FROM || "InstantKA <noreply@instantka.com>",
      to,
      subject: "InstantKA Payment Receipt — Yearly All-Access Pass",
      html: `<p>Hi ${studentName},</p><p>Thank you for subscribing to <strong>InstantKA</strong>! Your payment of <strong>₹${amountInr}</strong> (ID: ${paymentId}) is confirmed.</p><p>Happy revising!</p>`,
    });
    return { ok: true };
  }
}

export function getEmailProvider(): EmailProvider {
  return new ResendEmailProvider();
}
