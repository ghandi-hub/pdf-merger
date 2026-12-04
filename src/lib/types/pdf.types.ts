export interface PdfFileInfo {
  /** Unique id for list rendering (path + selection index). */
  id: string;
  /** File name without folder, e.g. document-a.pdf */
  name: string;
  /** Absolute path on the local filesystem. */
  path: string;
  /** File size in bytes. */
  size: number;
}

export type ProcessingStatus =
  | "idle"
  | "loading"
  | "validating"
  | "merging"
  | "saving"
  | "completed"
  | "failed"
  | "cancelled";

export interface MergeResult {
  /** Absolute path the merged PDF was written to. */
  outputPath: string;
  /** Number of source documents merged. */
  documentCount: number;
  /** Total number of pages in the merged PDF. */
  pageCount: number;
  /** Size of the merged PDF in bytes. */
  size: number;
}

export type ErrorKind =
  | "invalid-pdf"
  | "encrypted-pdf"
  | "unreadable-file"
  | "missing-file"
  | "write-failure"
  | "disk-full"
  | "duplicate-file"
  | "unsupported-file"
  | "unknown";

export interface AppError {
  kind: ErrorKind;
  message: string;
}
