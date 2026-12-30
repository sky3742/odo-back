<script lang="ts">
  import { Trash2 } from "@lucide/svelte";
  import { cn } from "@/lib/cn";
  import type { Car } from "@/schemas/car";
  import { getStats } from "@/services/car";
  import { formatDate } from "@/utils/date";

  let { car, onDelete }: { car: Car; onDelete: (id: string) => void } = $props();
  const entries = $derived([...car.submissions].reverse());
</script>

<div class="mt-5">
  <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
    Submission history
  </p>
  {#if entries.length}
    <div class="overflow-hidden rounded-xl border border-gray-100">
      {#each entries as entry, index (entry.id)}
        <div
          class={cn("flex items-center gap-3 px-3.5 py-3", index > 0 && "border-t border-gray-100")}
        >
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm text-gray-500">{formatDate(entry.date)}</span>
              <span class="text-sm font-semibold tabular-nums">
                {entry.odometer.toLocaleString()} km
              </span>
            </div>
            {#if index < entries.length - 1}
              <p class="mt-0.5 text-right text-[11px] text-emerald-600">
                {getStats(
                  car.submissions[car.submissions.length - 2 - index],
                  entry,
                ).average.toFixed(1)}
                km/day
              </p>
            {/if}
          </div>
          <button
            type="button"
            onclick={() => onDelete(entry.id)}
            title="Delete submission"
            class="shrink-0 rounded-lg p-2 text-gray-300 transition-colors hover:bg-red-50 hover:text-red-400"
          >
            <Trash2 size={14} />
          </button>
        </div>
      {/each}
    </div>
  {:else}
    <p
      class="rounded-xl border border-dashed border-gray-200 p-4 text-center text-sm text-gray-400"
    >
      No readings yet.
    </p>
  {/if}
</div>
