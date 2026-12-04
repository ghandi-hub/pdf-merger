import { describe, expect, it } from "vitest";
import { validateAndMergePdf, type MergeSource } from "../../src/lib/services/pdf.service";
import { createTestPdf } from "./fixtures";

// Text extraction via pdfjs-dist legacy build, which runs in Node.
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

async function extractPageTexts(bytes: Uint8Array): Promise<string[]> {
  const loadingTask = pdfjs.getDocument({
    data: bytes.slice(),
    isEvalSupported: false,
    standardFontDataUrl: new URL("../../node_modules/pdfjs-dist/standard_fonts/", import.meta.url).href,
  });
  const doc = await loadingTask.promise;
  const texts: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    texts.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" ").trim());
  }
  await loadingTask.destroy();
  return texts;
}

describe("merged text ordering", () => {
  it("preserves recognizable text in the user-selected order", async () => {
    const alpha = await createTestPdf("ALPHA-DOC");
    const beta = await createTestPdf("BETA-DOC");
    const gamma = await createTestPdf("GAMMA-DOC");

    const result = await validateAndMergePdf([
      { name: "a.pdf", bytes: alpha },
      { name: "b.pdf", bytes: beta },
      { name: "c.pdf", bytes: gamma },
    ]);

    const texts = await extractPageTexts(result.bytes);
    expect(texts).toEqual(["ALPHA-DOC", "BETA-DOC", "GAMMA-DOC"]);
  });

  it("reflects a reordering of the same documents", async () => {
    const alpha = await createTestPdf("ALPHA-DOC");
    const beta = await createTestPdf("BETA-DOC");

    const result = await validateAndMergePdf([
      { name: "b.pdf", bytes: beta },
      { name: "a.pdf", bytes: alpha },
    ]);

    const texts = await extractPageTexts(result.bytes);
    expect(texts).toEqual(["BETA-DOC", "ALPHA-DOC"]);
  });
});
