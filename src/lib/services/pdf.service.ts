import { PDFDocument } from "pdf-lib";
import { validatePdfBytes, type PdfValidationResult } from "./validation.service";

export interface MergeSource {
  name: string;
  bytes: Uint8Array;
}

export interface MergeOutput {
  bytes: Uint8Array;
  pageCount: number;
  perDocumentPages: number[];
}

/**
 * Validate every source document, then merge them in the given order.
 * Encrypted or invalid documents fail the whole merge with a descriptive error.
 */
export async function validateAndMergePdf(sources: MergeSource[]): Promise<MergeOutput> {
  if (sources.length < 2) {
    throw new Error("At least two PDF documents are required to merge.");
  }

  const validations: PdfValidationResult[] = [];
  for (const source of sources) {
    const result = await validatePdfBytes(source.bytes);
    validations.push(result);
    if (!result.valid) {
      if (result.encrypted) {
        throw new Error(
          `"${source.name}" is password-protected. Encrypted PDFs cannot be merged.`
        );
      }
      throw new Error(`"${source.name}" is not a valid PDF document.`);
    }
  }

  const merged = await PDFDocument.create();
  const perDocumentPages: number[] = [];

  for (const source of sources) {
    const doc = await PDFDocument.load(source.bytes, {
      ignoreEncryption: false,
      updateMetadata: false,
    });
    const indices = doc.getPageIndices();
    const pages = await merged.copyPages(doc, indices);
    for (const page of pages) merged.addPage(page);
    perDocumentPages.push(indices.length);
  }

  const bytes = await merged.save({ useObjectStreams: true });
  return { bytes, pageCount: merged.getPageCount(), perDocumentPages };
}
