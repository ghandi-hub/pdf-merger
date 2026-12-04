<script lang="ts">
  import Icon from "./Icon.svelte";
</script>

<header class="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
  <div class="flex items-center gap-2.5">
    <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
      <Icon name="merge-git" size={17} />
    </div>
    <div>
      <h1 class="text-sm font-semibold text-gray-900">PDF Merger</h1>
      <p class="text-xs text-gray-500">Local document merging</p>
    </div>
  </div>
  <div class="flex items-center gap-1.5 text-xs text-gray-400" title="All processing happens on your device">
    <Icon name="shield-check" size={14} />
    <span>100% offline</span>
  </div>
</header>
