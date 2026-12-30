<script lang="ts">
  import { CalendarDays, Fuel } from "@lucide/svelte";
  import Stats from "@/components/tracker/Stats.svelte";
  import SubmissionHistory from "@/components/tracker/SubmissionHistory.svelte";
  import SubmissionModal from "@/components/tracker/SubmissionModal.svelte";
  import TierLimits from "@/components/tracker/TierLimits.svelte";
  import type { Car } from "@/schemas/car";
  import { getStats, nextDate } from "@/services/car";
  import { formatDate, today } from "@/utils/date";

  let {
    car,
    onAddSubmission,
    onDeleteSubmission,
  }: {
    car: Car;
    onAddSubmission: (date: string, odometer: number) => Promise<void>;
    onDeleteSubmission: (id: string) => void;
  } = $props();

  let isSubmissionModalOpen = $state(false);
  const last = $derived(car.submissions.at(-1));
  const previous = $derived(car.submissions.at(-2));
  const stats = $derived(previous && last ? getStats(previous, last) : null);
  const eligibleDate = $derived(last ? nextDate(last.date) : null);
  const tooEarly = $derived(eligibleDate ? today() < eligibleDate : false);
  const elapsedToday = $derived(
    last
      ? Math.max(
          0,
          Math.floor(
            (new Date(`${today()}T00:00:00`).getTime() -
              new Date(`${last.date}T00:00:00`).getTime()) /
              86400000,
          ),
        )
      : 0,
  );

  function removeSubmission(id: string) {
    if (window.confirm("Delete this submission?")) onDeleteSubmission(id);
  }
</script>

<div class="mt-2">
  <h2 class="text-lg font-bold tracking-tight">{car.identifier}</h2>

  {#if stats}
    <Stats average={stats.average} tier={stats.tier} cashback={stats.cashback} />
  {:else}
    <div class="mt-5 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 p-4">
      <p class="text-sm font-semibold text-emerald-800">Start with your first reading</p>
      <p class="mt-1 text-xs leading-relaxed text-emerald-600">
        Add a second reading at least 10 days later to see your average and tier.
      </p>
    </div>
  {/if}

  <div
    class="mt-5 flex items-center justify-between rounded-xl border border-gray-100 bg-white px-4 py-3"
  >
    <div class="flex items-center gap-2 text-sm text-gray-500">
      <CalendarDays size={14} class="text-gray-400" />
      {#if last}
        <span>
          Next:
          <span class="font-medium text-gray-700">{formatDate(nextDate(last.date))}</span>
        </span>
      {:else}
        <span>Ready when you are</span>
      {/if}
    </div>
    <button
      type="button"
      onclick={() => (isSubmissionModalOpen = true)}
      disabled={tooEarly}
      class="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 active:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-emerald-600"
    >
      <Fuel size={13} />
      Add
    </button>
  </div>

  {#if last}
    <TierLimits {last} elapsedDays={elapsedToday} />
  {/if}
  <SubmissionHistory {car} onDelete={removeSubmission} />

  {#if isSubmissionModalOpen}
    <SubmissionModal
      {last}
      onClose={() => (isSubmissionModalOpen = false)}
      onSave={async (date, odometer) => {
        await onAddSubmission(date, odometer);
        isSubmissionModalOpen = false;
      }}
    />
  {/if}
</div>
