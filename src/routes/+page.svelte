<script lang="ts">
  import { onMount } from "svelte";
  import { getCurrentWebview } from "@tauri-apps/api/webview";
  import { revealItemInDir } from "@tauri-apps/plugin-opener";
  import AppHeader from "$lib/components/AppHeader.svelte";
  import FileDropzone from "$lib/components/FileDropzone.svelte";
  import PdfFileList from "$lib/components/PdfFileList.svelte";
  import MergeButton from "$lib/components/MergeButton.svelte";
  import ProcessingIndicator from "$lib/components/ProcessingIndicator.svelte";
  import StatusMessage from "$lib/components/StatusMessage.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import ConfirmationDialog from "$lib/components/ConfirmationDialog.svelte";
  import Toast from "$lib/components/Toast.svelte";
  import { pdfState } from "$lib/stores/pdf-state.svelte";
  import { pickPdfFiles } from "$lib/services/file.service";
  import { hasPdfExtension } from "$lib/services/validation.service";
  import { formatFileSize } from "$lib/utils/file-size";

  let confirmClearOpen = $state(false);
  let osDragActive = $state(false);
  let toastMessage = $state("");
  let toastKind = $state<"info" | "error" | "success">("info");
  let toastTimer: ReturnType<typeof setTimeout> | undefined;

  function showToast(message: string, kind: "info" | "error" | "success" = "info") {
    toastMessage = message;
    toastKind = kind;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toastMessage = ""), 4000);
  }

  async function browseFiles() {
    const paths = await pickPdfFiles();
    if (!paths || paths.length === 0) return;
    const rejected = paths.filter((p) => !hasPdfExtension(p));
    const accepted = await pdfState.addPaths(paths.filter(hasPdfExtension));
    if (rejected.length > 0) {
      showToast(`${rejected.length} file(s) skipped: only PDF files are supported`, "error");
    } else if (accepted > 0) {
      showToast(`${accepted} file(s) added`, "success");
    }
  }

  function openOutputFolder(path: string) {
    revealItemInDir(path).catch(() => showToast("Could not open the output folder", "error"));
  }

  onMount(() => {
    let unlisten: (() => void) | undefined;
    getCurrentWebview()
      .onDragDropEvent((event) => {
        if (event.payload.type === "enter" || event.payload.type === "over") {
          osDragActive = true;
        } else if (event.payload.type === "leave") {
          osDragActive = false;
        } else if (event.payload.type === "drop") {
          osDragActive = false;
          const paths = event.payload.paths;
          const rejected = paths.filter((p) => !hasPdfExtension(p));
          pdfState.addPaths(paths.filter(hasPdfExtension)).then((accepted) => {
            if (rejected.length > 0) {
              showToast(`${rejected.length} file(s) skipped: only PDF files are supported`, "error");
            } else if (accepted > 0) {
              showToast(`${accepted} file(s) added`, "success");
            } else if (paths.length > 0 && rejected.length === 0) {
              showToast("Those files are already in the list", "info");
            }
          });
        }
      })
      .then((fn) => (unlisten = fn));
    return () => unlisten?.();
  });
</script>

<div class="flex h-screen flex-col bg-gray-50">
  <AppHeader />

  <main class="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 overflow-y-auto px-6 py-6">
    <div>
      <h2 class="text-lg font-semibold text-gray-900">Merge PDF Documents</h2>
      <p class="mt-0.5 text-sm text-gray-500">
        Combine multiple PDF files into one document, right on your computer.
      </p>
    </div>

    <FileDropzone onFilesDropped={(paths) => pdfState.addPaths(paths)} onBrowse={browseFiles} />

    <section aria-label="Selected files">
      <div class="mb-2 flex items-center justify-between">
        <h3 class="text-sm font-semibold text-gray-700">
          Selected files ({pdfState.totalCount})
        </h3>
        {#if pdfState.totalCount > 0}
          <button
            type="button"
            class="text-xs font-medium text-gray-500 hover:text-red-600"
            onclick={() => (confirmClearOpen = true)}
          >
            Clear all
          </button>
        {/if}
      </div>

      {#if pdfState.totalCount === 0}
        <div class="rounded-lg border border-gray-200 bg-white">
          <EmptyState onBrowse={browseFiles} />
        </div>
      {:else}
        <PdfFileList
          files={pdfState.files}
          onRemove={pdfState.removeFile}
          onMove={pdfState.moveFile}
        />
      {/if}
    </section>

    {#if pdfState.totalCount > 0}
      <p class="text-xs text-gray-500">
        {pdfState.totalCount} document{pdfState.totalCount === 1 ? "" : "s"} · Total{" "}
        {formatFileSize(pdfState.totalSize)}
      </p>
    {/if}

    <ProcessingIndicator status={pdfState.status} />

    <StatusMessage
      error={pdfState.errorMessage}
      success={pdfState.successMessage}
      outputPath={pdfState.lastResult?.outputPath ?? null}
      onDismissError={pdfState.dismissError}
      onDismissSuccess={pdfState.dismissSuccess}
      onOpenFolder={openOutputFolder}
    />

    <MergeButton
      disabled={!pdfState.canMerge}
      busy={pdfState.busy}
      documentCount={pdfState.totalCount}
      onMerge={() => pdfState.mergeAndSave()}
    />

    <p class="pb-2 text-center text-xs text-gray-400">
      Files are processed locally on your device. Nothing is uploaded.
    </p>
  </main>

  {#if osDragActive}
    <div class="pointer-events-none fixed inset-0 z-40 border-4 border-blue-500 border-dashed bg-blue-500/5">
      <div class="flex h-full items-center justify-center">
        <span class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg">
          Drop PDF files to add them
        </span>
      </div>
    </div>
  {/if}

  <ConfirmationDialog
    open={confirmClearOpen}
    title="Clear all files?"
    message="This removes all selected documents from the list. Your original files on disk are not affected."
    confirmLabel="Clear all"
    destructive
    onConfirm={() => {
      pdfState.clearAll();
      confirmClearOpen = false;
      showToast("All files cleared", "info");
    }}
    onCancel={() => (confirmClearOpen = false)}
  />

  <Toast message={toastMessage} kind={toastKind} onDismiss={() => (toastMessage = "")} />
</div>
