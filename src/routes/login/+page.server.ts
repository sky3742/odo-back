import { fail, redirect } from "@sveltejs/kit";
import { auth } from "@/auth";
import { ensureAdminUser, getSession } from "@/services/auth";
import { isRateLimited, recordAttempt } from "@/services/rateLimit";
import { timingSafeCompare } from "@/utils/crypto";
import type { Actions, PageServerLoad } from "./$types";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export const load: PageServerLoad = async () => {
  const session = await getSession();
  if (session) redirect(303, "/");
};

export const actions = {
  default: async ({ request }) => {
    const data = await request.formData();
    const passcode = String(data.get("passcode") ?? "");
    const serverPasscode = process.env.AUTH_PASSCODE;
    const adminEmail = process.env.AUTH_ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.AUTH_ADMIN_PASSWORD;

    if (!serverPasscode || !adminEmail || !adminPassword) {
      return fail(500, { error: "Passcode authentication is not configured" });
    }

    if (await isRateLimited("passcode", MAX_ATTEMPTS)) {
      return fail(429, { error: "Too many attempts. Try again later." });
    }

    if (!passcode || !timingSafeCompare(passcode, serverPasscode)) {
      await recordAttempt("passcode", WINDOW_MS);
      return fail(400, { error: "Invalid passcode" });
    }

    await ensureAdminUser();
    await auth.api.signInEmail({
      body: { email: adminEmail, password: adminPassword },
    });

    redirect(303, "/");
  },
} satisfies Actions;
