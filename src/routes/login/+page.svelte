<script lang="ts">
  import PasscodeForm from "@/components/auth/PasscodeForm.svelte";
  import type { ActionData } from "./$types";

  let { form }: { form: ActionData } = $props();
</script>

<div class="flex min-h-screen items-center justify-center px-4">
  <div class="w-full max-w-sm">
    <h1 class="mb-1 text-2xl font-bold">OdoBack</h1>
    <p class="mb-6 text-sm text-gray-500">Enter your passcode to continue.</p>
    <PasscodeForm error={form?.error} />
  </div>
</div>
