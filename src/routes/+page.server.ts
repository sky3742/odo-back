import { fail, redirect } from "@sveltejs/kit";
import { z } from "zod";
import { auth } from "@/auth";
import {
  insertCar,
  insertSubmission,
  listCars,
  removeCar,
  removeSubmission,
  updateCar,
} from "@/repositories/cars";
import { carsSchema } from "@/schemas/car";
import { getSession, requireSession } from "@/services/auth";
import { nextDate } from "@/services/car";
import type { Actions, PageServerLoad } from "./$types";

const idSchema = z.string().min(1);
const identifierSchema = z.string().trim().min(1);
const submissionInputSchema = z.object({
  carId: idSchema,
  date: z.iso.date(),
  odometer: z.number().finite().nonnegative(),
});
const result = (value: unknown) => carsSchema.parse(value);

export const load: PageServerLoad = async () => {
  const session = await getSession();
  if (!session) redirect(303, "/login");
  return { cars: result(await listCars()) };
};

export const actions = {
  createCar: async ({ request }) => {
    await requireSession();
    const data = await request.formData();
    const identifier = identifierSchema.safeParse(data.get("identifier"));
    if (!identifier.success) return fail(400, { error: "Invalid identifier" });
    await insertCar(crypto.randomUUID(), identifier.data);
    return { cars: result(await listCars()) };
  },
  renameCar: async ({ request }) => {
    await requireSession();
    const data = await request.formData();
    const id = idSchema.safeParse(data.get("id"));
    const identifier = identifierSchema.safeParse(data.get("identifier"));
    if (!id.success || !identifier.success) return fail(400, { error: "Invalid input" });
    await updateCar(id.data, identifier.data);
    return { cars: result(await listCars()) };
  },
  deleteCar: async ({ request }) => {
    await requireSession();
    const data = await request.formData();
    const id = idSchema.safeParse(data.get("id"));
    if (!id.success) return fail(400, { error: "Invalid car" });
    await removeCar(id.data);
    return { cars: result(await listCars()) };
  },
  createSubmission: async ({ request }) => {
    await requireSession();
    const data = await request.formData();
    const parsed = submissionInputSchema.safeParse({
      carId: String(data.get("carId") ?? ""),
      date: String(data.get("date") ?? ""),
      odometer: Number(data.get("odometer")),
    });
    if (!parsed.success) return fail(400, { error: "Invalid submission" });

    const { carId, date, odometer } = parsed.data;
    const car = (await listCars()).find((item) => item.id === carId);
    if (!car) return fail(404, { error: "Car not found" });

    const last = car.submissions.at(-1);
    if (last && (date < nextDate(last.date) || odometer <= last.odometer)) {
      return fail(400, {
        error: "Submission must be at least 10 days later with a higher odometer reading",
      });
    }

    await insertSubmission(crypto.randomUUID(), carId, date, odometer);
    return { cars: result(await listCars()) };
  },
  deleteSubmission: async ({ request }) => {
    await requireSession();
    const data = await request.formData();
    const parsed = z
      .object({ id: idSchema, carId: idSchema })
      .safeParse({ id: data.get("id"), carId: data.get("carId") });
    if (!parsed.success) return fail(400, { error: "Invalid submission" });
    await removeSubmission(parsed.data.id, parsed.data.carId);
    return { cars: result(await listCars()) };
  },
  signOut: async ({ request }) => {
    await requireSession();
    await auth.api.signOut({ headers: request.headers });
    redirect(303, "/login");
  },
} satisfies Actions;
