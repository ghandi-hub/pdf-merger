<script lang="ts">
  import Icon from "./Icon.svelte";
  import type { PdfFileInfo } from "../types/pdf.types";
  import { formatFileSize } from "../utils/file-size";

  let {
    file,
    index,
    dragging = false,
    onRemove,
    onDragStart,
    onDragOver,
    onDrop,
  }: {
    file: PdfFileInfo;
    index: number;
    dragging?: boolean;
    onRemove: (id: string) => void;
    onDragStart: (index: number) => void;
    onDragOver: (index: number) => void;
    onDrop: () => void;
  } = $props();
</script>

<li
  class="flex items-center gap-3 rounded-lg border bg-white px-3 py-2.5 transition-shadow
    {dragging ? 'border-blue-400 shadow-md' : 'border-gray-200'}"
  draggable="true"
  ondragstart={() => onDragStart(index)}
  ondragover={(e) => {
    e.preventDefault();
    onDragOver(index);
  }}
  ondrop={(e) => {
    e.preventDefault();
    onDrop();
  }}
>
  <span class="cursor-grab text-gray-300 hover:text-gray-500" aria-hidden="true">
    <Icon name="grip-vertical" size={16} />
  </span>
  <span
    class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-gray-100 text-xs font-semibold text-gray-600"
  >
    {String(index + 1).padStart(2, "0")}
  </span>
  <span class="flex min-w-0 flex-1 items-center gap-2">
    <Icon name="file-text" size={16} class="shrink-0 text-red-400" />
    <span class="truncate text-sm text-gray-800" title={file.path}>{file.name}</span>
  </span>
  <span class="shrink-0 text-xs tabular-nums text-gray-500">{formatFileSize(file.size)}</span>
  <button
    type="button"
    class="shrink-0 rounded p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
    aria-label="Remove {file.name}"
    onclick={() => onRemove(file.id)}
  >
    <Icon name="x" size={14} />
  </button>
</li>
