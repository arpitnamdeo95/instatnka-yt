import { Resend } from "resend";
import { brandConfig } from "@/config/brand";

export interface EmailResult {
  ok: boolean;
  mocked?: boolean;
  id?: string;
  error?: string;
}

export interface EmailProvider {
  sendMagicLink(params: {
    to: string;
    signInUrl: string;
    context?: "login" | "resend_access";
  }): Promise<EmailResult>;
  sendReceipt(params: {
    to: string;
    studentName: string;
    amountInr: number;
    paymentId: string;
    magicSignInUrl?: string;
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
  sendBroadcast(params: {
    to: string;
    subject: string;
    title: string;
    message: string;
    ctaLabel?: string;
    ctaHref?: string;
  }): Promise<EmailResult>;
  sendTestEmail(params: { to: string }): Promise<EmailResult>;
}

function getAppUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || "https://instantka.com").replace(/\/$/, "");
}

function getFromAddress() {
  return process.env.EMAIL_FROM || `${brandConfig.name} <noreply@instantka.com>`;
}

function wrapEmailLayout(title: string, bodyHtml: string, cta?: { label: string; href: string }) {
  return `
  <div style="background:#F2F3F7;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#181A1F;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid rgba(24,26,31,0.08);border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(15,23,42,0.06);">
      <div style="background:linear-gradient(135deg,#181A1F,#1D4ED8);padding:26px 28px;color:#FFFFFF;">
        <div style="font-size:20px;font-weight:800;letter-spacing:-0.02em;">
          ${brandConfig.logoText}<span style="color:#C9F269;">${brandConfig.logoMark}</span>
        </div>
        <h1 style="margin:10px 0 0;font-size:22px;line-height:1.3;color:#FFFFFF;">${title}</h1>
      </div>
      <div style="padding:28px;font-size:15px;line-height:1.65;color:#334155;">
        ${bodyHtml}
        ${
          cta
            ? `<div style="margin-top:24px;">
                <a href="${cta.href}" style="display:inline-block;background:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:700;padding:13px 26px;border-radius:999px;font-size:14px;">
                  ${cta.label} →
                </a>
              </div>`
            : ""
        }
      </div>
      <div style="padding:18px 28px;background:#F8F9FB;border-top:1px solid rgba(24,26,31,0.06);font-size:12px;color:#64748B;">
        ${brandConfig.name} • https://instantka.com • Support: ${brandConfig.supportEmail}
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

  async sendMagicLink({
    to,
    signInUrl,
    context = "login",
  }: {
    to: string;
    signInUrl: string;
    context?: "login" | "resend_access";
  }) {
    const isRecovery = context === "resend_access";
    const html = wrapEmailLayout(
      isRecovery ? "Your Fresh Course Access Link" : "Your InstantKA Sign-In Link",
      `<p>Hi there,</p>
       <p>${
         isRecovery
           ? `Here is your fresh one-click access link for <strong>${brandConfig.name}</strong>.`
           : `Click the button below to sign in securely to your <strong>${brandConfig.name}</strong> account.`
       }</p>
       <p style="font-size:13px;color:#64748B;">This link works once and expires shortly for your security. If you didn't request this email, you can safely ignore it.</p>`,
      { label: isRecovery ? "Access My Course Now" : "Sign In to InstantKA", href: signInUrl }
    );

    return this.send(
      to,
      isRecovery
        ? `${brandConfig.name} — Your Course Access Link`
        : `${brandConfig.name} — Sign In Link`,
      html
    );
  }

  async sendReceipt({
    to,
    studentName,
    amountInr,
    paymentId,
    magicSignInUrl,
  }: {
    to: string;
    studentName: string;
    amountInr: number;
    paymentId: string;
    magicSignInUrl?: string;
  }) {
    const appUrl = getAppUrl();
    const html = wrapEmailLayout(
      "Your Course Access is Unlocked!",
      `<p>Hi <strong>${studentName}</strong>,</p>
       <p>Thank you for enrolling in <strong>${brandConfig.name} — 2026 Current Affairs Year-End Course</strong>!</p>
       <div style="background:#F8F9FB;border:1px solid rgba(24,26,31,0.08);border-radius:14px;padding:14px 16px;margin:16px 0;">
         <div><strong>Amount Paid:</strong> ₹${amountInr}</div>
         <div><strong>Payment ID:</strong> <code>${paymentId}</code></div>
         <div><strong>Account Email:</strong> ${to}</div>
       </div>
       <p>Click the button below to enter your course dashboard immediately—all HD lessons, Slide E-Books, and your GST invoice are ready.</p>`,
      {
        label: "Open My Course Dashboard",
        href: magicSignInUrl || `${appUrl}/dashboard`,
      }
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

  async sendBroadcast({
    to,
    subject,
    title,
    message,
    ctaLabel,
    ctaHref,
  }: {
    to: string;
    subject: string;
    title: string;
    message: string;
    ctaLabel?: string;
    ctaHref?: string;
  }) {
    const appUrl = getAppUrl();
    const safeBody = message
      .split(/\n+/)
      .map((p) => `<p>${p.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`)
      .join("");
    const html = wrapEmailLayout(
      title,
      safeBody,
      ctaLabel
        ? { label: ctaLabel, href: ctaHref || `${appUrl}/dashboard` }
        : { label: "Open My Dashboard", href: `${appUrl}/dashboard` }
    );
    return this.send(to, subject, html);
  }

  async sendTestEmail({ to }: { to: string }) {
    const appUrl = getAppUrl();
    const html = wrapEmailLayout(
      "Resend Email is Connected!",
      `<p>Your <strong>${brandConfig.name}</strong> platform is successfully connected to <strong>Resend</strong> via <code>${getFromAddress()}</code>.</p>
       <p>Automated login magic links, payment receipts, refund confirmations, and course expiry reminders are live.</p>`,
      { label: "Open Admin Console", href: `${appUrl}/admin` }
    );

    return this.send(to, `${brandConfig.name} — Resend Email Connected`, html);
  }
}

export function getEmailProvider(): EmailProvider {
  return new ResendEmailProvider();
}
