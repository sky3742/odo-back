<script lang="ts">
  import { onMount, untrack } from "svelte";
  import Modal from "@/components/tracker/Modal.svelte";
  import type { Car } from "@/schemas/car";

  let {
    car,
    onClose,
    onSave,
  }: {
    car: Car | null;
    onClose: () => void;
    onSave: (identifier: string) => Promise<void>;
  } = $props();

  let identifier = $state(untrack(() => car?.identifier ?? ""));
  let input: HTMLInputElement | undefined = $state();

  onMount(() => input?.focus());

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    const value = identifier.trim();
    if (value) await onSave(value);
  }
</script>

<Modal title={car ? "Edit car" : "Add a car"} {onClose}>
  <form onsubmit={handleSubmit}>
    <label class="block text-sm font-medium text-gray-700">
      How do you identify this car?
      <input
        bind:this={input}
        value={identifier}
        oninput={(e) => (identifier = e.currentTarget.value)}
        placeholder="e.g. Blue City — WXY 1234"
        class="mt-1.5 block w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500/20"
      >
    </label>
    <button
      type="submit"
      class="mt-5 w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 active:bg-emerald-800"
    >
      {car ? "Save changes" : "Add car"}
    </button>
  </form>
</Modal>
