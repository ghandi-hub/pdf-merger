import type { MergeResult, PdfFileInfo, ProcessingStatus } from "../types/pdf.types";
import { toAppError } from "../utils/error-handler";
import { isDuplicatePath } from "../services/validation.service";
import * as fileService from "../services/file.service";
import { validateAndMergePdf, type MergeSource } from "../services/pdf.service";

const STATUS_LABELS: Record<ProcessingStatus, string> = {
  idle: "Ready",
  loading: "Loading files...",
  validating: "Validating files...",
  merging: "Merging documents...",
  saving: "Saving merged PDF...",
  completed: "Merged successfully",
  failed: "Merge failed",
  cancelled: "Cancelled",
};

function createPdfState() {
  let files = $state<PdfFileInfo[]>([]);
  let status = $state<ProcessingStatus>("idle");
  let errorMessage = $state<string | null>(null);
  let successMessage = $state<string | null>(null);
  let lastResult = $state<MergeResult | null>(null);
  let busy = $derived(
    status === "loading" || status === "validating" || status === "merging" || status === "saving"
  );
  let canMerge = $derived(files.length >= 2 && !busy);

  function setStatus(next: ProcessingStatus) {
    status = next;
  }

  function resetMessages() {
    errorMessage = null;
    successMessage = null;
    lastResult = null;
  }

  /** Add files from paths (picker or drag-drop). Duplicates are skipped. */
  async function addPaths(paths: string[]): Promise<number> {
    if (paths.length === 0) return 0;
    resetMessages();
    setStatus("loading");
    const existing = files.map((f) => f.path);
    const added: PdfFileInfo[] = [];
    for (const path of paths) {
      if (!path.toLowerCase().endsWith(".pdf")) continue;
      if (isDuplicatePath(existing, path)) continue;
      try {
        const size = await fileService.getFileSize(path);
        const name = path.split(/[\\/]/).pop() ?? path;
        added.push({ id: crypto.randomUUID(), name, path, size });
        existing.push(path);
      } catch (error) {
        setStatus("failed");
        errorMessage = toAppError(error, "unreadable-file").message;
        return added.length;
      }
    }
    files = [...files, ...added];
    setStatus(files.length > 0 ? "idle" : "idle");
    return added.length;
  }

  function removeFile(id: string) {
    files = files.filter((f) => f.id !== id);
    resetMessages();
    if (status !== "idle") setStatus("idle");
  }

  /** Reorder via drag-and-drop: move item at fromIndex to toIndex. */
  function moveFile(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return;
    if (fromIndex < 0 || fromIndex >= files.length) return;
    if (toIndex < 0 || toIndex >= files.length) return;
    const next = [...files];
    const [item] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, item);
    files = next;
  }

  function clearAll() {
    files = [];
    resetMessages();
    setStatus("idle");
  }

  function dismissError() {
    errorMessage = null;
    if (status === "failed") setStatus("idle");
  }

  function dismissSuccess() {
    successMessage = null;
    lastResult = null;
    if (status === "completed") setStatus("idle");
  }

  /** Full merge workflow: read, validate, merge, save-as, write. */
  async function mergeAndSave(): Promise<void> {
    if (!canMerge) return;
    resetMessages();

    try {
      setStatus("loading");
      const sources: MergeSource[] = [];
      for (const file of files) {
        try {
          const bytes = await fileService.readPdfFile(file.path);
          sources.push({ name: file.name, bytes });
        } catch (error) {
          throw toAppError(error, "missing-file");
        }
      }

      setStatus("validating");
      // Validation happens inside merge (loads every document first).
      setStatus("merging");
      const merged = await validateAndMergePdf(sources);

      setStatus("saving");
      const outputPath = await fileService.pickSavePath();
      if (!outputPath) {
        setStatus("cancelled");
        return;
      }

      try {
        await fileService.writePdfFile(outputPath, merged.bytes);
      } catch (error) {
        throw toAppError(error, "write-failure");
      }

      lastResult = {
        outputPath,
        documentCount: sources.length,
        pageCount: merged.pageCount,
        size: merged.bytes.length,
      };
      successMessage = `Merged ${sources.length} documents (${merged.pageCount} pages) saved successfully.`;
      setStatus("completed");
    } catch (error) {
      errorMessage = toAppError(error).message;
      setStatus("failed");
    }
  }

  return {
    get files() {
      return files;
    },
    get status() {
      return status;
    },
    get statusLabel() {
      return STATUS_LABELS[status];
    },
    get busy() {
      return busy;
    },
    get canMerge() {
      return canMerge;
    },
    get errorMessage() {
      return errorMessage;
    },
    get successMessage() {
      return successMessage;
    },
    get lastResult() {
      return lastResult;
    },
    get totalCount() {
      return files.length;
    },
    get totalSize() {
      return files.reduce((sum, f) => sum + f.size, 0);
    },
    addPaths,
    removeFile,
    moveFile,
    clearAll,
    dismissError,
    dismissSuccess,
    mergeAndSave,
  };
}

export const pdfState = createPdfState();
