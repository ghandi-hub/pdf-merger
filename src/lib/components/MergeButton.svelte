<script lang="ts">
  import Icon from "./Icon.svelte";

  let {
    disabled = false,
    busy = false,
    documentCount = 0,
    onMerge,
  }: {
    disabled?: boolean;
    busy?: boolean;
    documentCount?: number;
    onMerge: () => void;
  } = $props();
</script>

<button
  type="button"
  class="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors
    hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
    disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
  {disabled}
  onclick={onMerge}
>
  {#if busy}
    <Icon name="loader" size={16} class="animate-spin" />
    <span>Merging...</span>
  {:else}
    <Icon name="merge-git" size={16} />
    <span>Merge PDF</span>
    {#if documentCount > 0}
      <span class="rounded bg-blue-500 px-1.5 py-0.5 text-xs font-medium">{documentCount}</span>
    {/if}
  {/if}
</button>
