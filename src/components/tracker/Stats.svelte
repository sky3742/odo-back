<script lang="ts">
  let { average, tier, cashback }: { average: number; tier: string; cashback: number } = $props();
</script>

<div class="mt-5 grid grid-cols-3 gap-2">
  <div class="rounded-lg bg-gray-50 p-3">
    <p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Avg/day</p>
    <p class="mt-1 text-base font-bold tabular-nums">{average.toFixed(1)} km</p>
  </div>
  <div class="rounded-lg bg-emerald-50 p-3">
    <p class="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">Tier</p>
    <p class="mt-1 text-base font-bold text-emerald-700">{tier}</p>
  </div>
  <div class="rounded-lg bg-emerald-50 p-3">
    <p class="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">Cashback</p>
    <p class="mt-1 text-base font-bold text-emerald-700">{cashback}%</p>
  </div>
</div>
