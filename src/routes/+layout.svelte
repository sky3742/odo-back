<script lang="ts">
  import "../app.css";
  import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar.svelte";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();
</script>

<ServiceWorkerRegistrar />
{@render children()}
