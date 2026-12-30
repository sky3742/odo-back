<script lang="ts">
  import { enhance } from "$app/forms";

  let { error }: { error?: string } = $props();
  let isSubmitting = $state(false);
</script>

<form
  class="space-y-4"
  method="POST"
  {@attach enhance(() => {
    isSubmitting = true;
    return async ({ update }) => {
      try {
        await update();
      } finally {
        isSubmitting = false;
      }
    };
  })}
>
  <label class="block text-sm font-medium" for="passcode">Passcode</label>
  <input
    autocomplete="off"
    class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
    id="passcode"
    name="passcode"
    required
    type="password"
  >

  {#if error}
    <p class="text-sm text-red-500" role="alert">{error}</p>
  {/if}

  <button
    class="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
    disabled={isSubmitting}
    type="submit"
  >
    {isSubmitting ? "Signing in..." : "Sign in"}
  </button>
</form>
