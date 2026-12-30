<script lang="ts">
  import { onMount } from "svelte";
  import Modal from "@/components/tracker/Modal.svelte";
  import type { Submission } from "@/schemas/car";
  import { nextDate } from "@/services/car";
  import { formatDate, today } from "@/utils/date";

  let {
    last,
    onClose,
    onSave,
  }: {
    last?: Submission;
    onClose: () => void;
    onSave: (date: string, odometer: number) => Promise<void>;
  } = $props();

  let date = $state(today());
  let odometerInput: HTMLInputElement | undefined = $state();

  onMount(() => odometerInput?.focus());
  let odometer = $state("");
  const value = $derived(Number(odometer));
  const eligibleDate = $derived(last ? nextDate(last.date) : null);
  const dateTooSoon = $derived(eligibleDate ? date < eligibleDate : false);
  const readingTooLow = $derived(Boolean(last && odometer && value <= last.odometer));

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!odometer || dateTooSoon || readingTooLow) return;
    await onSave(date, value);
  }
</script>

<Modal title="Add reading" {onClose}>
  <form onsubmit={handleSubmit} class="space-y-4">
    <label class="block text-sm font-medium text-gray-700">
      Submission date
      <input
        type="date"
        bind:value={date}
        class="mt-1.5 block w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500/20"
      >
    </label>
    <label class="block text-sm font-medium text-gray-700">
      Odometer reading (km)
      <input
        bind:this={odometerInput}
        type="number"
        min="0"
        step="1"
        value={odometer}
        oninput={(e) => (odometer = e.currentTarget.value)}
        placeholder="e.g. 42580"
        class="mt-1.5 block w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500/20"
      >
    </label>
    {#if dateTooSoon && eligibleDate}
      <p class="text-xs text-red-500">Must be on or after {formatDate(eligibleDate)}.</p>
    {/if}
    {#if readingTooLow && last}
      <p class="text-xs text-red-500">Must be higher than {last.odometer.toLocaleString()} km.</p>
    {/if}
    <button
      type="submit"
      class="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 active:bg-emerald-800"
    >
      Save reading
    </button>
  </form>
</Modal>
