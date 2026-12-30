<script lang="ts">
  import { CarFront, ChevronDown, Pencil, Plus, Trash2 } from "@lucide/svelte";
  import Modal from "@/components/tracker/Modal.svelte";
  import { cn } from "@/lib/cn";
  import type { Car } from "@/schemas/car";

  let {
    cars,
    selectedId,
    onSelect,
    onEdit,
    onDelete,
    onAdd,
  }: {
    cars: Car[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    onEdit: (car: Car) => void;
    onDelete: (id: string) => void;
    onAdd: () => void;
  } = $props();

  let open = $state(false);
  const current = $derived(cars.find((item) => item.id === selectedId));

  function select(id: string) {
    onSelect(id);
    open = false;
  }
</script>

<button
  type="button"
  data-testid="car-picker-trigger"
  onclick={() => (open = true)}
  class="mb-4 flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-left transition-colors hover:border-gray-300"
>
  <div class="flex min-w-0 items-center gap-2.5">
    <CarFront size={16} class="shrink-0 text-emerald-600" />
    <span class="truncate text-sm font-semibold">{current?.identifier ?? "Select car"}</span>
  </div>
  <ChevronDown size={16} class="shrink-0 text-gray-400" />
</button>

{#if open}
  <Modal title="Your cars" onClose={() => (open = false)}>
    <div class="max-h-[50vh] -mx-6 overflow-y-auto px-6">
      {#each cars as item (item.id)}
        <div
          data-testid="car-row"
          class={cn(
            "flex items-center gap-2 rounded-xl border px-3 py-3 transition-colors",
            item.id === selectedId
              ? "border-emerald-200 bg-emerald-50"
              : "border-transparent hover:bg-gray-50",
          )}
        >
          <button
            type="button"
            onclick={() => select(item.id)}
            class="flex min-h-10 min-w-0 flex-1 items-center gap-2.5 text-left"
          >
            <CarFront
              size={16}
              class={cn("shrink-0", item.id === selectedId ? "text-emerald-600" : "text-gray-400")}
            />
            <span class="truncate text-sm font-semibold">{item.identifier}</span>
          </button>
          <button
            type="button"
            onclick={() => {
              onEdit(item);
              open = false;
            }}
            title="Edit car"
            class="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            onclick={() => onDelete(item.id)}
            title="Delete car"
            class="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500"
          >
            <Trash2 size={14} />
          </button>
        </div>
      {/each}
    </div>
    <button
      type="button"
      onclick={() => {
        onAdd();
        open = false;
      }}
      class="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-300 py-2.5 text-sm font-medium text-gray-500 transition-colors hover:border-gray-400 hover:bg-gray-50 hover:text-gray-700"
    >
      <Plus size={14} /> Add another car
    </button>
  </Modal>
{/if}
