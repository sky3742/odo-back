<script lang="ts">
  import TrackerApp from "@/components/tracker/TrackerApp.svelte";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
</script>

<TrackerApp cars={data.cars} />
