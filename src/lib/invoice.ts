import { brandConfig } from "@/config/brand";

export interface InvoiceInput {
  invoiceNumber: string;
  issuedDate: string;
  buyerName: string;
  buyerEmail: string;
  courseTitle: string;
  totalPaise: number;
  gstBps?: number;
}

export function buildGstInvoiceHtml(input: InvoiceInput): string {
  const gstBps = input.gstBps ?? 1800;
  const totalInr = input.totalPaise / 100;
  const taxableInr = totalInr / (1 + gstBps / 10000);
  const gstInr = totalInr - taxableInr;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Tax Invoice ${input.invoiceNumber}</title>
  <style>
    body { font-family: system-ui, sans-serif; color: #142341; max-width: 720px; margin: 32px auto; padding: 24px; }
    .box { border: 1px solid #cbd5e1; border-radius: 12px; padding: 24px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { border-bottom: 1px solid #e2e8f0; padding: 10px 8px; text-align: left; font-size: 14px; }
    .right { text-align: right; }
  </style>
</head>
<body>
  <div class="box">
    <h2>TAX INVOICE</h2>
    <p><strong>Supplier:</strong> ${brandConfig.legalBusinessName}<br/>
    <strong>GSTIN:</strong> ${brandConfig.gstNumber}<br/>
    <strong>Invoice #:</strong> ${input.invoiceNumber} • <strong>Date:</strong> ${input.issuedDate}</p>
    <p><strong>Billed To:</strong> ${input.buyerName} (${input.buyerEmail})</p>
    <table>
      <thead>
        <tr><th>Description (SAC 999293)</th><th class="right">Taxable</th><th class="right">GST (18%)</th><th class="right">Total</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>${input.courseTitle}</td>
          <td class="right">₹${taxableInr.toFixed(2)}</td>
          <td class="right">₹${gstInr.toFixed(2)}</td>
          <td class="right"><strong>₹${totalInr.toFixed(2)}</strong></td>
        </tr>
      </tbody>
    </table>
    <p style="font-size:12px;color:#55627a;margin-top:20px;">This is a computer-generated invoice. Confirm GST treatment with your chartered accountant.</p>
  </div>
</body>
</html>`;
}
