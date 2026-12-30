<script lang="ts">
  import { untrack } from "svelte";
  import Garage from "@/components/tracker/Garage.svelte";
  import TrackerHeader from "@/components/tracker/TrackerHeader.svelte";
  import { useCars } from "@/hooks/useCars.svelte";
  import type { Car } from "@/schemas/car";

  let { cars: initialCars }: { cars: Car[] } = $props();
  const garage = useCars(untrack(() => initialCars));

  $effect(() => {
    const items = initialCars;
    untrack(() => garage.sync(items));
  });
</script>

<main class="shell fade">
  <TrackerHeader />
  <Garage
    cars={garage.cars}
    selectedId={garage.selectedId}
    onSelect={garage.select}
    onDelete={garage.deleteCar}
    onAdd={garage.addCar}
    onRename={garage.renameCar}
    onAddSubmission={garage.addSubmission}
    onDeleteSubmission={garage.deleteSubmission}
  />
</main>
