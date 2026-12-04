<script lang="ts">
  import Icon from "./Icon.svelte";

  let {
    error = null,
    success = null,
    outputPath = null,
    onDismissError,
    onDismissSuccess,
    onOpenFolder,
  }: {
    error: string | null;
    success: string | null;
    outputPath: string | null;
    onDismissError: () => void;
    onDismissSuccess: () => void;
    onOpenFolder: (path: string) => void;
  } = $props();
</script>

{#if error}
  <div
    class="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3"
    role="alert"
  >
    <Icon name="alert-circle" size={17} class="mt-0.5 shrink-0 text-red-500" />
    <div class="min-w-0 flex-1">
      <p class="text-sm font-medium text-red-700">Merge failed</p>
      <p class="mt-0.5 text-sm text-red-600">{error}</p>
    </div>
    <button
      type="button"
      class="shrink-0 rounded p-0.5 text-red-400 hover:bg-red-100 hover:text-red-600"
      aria-label="Dismiss error"
      onclick={onDismissError}
    >
      <Icon name="x" size={14} />
    </button>
  </div>
{/if}

{#if success}
  <div
    class="flex items-start gap-2.5 rounded-lg border border-green-200 bg-green-50 px-4 py-3"
    role="status"
  >
    <Icon name="check-circle" size={17} class="mt-0.5 shrink-0 text-green-600" />
    <div class="min-w-0 flex-1">
      <p class="text-sm font-medium text-green-700">Success</p>
      <p class="mt-0.5 break-all text-sm text-green-600">{success}</p>
      {#if outputPath}
        <button
          type="button"
          class="mt-2 inline-flex items-center gap-1.5 rounded-md border border-green-300 bg-white px-2.5 py-1 text-xs font-medium text-green-700 hover:bg-green-50"
          onclick={() => onOpenFolder(outputPath)}
        >
          <Icon name="folder" size={13} />
          Open output folder
        </button>
      {/if}
    </div>
    <button
      type="button"
      class="shrink-0 rounded p-0.5 text-green-400 hover:bg-green-100 hover:text-green-600"
      aria-label="Dismiss success message"
      onclick={onDismissSuccess}
    >
      <Icon name="x" size={14} />
    </button>
  </div>
{/if}
