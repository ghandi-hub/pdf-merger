import { PDFDocument } from "pdf-lib";

export interface PdfValidationResult {
  valid: boolean;
  encrypted: boolean;
  pageCount: number;
  error?: string;
}

/** Check the file extension is .pdf (case-insensitive). */
export function hasPdfExtension(fileName: string): boolean {
  return fileName.toLowerCase().endsWith(".pdf");
}

/**
 * Validate actual PDF content, not just the extension.
 * Detects the %PDF- signature and password protection.
 */
export async function validatePdfBytes(bytes: Uint8Array): Promise<PdfValidationResult> {
  if (bytes.length < 5 || !hasPdfSignature(bytes)) {
    return { valid: false, encrypted: false, pageCount: 0, error: "not a PDF file" };
  }

  try {
    const doc = await PDFDocument.load(bytes, {
      ignoreEncryption: false,
      updateMetadata: false,
    });
    return { valid: true, encrypted: false, pageCount: doc.getPageCount() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const encrypted = /encrypt|password/i.test(message);
    return { valid: false, encrypted, pageCount: 0, error: message };
  }
}

function hasPdfSignature(bytes: Uint8Array): boolean {
  // %PDF- may be preceded by a small amount of junk per the PDF spec.
  const limit = Math.min(bytes.length, 1024);
  const marker = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"
  for (let i = 0; i + 5 <= limit; i++) {
    let match = true;
    for (let j = 0; j < 5; j++) {
      if (bytes[i + j] !== marker[j]) {
        match = false;
        break;
      }
    }
    if (match) return true;
  }
  return false;
}

/** Detect duplicates by absolute path. */
export function isDuplicatePath(paths: string[], path: string): boolean {
  const normalize = (p: string) => p.toLowerCase().replace(/\//g, "\\");
  const target = normalize(path);
  return paths.some((p) => normalize(p) === target);
}
