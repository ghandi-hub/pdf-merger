<script lang="ts">
  import PdfFileItem from "./PdfFileItem.svelte";
  import type { PdfFileInfo } from "../types/pdf.types";

  let {
    files,
    onRemove,
    onMove,
  }: {
    files: PdfFileInfo[];
    onRemove: (id: string) => void;
    onMove: (fromIndex: number, toIndex: number) => void;
  } = $props();

  let dragIndex = $state<number | null>(null);

  function handleDragStart(index: number) {
    dragIndex = index;
  }

  function handleDragOver(index: number) {
    // Preview live reorder while hovering over a target row.
    if (dragIndex === null || dragIndex === index) return;
    onMove(dragIndex, index);
    dragIndex = index;
  }

  function handleDrop() {
    dragIndex = null;
  }
</script>

<ul class="flex max-h-64 flex-col gap-2 overflow-y-auto pr-1" aria-label="Selected PDF documents">
  {#each files as file, index (file.id)}
    <PdfFileItem
      {file}
      {index}
      dragging={dragIndex === index}
      onRemove={onRemove}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    />
  {/each}
</ul>
