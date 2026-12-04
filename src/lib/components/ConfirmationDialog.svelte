<script lang="ts">
  let {
    open,
    title,
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    destructive = false,
    onConfirm,
    onCancel,
  }: {
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
  } = $props();

  function handleKeydown(event: KeyboardEvent) {
    if (!open) return;
    if (event.key === "Escape") onCancel();
    if (event.key === "Enter") onConfirm();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
    role="dialog"
    aria-modal="true"
    aria-label={title}
    tabindex="-1"
    onclick={onCancel}
    onkeydown={null}
  >
    <div
      role="document"
      class="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
      onclick={(e) => e.stopPropagation()}
      onkeydown={null}
    >
      <h2 class="text-base font-semibold text-gray-900">{title}</h2>
      <p class="mt-2 text-sm text-gray-600">{message}</p>
      <div class="mt-5 flex justify-end gap-2">
        <button
          type="button"
          class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          onclick={onCancel}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          class="rounded-lg px-3 py-1.5 text-sm font-semibold text-white
            {destructive ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}"
          onclick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
{/if}
