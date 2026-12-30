<script lang="ts">
  import CarDetails from "@/components/tracker/CarDetails.svelte";
  import CarIdentifierModal from "@/components/tracker/CarIdentifierModal.svelte";
  import CarPicker from "@/components/tracker/CarPicker.svelte";
  import EmptyState from "@/components/tracker/EmptyState.svelte";
  import type { Car } from "@/schemas/car";

  let {
    cars,
    selectedId,
    onSelect,
    onDelete,
    onAdd,
    onRename,
    onAddSubmission,
    onDeleteSubmission,
  }: {
    cars: Car[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    onDelete: (id: string) => void;
    onAdd: (identifier: string) => Promise<void>;
    onRename: (id: string, identifier: string) => Promise<void>;
    onAddSubmission: (carId: string, date: string, odometer: number) => Promise<void>;
    onDeleteSubmission: (carId: string, submissionId: string) => void;
  } = $props();

  let editingCar = $state<Car | null>(null);
  let isCarModalOpen = $state(false);
  const car = $derived(cars.find((item) => item.id === selectedId) ?? cars[0] ?? null);

  function openAddCar() {
    editingCar = null;
    isCarModalOpen = true;
  }

  function openEditCar(item: Car) {
    onSelect(item.id);
    editingCar = item;
    isCarModalOpen = true;
  }

  async function saveCar(identifier: string) {
    if (editingCar) await onRename(editingCar.id, identifier);
    else await onAdd(identifier);
    isCarModalOpen = false;
  }
</script>

{#if !car}
  <EmptyState onAdd={openAddCar} />
{:else}
  <CarPicker
    {cars}
    selectedId={car.id}
    {onSelect}
    onEdit={openEditCar}
    {onDelete}
    onAdd={openAddCar}
  />

  <CarDetails
    {car}
    onAddSubmission={(date, odometer) => onAddSubmission(car.id, date, odometer)}
    onDeleteSubmission={(id) => onDeleteSubmission(car.id, id)}
  />
{/if}

{#if isCarModalOpen}
  {#key editingCar?.id ?? "new"}
    <CarIdentifierModal
      car={editingCar}
      onClose={() => (isCarModalOpen = false)}
      onSave={saveCar}
    />
  {/key}
{/if}
