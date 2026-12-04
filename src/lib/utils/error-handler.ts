import type { AppError, ErrorKind } from "../types/pdf.types";

/** Map any thrown value to a safe, user understandable AppError. */
export function toAppError(error: unknown, kind: ErrorKind = "unknown"): AppError {
  if (isAppError(error)) return error;

  const raw = error instanceof Error ? error.message : String(error);
  return { kind: resolveKind(raw, kind), message: friendlyMessage(resolveKind(raw, kind), raw) };
}

function isAppError(value: unknown): value is AppError {
  return (
    typeof value === "object" &&
    value !== null &&
    "kind" in value &&
    "message" in value &&
    typeof (value as AppError).message === "string"
  );
}

function resolveKind(raw: string, fallback: ErrorKind): ErrorKind {
  const lower = raw.toLowerCase();
  if (lower.includes("encrypt") || lower.includes("password")) return "encrypted-pdf";
  if (lower.includes("no such file") || lower.includes("not found") || lower.includes("file not found"))
    return "missing-file";
  if (lower.includes("denied") || lower.includes("permission") || lower.includes("access"))
    return "unreadable-file";
  if (lower.includes("no space") || lower.includes("not enough space") || lower.includes("disk full") || lower.includes("storage"))
    return "disk-full";
  if (lower.includes("write") || lower.includes("save")) return "write-failure";
  if (
    lower.includes("invalid pdf") ||
    lower.includes("corrupt") ||
    lower.includes("parse") ||
    lower.includes("expected") ||
    lower.includes("eof") ||
    lower.includes("failed to load")
  )
    return "invalid-pdf";
  return fallback;
}

function friendlyMessage(kind: ErrorKind, raw: string): string {
  switch (kind) {
    case "invalid-pdf":
      return "One of the selected files is not a valid or readable PDF document.";
    case "encrypted-pdf":
      return "Password-protected PDFs are not supported. Remove the password protection and try again.";
    case "unreadable-file":
      return "A selected file could not be read. Check that the file is accessible and try again.";
    case "missing-file":
      return "A selected file no longer exists on disk. Remove it from the list and re-add the file.";
    case "write-failure":
      return "The merged PDF could not be saved to the chosen location. Pick another folder or filename.";
    case "disk-full":
      return "Not enough disk space to save the merged PDF. Free up space and try again.";
    case "duplicate-file":
      return "That file is already in the list.";
    case "unsupported-file":
      return "Only PDF files (.pdf) are supported.";
    case "unknown":
    default:
      return `An unexpected problem occurred: ${sanitize(raw)}`;
  }
}

/** Strip paths and long internals from raw messages before showing them. */
function sanitize(raw: string): string {
  const cleaned = raw.replace(/([A-Za-z]:\\|\/)[^\s"']+/g, "<file>").replace(/\s+/g, " ").trim();
  return cleaned.length > 160 ? `${cleaned.slice(0, 160)}...` : cleaned;
}
