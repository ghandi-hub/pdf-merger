<script lang="ts">
  import Icon from "./Icon.svelte";
  import type { ProcessingStatus } from "../types/pdf.types";

  let { status }: { status: ProcessingStatus } = $props();

  const busy = $derived(
    status === "loading" || status === "validating" || status === "merging" || status === "saving"
  );

  const label = $derived.by(() => {
    switch (status) {
      case "loading":
        return "Loading files...";
      case "validating":
        return "Validating documents...";
      case "merging":
        return "Merging PDF documents...";
      case "saving":
        return "Saving merged PDF...";
      default:
        return "";
    }
  });
</script>

{#if busy}
  <div class="flex items-center gap-2.5 rounded-lg border border-blue-100 bg-blue-50 px-4 py-2.5" role="status">
    <Icon name="loader" size={16} class="animate-spin text-blue-600" />
    <span class="text-sm font-medium text-blue-700">{label}</span>
  </div>
{/if}
