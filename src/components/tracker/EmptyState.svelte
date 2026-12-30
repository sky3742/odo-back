<script lang="ts">
  import { Plus } from "@lucide/svelte";

  let { onAdd }: { onAdd: () => void } = $props();
</script>

<section class="flex min-h-[60vh] flex-col justify-center">
  <div class="mb-10">
    <h1 class="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
      Drive less.
      <br>
      <span class="text-emerald-600">Keep more.</span>
    </h1>
    <p class="mt-4 text-sm leading-relaxed text-gray-500 sm:text-base">
      Track every odometer reading. Know exactly when to submit for maximum cashback.
    </p>
  </div>
  <button
    type="button"
    onclick={onAdd}
    class="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 active:bg-emerald-800"
  >
    <Plus size={18} /> Add your first car
  </button>
</section>
