<script lang="ts">
  import Icon from "./Icon.svelte";

  let {
    onFilesDropped,
    onBrowse,
    disabled = false,
  }: {
    onFilesDropped: (paths: string[]) => void;
    onBrowse: () => void;
    disabled?: boolean;
  } = $props();

  let dragOver = $state(false);

  function handleDragOver(event: DragEvent) {
    if (disabled) return;
    event.preventDefault();
    dragOver = true;
  }

  function handleDragLeave(event: DragEvent) {
    if (disabled) return;
    // Only reset when leaving the dropzone itself, not child elements.
    if (event.currentTarget === event.target) dragOver = false;
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    dragOver = false;
    if (disabled) return;
    // In Tauri the webview drop event carries no usable native paths.
    // The OS-level drag is handled via the Tauri drag-drop event in +page.svelte;
    // this handler covers in-webview fallbacks only.
  }

  function handleKeydown(event: KeyboardEvent) {
    if (disabled) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onBrowse();
    }
  }
</script>

<div
  role="button"
  tabindex={disabled ? -1 : 0}
  aria-label="Drop PDF files here or press Enter to browse"
  class="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors
    {dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-blue-400 hover:bg-gray-50'}
    {disabled ? 'pointer-events-none opacity-50' : ''}"
  ondragover={handleDragOver}
  ondragleave={handleDragLeave}
  ondrop={handleDrop}
  onclick={() => !disabled && onBrowse()}
  onkeydown={handleKeydown}
>
  <div
    class="mb-3 flex h-12 w-12 items-center justify-center rounded-full
      {dragOver ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}"
  >
    <Icon name="upload-cloud" size={24} />
  </div>
  <p class="text-sm font-medium text-gray-700">
    {dragOver ? "Drop PDF files to add them" : "Drop PDF files here"}
  </p>
  <p class="mt-1 text-xs text-gray-500">or <span class="font-medium text-blue-600">browse files</span></p>
  <p class="mt-3 text-xs text-gray-400">PDF files only · stays on your device</p>
</div>
