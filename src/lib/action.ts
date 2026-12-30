import { deserialize } from "$app/forms";

export async function runAction<T extends Record<string, unknown>>(
  action: string,
  fields: Record<string, string | number> = {},
): Promise<T> {
  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(fields)) body.set(key, String(value));

  const response = await fetch(`/?/${action}`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/x-www-form-urlencoded",
      "x-sveltekit-action": "true",
    },
    body,
    cache: "no-store",
  });

  const result = deserialize<T, { error?: string }>(await response.text());
  if (result.type === "failure") throw new Error(result.data?.error ?? "Request failed");
  if (result.type !== "success" || result.data === undefined) throw new Error("Request failed");
  return result.data;
}
