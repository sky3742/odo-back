import { runAction } from "@/lib/action";
import type { Car } from "@/schemas/car";

export function useCars(initial: Car[]) {
  let cars = $state(initial);
  let selectedId = $state<string | null>(initial[0]?.id ?? null);

  function sync(items: Car[]) {
    cars = items;
    if (!selectedId || !items.some((item) => item.id === selectedId)) {
      selectedId = items[0]?.id ?? null;
    }
  }

  function deleteCar(id: string) {
    return runAction<{ cars: Car[] }>("deleteCar", { id })
      .then(({ cars: items }) => {
        cars = items;
        if (selectedId === id) selectedId = items[0]?.id ?? null;
      })
      .catch(() => undefined);
  }

  function deleteSubmission(carId: string, submissionId: string) {
    return runAction<{ cars: Car[] }>("deleteSubmission", { carId, id: submissionId })
      .then(({ cars: items }) => {
        cars = items;
      })
      .catch(() => undefined);
  }

  function addCar(identifier: string): Promise<void> {
    return runAction<{ cars: Car[] }>("createCar", { identifier }).then(({ cars: items }) => {
      cars = items;
      selectedId = items[0]?.id ?? null;
    });
  }

  function renameCar(id: string, identifier: string): Promise<void> {
    return runAction<{ cars: Car[] }>("renameCar", { id, identifier }).then(({ cars: items }) => {
      cars = items;
    });
  }

  function addSubmission(carId: string, date: string, odometer: number): Promise<void> {
    return runAction<{ cars: Car[] }>("createSubmission", { carId, date, odometer }).then(
      ({ cars: items }) => {
        cars = items;
      },
    );
  }

  return {
    get cars() {
      return cars;
    },
    get selectedId() {
      return selectedId;
    },
    select: (id: string) => {
      selectedId = id;
    },
    sync,
    deleteCar,
    deleteSubmission,
    addCar,
    renameCar,
    addSubmission,
  };
}
