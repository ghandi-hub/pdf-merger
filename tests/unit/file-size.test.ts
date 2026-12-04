import { describe, expect, it } from "vitest";
import { formatFileSize } from "../../src/lib/utils/file-size";

describe("formatFileSize", () => {
  it("formats bytes", () => {
    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(512)).toBe("512 B");
  });

  it("formats kilobytes", () => {
    expect(formatFileSize(1024)).toBe("1.0 KB");
    expect(formatFileSize(2500)).toBe("2.4 KB");
  });

  it("formats megabytes", () => {
    expect(formatFileSize(2.4 * 1024 * 1024)).toBe("2.4 MB");
  });

  it("formats gigabytes", () => {
    expect(formatFileSize(3.1 * 1024 * 1024 * 1024)).toBe("3.1 GB");
  });

  it("handles invalid input", () => {
    expect(formatFileSize(-5)).toBe("0 B");
    expect(formatFileSize(NaN)).toBe("0 B");
  });
});
