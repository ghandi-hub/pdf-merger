<script lang="ts">
  import Icon from "./Icon.svelte";

  let {
    message,
    kind = "info",
    onDismiss,
  }: {
    message: string;
    kind?: "info" | "error" | "success";
    onDismiss: () => void;
  } = $props();

  const palette = {
    info: "border-gray-200 bg-gray-900 text-white",
    error: "border-red-300 bg-red-600 text-white",
    success: "border-green-300 bg-green-600 text-white",
  };
</script>

{#if message}
  <div
    class="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-lg border px-4 py-2.5 text-sm font-medium shadow-lg
      {palette[kind]}"
    role="status"
  >
    <div class="flex items-center gap-2.5">
      <Icon name={kind === "success" ? "check-circle" : kind === "error" ? "alert-circle" : "file-text"} size={15} />
      <span>{message}</span>
      <button type="button" class="opacity-70 hover:opacity-100" aria-label="Dismiss" onclick={onDismiss}>
        <Icon name="x" size={13} />
      </button>
    </div>
  </div>
{/if}
