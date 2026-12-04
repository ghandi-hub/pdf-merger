import { describe, expect, it } from "vitest";
import { toAppError } from "../../src/lib/utils/error-handler";

describe("toAppError", () => {
  it("passes through AppError values", () => {
    const err = { kind: "encrypted-pdf" as const, message: "protected" };
    expect(toAppError(err)).toBe(err);
  });

  it("maps encryption errors", () => {
    const result = toAppError(new Error("Input document is encrypted"));
    expect(result.kind).toBe("encrypted-pdf");
    expect(result.message).toContain("password");
  });

  it("maps missing file errors", () => {
    const result = toAppError(new Error("no such file or directory"));
    expect(result.kind).toBe("missing-file");
  });

  it("maps disk full errors", () => {
    const result = toAppError(new Error("There is not enough space on the disk"));
    expect(result.kind).toBe("disk-full");
  });

  it("maps invalid pdf errors", () => {
    const result = toAppError(new Error("Failed to parse PDF document"));
    expect(result.kind).toBe("invalid-pdf");
  });

  it("sanitizes file paths from raw messages", () => {
    const result = toAppError(new Error("Cannot read C:\\Users\\secret\\report.pdf"));
    expect(result.message).not.toContain("secret");
  });

  it("handles non-Error throws", () => {
    const result = toAppError("something odd happened");
    expect(result.kind).toBe("unknown");
    expect(result.message).toContain("odd");
  });
});
