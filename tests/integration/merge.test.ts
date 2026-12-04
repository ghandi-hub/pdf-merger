import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { validateAndMergePdf, type MergeSource } from "../../src/lib/services/pdf.service";

/** Create a one-page PDF containing the given text, with a distinct page size per variant. */
async function createTestPdf(text: string, width = 612, height = 792): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([width, height]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  page.drawText(text, { x: 50, y: 700, size: 24, font, color: rgb(0, 0, 0) });
  return doc.save();
}

function source(name: string, bytes: Uint8Array): MergeSource {
  return { name, bytes };
}

describe("validateAndMergePdf", () => {
  it("merges two PDFs in order with correct page count", async () => {
    const a = await createTestPdf("A");
    const b = await createTestPdf("B");
    const result = await validateAndMergePdf([source("a.pdf", a), source("b.pdf", b)]);

    expect(result.pageCount).toBe(2);
    expect(result.perDocumentPages).toEqual([1, 1]);

    const merged = await PDFDocument.load(result.bytes);
    expect(merged.getPageCount()).toBe(2);
    expect(merged.getPage(0).getWidth()).toBe(612);
    expect(merged.getPage(1).getWidth()).toBe(612);
  });

  it("merges three or more PDFs", async () => {
    const sources = await Promise.all(
      ["x", "y", "z"].map((t) => createTestPdf(t, 200, 300))
    );
    const result = await validateAndMergePdf(sources.map((bytes, i) => source(`f${i}.pdf`, bytes)));
    expect(result.pageCount).toBe(3);
  });

  it("preserves page ordering via distinct page dimensions", async () => {
    const a = await createTestPdf("first", 612, 792); // letter
    const b = await createTestPdf("second", 595, 842); // a4
    const c = await createTestPdf("third", 420, 595); // a5
    const result = await validateAndMergePdf([source("a.pdf", a), source("b.pdf", b), source("c.pdf", c)]);

    const merged = await PDFDocument.load(result.bytes);
    const sizes = merged.getPages().map((p) => `${Math.round(p.getWidth())}x${Math.round(p.getHeight())}`);
    expect(sizes).toEqual(["612x792", "595x842", "420x595"]);
  });

  it("preserves multi-page ordering", async () => {
    const doc1 = await PDFDocument.create();
    doc1.addPage([100, 100]);
    doc1.addPage([200, 200]);
    const doc2 = await PDFDocument.create();
    doc2.addPage([300, 300]);

    const result = await validateAndMergePdf([
      source("1.pdf", await doc1.save()),
      source("2.pdf", await doc2.save()),
    ]);
    expect(result.pageCount).toBe(3);
    expect(result.perDocumentPages).toEqual([2, 1]);

    const merged = await PDFDocument.load(result.bytes);
    const widths = merged.getPages().map((p) => p.getWidth());
    expect(widths).toEqual([100, 200, 300]);
  });

  it("rejects empty input", async () => {
    await expect(validateAndMergePdf([])).rejects.toThrow(/at least two/i);
  });

  it("rejects a single document", async () => {
    const a = await createTestPdf("only");
    await expect(validateAndMergePdf([source("a.pdf", a)])).rejects.toThrow(/at least two/i);
  });

  it("rejects invalid PDF bytes", async () => {
    const bad = new TextEncoder().encode("definitely not a pdf");
    const good = await createTestPdf("ok");
    await expect(
      validateAndMergePdf([source("bad.pdf", bad), source("good.pdf", good)])
    ).rejects.toThrow(/not a valid PDF/);
  });

  it("reports the offending document name", async () => {
    const good = await createTestPdf("ok");
    const bad = new TextEncoder().encode("garbage bytes here");
    await expect(
      validateAndMergePdf([source("good.pdf", good), source("broken.pdf", bad)])
    ).rejects.toThrow(/broken\.pdf/);
  });

  it("keeps original source bytes unchanged", async () => {
    const a = await createTestPdf("A");
    const before = a.slice();
    const b = await createTestPdf("B");
    await validateAndMergePdf([source("a.pdf", a), source("b.pdf", b)]);
    expect(Buffer.from(a).equals(Buffer.from(before))).toBe(true);
  });
});
