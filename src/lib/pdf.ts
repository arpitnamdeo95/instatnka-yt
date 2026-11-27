import { PDFDocument, rgb, degrees, StandardFonts } from "pdf-lib";

/**
 * Stamps a light diagonal watermark (student phone or email) onto every page of a PDF.
 */
export async function watermarkPdf(
  pdfBytes: Uint8Array | ArrayBuffer,
  watermarkText: string
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pages = pdfDoc.getPages();

  for (const page of pages) {
    const { width, height } = page.getSize();
    page.drawText(`InstantKA • ${watermarkText}`, {
      x: width * 0.16,
      y: height * 0.35,
      size: 28,
      font,
      color: rgb(0.39, 0.4, 0.95),
      opacity: 0.16,
      rotate: degrees(35),
    });
    page.drawText(`Licensed to ${watermarkText}`, {
      x: 24,
      y: 16,
      size: 9,
      font,
      color: rgb(0.45, 0.48, 0.55),
      opacity: 0.7,
    });
  }

  return pdfDoc.save();
}

/**
 * Generates a downloadable PDF certificate for a passed mock test.
 */
export async function generateCertificatePdf(data: {
  studentName: string;
  testTitle: string;
  scoreText: string;
  issuedDate: string;
  code: string;
}): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([842, 595]); // A4 landscape
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Border
  page.drawRectangle({
    x: 28,
    y: 28,
    width: 786,
    height: 539,
    borderColor: rgb(0.39, 0.4, 0.95),
    borderWidth: 4,
  });

  page.drawText("INSTANTKA CERTIFICATE OF ACHIEVEMENT", {
    x: 165,
    y: 480,
    size: 24,
    font: fontBold,
    color: rgb(0.04, 0.07, 0.16),
  });

  page.drawText("This is to certify that", {
    x: 345,
    y: 410,
    size: 16,
    font: fontRegular,
    color: rgb(0.28, 0.33, 0.41),
  });

  page.drawText(data.studentName, {
    x: 421 - data.studentName.length * 8,
    y: 355,
    size: 30,
    font: fontBold,
    color: rgb(0.08, 0.72, 0.65),
  });

  page.drawText(`has successfully completed ${data.testTitle}`, {
    x: 190,
    y: 295,
    size: 16,
    font: fontRegular,
    color: rgb(0.15, 0.2, 0.3),
  });

  page.drawText(`Score: ${data.scoreText}   •   Issued: ${data.issuedDate}`, {
    x: 245,
    y: 245,
    size: 15,
    font: fontBold,
    color: rgb(0.39, 0.4, 0.95),
  });

  page.drawText(`Verify at: https://instantka.com/verify/${data.code}`, {
    x: 240,
    y: 90,
    size: 12,
    font: fontRegular,
    color: rgb(0.4, 0.45, 0.52),
  });

  return pdfDoc.save();
}
