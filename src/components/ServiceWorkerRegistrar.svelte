<script lang="ts">
  import { onMount } from "svelte";
  import { dev, version } from "$app/env";

  onMount(() => {
    if (!dev && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register(`/sw.js?v=${version}`);
    }
  });
</script>
