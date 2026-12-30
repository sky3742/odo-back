<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { Submission } from "@/schemas/car";
  import { TIERS } from "@/services/car";

  const tierColors = [
    "bg-emerald-50 text-emerald-700 border-emerald-200",
    "bg-amber-50 text-amber-700 border-amber-200",
    "bg-orange-50 text-orange-700 border-orange-200",
  ];

  let { last, elapsedDays }: { last: Submission; elapsedDays: number } = $props();
</script>

<div class="mt-5">
  <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
    Max odometer today
  </p>
  <div class="grid grid-cols-3 gap-2">
    {#each TIERS as tier, i (tier.label)}
      <div class={cn("rounded-lg border p-2.5", tierColors[i])}>
        <div class="flex items-baseline justify-between">
          <span class="text-[10px] font-bold uppercase">{tier.cashback}%</span>
        </div>
        <p class="mt-1 text-sm font-bold tabular-nums">
          {Math.round(last.odometer + tier.max * elapsedDays).toLocaleString()}
        </p>
        <p class="text-[10px] opacity-60">km</p>
      </div>
    {/each}
  </div>
</div>
