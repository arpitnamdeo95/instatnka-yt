import { brandConfig } from "@/config/brand";

export interface InvoiceInput {
  invoiceNumber: string;
  issuedDate: string;
  buyerName: string;
  buyerEmail: string;
  courseTitle: string;
  totalPaise: number;
  gstBps?: number;
  paymentId?: string;
  status?: string;
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildGstInvoiceHtml(input: InvoiceInput): string {
  const gstBps = input.gstBps ?? 1800;
  const gstPct = (gstBps / 100).toFixed(0);
  const halfGstPct = (gstBps / 200).toFixed(0);
  const totalInr = input.totalPaise / 100;
  const taxableInr = totalInr / (1 + gstBps / 10000);
  const gstInr = totalInr - taxableInr;
  const halfGstInr = gstInr / 2;

  const isRefunded = input.status === "refunded";
  const statusLabel = isRefunded ? "REFUNDED" : "PAID IN FULL";
  const statusBg = isRefunded ? "#FEE2E2" : "#C9F269";
  const statusColor = isRefunded ? "#991B1B" : "#141B5E";

  const logoUrl = `${brandConfig.domain}/brand/logo-dark.png`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Tax Invoice ${escapeHtml(input.invoiceNumber)} — ${escapeHtml(brandConfig.name)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: radial-gradient(circle at 12% 10%, rgba(37, 99, 235, 0.12), transparent 40%),
                  radial-gradient(circle at 88% 90%, rgba(255, 200, 21, 0.14), transparent 42%),
                  #F2F3F7;
      color: #181A1F;
      min-height: 100vh;
      padding: 28px 16px 48px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar {
      max-width: 820px;
      margin: 0 auto 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .toolbar-left {
      font-size: 13px;
      font-weight: 600;
      color: #475569;
    }
    .toolbar-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      border: none;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .btn-primary {
      background: linear-gradient(135deg, #2563EB, #141B5E);
      color: #FFFFFF;
      box-shadow: 0 10px 24px -8px rgba(37, 99, 235, 0.55);
    }
    .btn-primary:hover { transform: translateY(-1px); }
    .btn-ghost {
      background: #FFFFFF;
      color: #181A1F;
      border: 1px solid rgba(24, 26, 31, 0.12);
    }
    .stage {
      perspective: 1400px;
      max-width: 820px;
      margin: 0 auto;
    }
    .sheet {
      background: #FFFFFF;
      border-radius: 28px;
      overflow: hidden;
      border: 1px solid rgba(20, 27, 94, 0.08);
      box-shadow:
        0 30px 70px -20px rgba(20, 27, 94, 0.24),
        0 10px 24px -10px rgba(15, 23, 42, 0.08),
        inset 0 1px 0 rgba(255, 255, 255, 0.9);
      transform: translateZ(0);
    }
    .hero {
      position: relative;
      background: linear-gradient(135deg, #141B5E 0%, #1B2A7A 52%, #2563EB 100%);
      color: #FFFFFF;
      padding: 34px 36px;
      overflow: hidden;
    }
    .hero::before {
      content: "";
      position: absolute;
      width: 280px;
      height: 280px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255, 200, 21, 0.26), transparent 70%);
      top: -110px;
      right: -70px;
      pointer-events: none;
    }
    .hero::after {
      content: "";
      position: absolute;
      width: 220px;
      height: 220px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(201, 242, 105, 0.18), transparent 70%);
      bottom: -100px;
      left: -60px;
      pointer-events: none;
    }
    .hero-top {
      position: relative;
      z-index: 1;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      flex-wrap: wrap;
    }
    .brand-logo {
      height: 44px;
      width: auto;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.28);
      display: block;
    }
    .brand-sub {
      margin-top: 8px;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.78);
      letter-spacing: 0.02em;
    }
    .invoice-badge-wrap {
      text-align: right;
    }
    .invoice-title {
      font-size: 28px;
      font-weight: 800;
      letter-spacing: -0.02em;
      line-height: 1.1;
    }
    .status-pill {
      display: inline-block;
      margin-top: 10px;
      padding: 5px 14px;
      border-radius: 999px;
      background: ${statusBg};
      color: ${statusColor};
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.06em;
    }
    .meta-strip {
      position: relative;
      z-index: 1;
      margin-top: 24px;
      padding-top: 18px;
      border-top: 1px solid rgba(255, 255, 255, 0.16);
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }
    .meta-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: rgba(255, 255, 255, 0.65);
      font-weight: 700;
    }
    .meta-value {
      margin-top: 3px;
      font-size: 14px;
      font-weight: 700;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      color: #FFFFFF;
    }
    .body {
      padding: 32px 36px 36px;
    }
    .parties {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
      margin-bottom: 28px;
    }
    .party-card {
      background: #F7F8FC;
      border: 1px solid rgba(20, 27, 94, 0.08);
      border-radius: 18px;
      padding: 18px 20px;
      box-shadow: inset 0 1px 0 #FFFFFF;
    }
    .party-eyebrow {
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #2563EB;
      margin-bottom: 6px;
    }
    .party-name {
      font-size: 16px;
      font-weight: 800;
      color: #141B5E;
      margin-bottom: 6px;
    }
    .party-line {
      font-size: 12.5px;
      color: #475569;
      line-height: 1.55;
    }
    .table-wrap {
      border: 1px solid rgba(20, 27, 94, 0.1);
      border-radius: 18px;
      overflow: hidden;
      margin-bottom: 24px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    thead {
      background: #F1F4FA;
    }
    th {
      padding: 13px 16px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #475569;
      text-align: left;
      border-bottom: 1px solid rgba(20, 27, 94, 0.08);
    }
    td {
      padding: 18px 16px;
      font-size: 14px;
      color: #181A1F;
      border-bottom: 1px solid rgba(20, 27, 94, 0.06);
    }
    tbody tr:last-child td { border-bottom: none; }
    .right { text-align: right; }
    .course-title { font-weight: 700; color: #141B5E; font-size: 15px; }
    .course-sub { font-size: 12px; color: #64748B; margin-top: 3px; }
    .bottom-grid {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      gap: 20px;
      align-items: end;
    }
    .seal-box {
      border: 1.5px dashed rgba(37, 99, 235, 0.35);
      background: linear-gradient(135deg, rgba(37, 99, 235, 0.05), rgba(201, 242, 105, 0.08));
      border-radius: 18px;
      padding: 16px 18px;
    }
    .seal-title {
      font-size: 12px;
      font-weight: 800;
      color: #141B5E;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .seal-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10B981;
      display: inline-block;
    }
    .seal-text {
      margin-top: 6px;
      font-size: 12px;
      color: #475569;
      line-height: 1.5;
    }
    .totals-card {
      background: linear-gradient(145deg, #141B5E, #1E293B);
      color: #FFFFFF;
      border-radius: 20px;
      padding: 20px 22px;
      box-shadow: 0 18px 36px -14px rgba(20, 27, 94, 0.45);
    }
    .tot-row {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.78);
      padding: 4px 0;
    }
    .tot-divider {
      height: 1px;
      background: rgba(255, 255, 255, 0.16);
      margin: 10px 0;
    }
    .tot-grand {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 18px;
      font-weight: 800;
      color: #C9F269;
    }
    .footer-note {
      margin-top: 26px;
      padding-top: 16px;
      border-top: 1px solid rgba(20, 27, 94, 0.08);
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 11.5px;
      color: #64748B;
    }
    @media (max-width: 640px) {
      .hero, .body { padding: 22px 20px; }
      .meta-strip, .parties, .bottom-grid { grid-template-columns: 1fr; }
      .invoice-badge-wrap { text-align: left; }
    }
    @media print {
      body { background: #FFFFFF; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { box-shadow: none; border: 1px solid #E2E8F0; border-radius: 16px; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="toolbar-left">Official GST Tax Invoice • ${escapeHtml(input.invoiceNumber)}</div>
    <div class="toolbar-actions">
      <a href="${escapeHtml(brandConfig.domain)}/dashboard" class="btn btn-ghost">← Dashboard</a>
      <button type="button" onclick="window.print()" class="btn btn-primary">Download / Print PDF</button>
    </div>
  </div>

  <div class="stage">
    <div class="sheet">
      <div class="hero">
        <div class="hero-top">
          <div>
            <img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(brandConfig.name)}" class="brand-logo" />
            <div class="brand-sub">${escapeHtml(brandConfig.legalBusinessName)} • ${escapeHtml(brandConfig.domain.replace(/^https?:\/\//, ""))}</div>
          </div>
          <div class="invoice-badge-wrap">
            <div class="invoice-title">TAX INVOICE</div>
            <div class="status-pill">${statusLabel}</div>
          </div>
        </div>

        <div class="meta-strip">
          <div>
            <div class="meta-label">Invoice Number</div>
            <div class="meta-value">${escapeHtml(input.invoiceNumber)}</div>
          </div>
          <div>
            <div class="meta-label">Issue Date</div>
            <div class="meta-value">${escapeHtml(input.issuedDate)}</div>
          </div>
          <div>
            <div class="meta-label">Payment Reference</div>
            <div class="meta-value">${escapeHtml(input.paymentId || "VERIFIED")}</div>
          </div>
        </div>
      </div>

      <div class="body">
        <div class="parties">
          <div class="party-card">
            <div class="party-eyebrow">Supplier Details</div>
            <div class="party-name">${escapeHtml(brandConfig.legalBusinessName)}</div>
            <div class="party-line">
              <strong>GSTIN:</strong> ${escapeHtml(brandConfig.gstNumber)}<br/>
              <strong>Email:</strong> ${escapeHtml(brandConfig.supportEmail)}<br/>
              <strong>Website:</strong> ${escapeHtml(brandConfig.domain)}
            </div>
          </div>

          <div class="party-card">
            <div class="party-eyebrow">Billed To</div>
            <div class="party-name">${escapeHtml(input.buyerName)}</div>
            <div class="party-line">
              <strong>Email:</strong> ${escapeHtml(input.buyerEmail)}<br/>
              <strong>Access:</strong> 12 Months Online Course + Slide E-Book<br/>
              <strong>Place of Supply:</strong> India (Digital Education)
            </div>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Description (SAC 999293)</th>
                <th class="right">Taxable</th>
                <th class="right">GST (${gstPct}%)</th>
                <th class="right">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div class="course-title">${escapeHtml(input.courseTitle)}</div>
                  <div class="course-sub">HD Video Lessons + Mobile Slide E-Book + Synced Revision Notes</div>
                </td>
                <td class="right">₹${taxableInr.toFixed(2)}</td>
                <td class="right">₹${gstInr.toFixed(2)}</td>
                <td class="right"><strong>₹${totalInr.toFixed(2)}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="bottom-grid">
          <div class="seal-box">
            <div class="seal-title">
              <span class="seal-dot"></span> Digitally Verified Receipt
            </div>
            <div class="seal-text">
              Payment verified via Razorpay. Course access is linked directly to <strong>${escapeHtml(input.buyerEmail)}</strong>.
              CGST (${halfGstPct}%): ₹${halfGstInr.toFixed(2)} • SGST (${halfGstPct}%): ₹${halfGstInr.toFixed(2)}.
            </div>
          </div>

          <div class="totals-card">
            <div class="tot-row">
              <span>Taxable Value</span>
              <span>₹${taxableInr.toFixed(2)}</span>
            </div>
            <div class="tot-row">
              <span>Total GST (${gstPct}%)</span>
              <span>₹${gstInr.toFixed(2)}</span>
            </div>
            <div class="tot-divider"></div>
            <div class="tot-grand">
              <span>Grand Total</span>
              <span>₹${totalInr.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div class="footer-note">
          <span>This is a computer-generated GST tax invoice. No physical signature required.</span>
          <span>${escapeHtml(brandConfig.name)} • ${escapeHtml(brandConfig.supportEmail)}</span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}
