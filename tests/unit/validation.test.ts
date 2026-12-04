import { describe, expect, it } from "vitest";
import { hasPdfExtension, isDuplicatePath, validatePdfBytes } from "../../src/lib/services/validation.service";

describe("hasPdfExtension", () => {
  it("accepts .pdf case-insensitively", () => {
    expect(hasPdfExtension("doc.pdf")).toBe(true);
    expect(hasPdfExtension("doc.PDF")).toBe(true);
  });

  it("rejects other extensions", () => {
    expect(hasPdfExtension("doc.txt")).toBe(false);
    expect(hasPdfExtension("doc")).toBe(false);
    expect(hasPdfExtension("pdf")).toBe(false);
  });
});

describe("isDuplicatePath", () => {
  it("detects exact duplicates", () => {
    expect(isDuplicatePath(["C:/a/b.pdf"], "C:/a/b.pdf")).toBe(true);
  });

  it("detects case and separator differences", () => {
    expect(isDuplicatePath(["c:/a/b.pdf"], "C:\\A\\B.PDF")).toBe(true);
  });

  it("accepts distinct paths", () => {
    expect(isDuplicatePath(["C:/a/b.pdf"], "C:/a/c.pdf")).toBe(false);
    expect(isDuplicatePath([], "C:/a/b.pdf")).toBe(false);
  });
});

describe("validatePdfBytes", () => {
  it("rejects a text file", async () => {
    const bytes = new TextEncoder().encode("this is plain text, not a pdf");
    const result = await validatePdfBytes(bytes);
    expect(result.valid).toBe(false);
    expect(result.encrypted).toBe(false);
  });

  it("rejects empty input", async () => {
    const result = await validatePdfBytes(new Uint8Array(0));
    expect(result.valid).toBe(false);
  });

  it("rejects a truncated PDF signature", async () => {
    const bytes = new TextEncoder().encode("%PD");
    const result = await validatePdfBytes(bytes);
    expect(result.valid).toBe(false);
  });
});
