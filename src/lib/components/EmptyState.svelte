<script lang="ts">
  import Icon from "./Icon.svelte";

  let { onBrowse }: { onBrowse: () => void } = $props();
</script>

<div class="flex flex-col items-center py-2 text-center">
  <div class="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-300">
    <Icon name="file-text" size={24} />
  </div>
  <p class="mt-3 text-sm font-medium text-gray-600">No documents selected</p>
  <p class="mt-1 text-xs text-gray-400">Add at least two PDF files to merge them.</p>
  <button
    type="button"
    class="mt-4 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
    onclick={onBrowse}
  >
    Browse files
  </button>
</div>
