import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

/** Create a one-page PDF containing the given text. */
export async function createTestPdf(text: string, width = 612, height = 792): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([width, height]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  page.drawText(text, { x: 50, y: 700, size: 24, font, color: rgb(0, 0, 0) });
  return doc.save();
}
