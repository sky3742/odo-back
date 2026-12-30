<script lang="ts">
  import { onMount } from "svelte";
  import TrackerApp from "@/components/tracker/TrackerApp.svelte";
  import { refreshAll } from "$app/navigation";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  onMount(() => {
    void refreshAll().catch(() => undefined);
  });
</script>

<TrackerApp cars={data.cars} />
