import { Resend } from "resend";
import { brandConfig } from "@/config/brand";

export interface EmailResult {
  ok: boolean;
  mocked?: boolean;
  id?: string;
  error?: string;
}

export interface EmailProvider {
  sendReceipt(params: {
    to: string;
    studentName: string;
    amountInr: number;
    paymentId: string;
  }): Promise<EmailResult>;
  sendRefundConfirmation(params: {
    to: string;
    studentName: string;
    amountInr: number;
    paymentId: string;
  }): Promise<EmailResult>;
  sendExpiryReminder(params: {
    to: string;
    studentName: string;
    expiresAt: string;
  }): Promise<EmailResult>;
  sendTestEmail(params: { to: string }): Promise<EmailResult>;
}

function getAppUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || "https://instatnka-yt-olhn.vercel.app").replace(/\/$/, "");
}

function getFromAddress() {
  // Without a verified custom domain, Resend allows sending to your own account email from onboarding@resend.dev
  return process.env.EMAIL_FROM || `${brandConfig.name} <onboarding@resend.dev>`;
}

function wrapEmailLayout(title: string, bodyHtml: string, cta?: { label: string; href: string }) {
  return `
  <div style="background:#FFFEF7;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#142341;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid rgba(20,35,65,0.12);border-radius:16px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#142341,#0B1528);padding:24px 28px;color:#FFFFFF;">
        <div style="font-size:20px;font-weight:800;letter-spacing:-0.02em;">
          ${brandConfig.logoText}<span style="color:#F5B041;">${brandConfig.logoMark}</span>
        </div>
        <h1 style="margin:10px 0 0;font-size:22px;line-height:1.3;color:#FFFFFF;">${title}</h1>
      </div>
      <div style="padding:28px;font-size:15px;line-height:1.65;color:#24344D;">
        ${bodyHtml}
        ${
          cta
            ? `<div style="margin-top:24px;">
                <a href="${cta.href}" style="display:inline-block;background:#E85D3F;color:#FFFFFF;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:999px;font-size:14px;">
                  ${cta.label} →
                </a>
              </div>`
            : ""
        }
      </div>
      <div style="padding:18px 28px;background:#F7F5EE;border-top:1px solid rgba(20,35,65,0.08);font-size:12px;color:#64748B;">
        ${brandConfig.name} • Need help? Reply to ${brandConfig.supportEmail}
      </div>
    </div>
  </div>`;
}

class ResendEmailProvider implements EmailProvider {
  private async send(to: string, subject: string, html: string): Promise<EmailResult> {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.info(`[MockEmail] To: ${to} | Subject: ${subject}`);
      return { ok: true, mocked: true };
    }

    try {
      const resend = new Resend(apiKey);
      const { data, error } = await resend.emails.send({
        from: getFromAddress(),
        to,
        subject,
        html,
      });

      if (error) {
        return { ok: false, error: error.message || "Resend rejected the email." };
      }

      return { ok: true, id: data?.id };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to send email via Resend.",
      };
    }
  }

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
    const appUrl = getAppUrl();
    const html = wrapEmailLayout(
      "Your Course Access is Unlocked!",
      `<p>Hi <strong>${studentName}</strong>,</p>
       <p>Thank you for enrolling in <strong>${brandConfig.name} — 2026 Current Affairs Year-End Course</strong>!</p>
       <div style="background:#FFFEF7;border:1px solid rgba(20,35,65,0.12);border-radius:12px;padding:14px 16px;margin:16px 0;">
         <div><strong>Amount Paid:</strong> ₹${amountInr}</div>
         <div><strong>Payment ID:</strong> <code>${paymentId}</code></div>
         <div><strong>Login Email:</strong> ${to}</div>
       </div>
       <p>Sign in anytime with <strong>${to}</strong> to watch all lessons, read the slide e-books, and download your GST invoice.</p>`,
      { label: "Open My Course Dashboard", href: `${appUrl}/dashboard` }
    );

    return this.send(
      to,
      `${brandConfig.name} — Course Unlocked & Payment Receipt (₹${amountInr})`,
      html
    );
  }

  async sendRefundConfirmation({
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
    const html = wrapEmailLayout(
      "Refund Processed",
      `<p>Hi <strong>${studentName}</strong>,</p>
       <p>Your refund of <strong>₹${amountInr}</strong> for payment ID <code>${paymentId}</code> has been processed and your course access has been closed.</p>
       <p>Refunds typically reflect in your original payment method within 5–7 business days.</p>`
    );

    return this.send(to, `${brandConfig.name} — Refund Confirmation (₹${amountInr})`, html);
  }

  async sendExpiryReminder({
    to,
    studentName,
    expiresAt,
  }: {
    to: string;
    studentName: string;
    expiresAt: string;
  }) {
    const appUrl = getAppUrl();
    const dateStr = new Date(expiresAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const html = wrapEmailLayout(
      "Your Course Access Expires Soon",
      `<p>Hi <strong>${studentName}</strong>,</p>
       <p>Just a quick reminder that your access to <strong>${brandConfig.name}</strong> expires on <strong>${dateStr}</strong>.</p>
       <p>Log in now to finish your remaining video parts and review your saved notes.</p>`,
      { label: "Resume Revision", href: `${appUrl}/dashboard` }
    );

    return this.send(to, `${brandConfig.name} — Access Expiring on ${dateStr}`, html);
  }

  async sendTestEmail({ to }: { to: string }) {
    const appUrl = getAppUrl();
    const html = wrapEmailLayout(
      "Resend Email is Connected!",
      `<p>Your <strong>${brandConfig.name}</strong> platform is successfully connected to <strong>Resend</strong>.</p>
       <p>Automated payment receipts, refund confirmations, and course expiry reminders are ready to send.</p>`,
      { label: "Open Admin Console", href: `${appUrl}/admin` }
    );

    return this.send(to, `${brandConfig.name} — Resend Test Email Successful`, html);
  }
}

export function getEmailProvider(): EmailProvider {
  return new ResendEmailProvider();
}
