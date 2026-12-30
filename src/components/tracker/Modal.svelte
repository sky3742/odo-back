<script lang="ts">
  import { X } from "@lucide/svelte";
  import type { Snippet } from "svelte";

  let { title, onClose, children }: { title: string; onClose: () => void; children: Snippet } =
    $props();

  $effect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  });

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") onClose();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
  <button
    type="button"
    aria-label="Close"
    class="absolute inset-0 bg-black/40"
    onclick={onClose}
  ></button>
  <div
    role="dialog"
    aria-modal="true"
    aria-label={title}
    class="sheet relative w-full max-w-sm rounded-t-2xl bg-white p-5 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:p-6 sm:pb-6"
  >
    <div class="mb-5 flex items-center justify-between">
      <h2 class="text-lg font-bold tracking-tight">{title}</h2>
      <button
        type="button"
        onclick={onClose}
        aria-label="Close"
        class="-mr-2 rounded-full p-2 hover:bg-gray-100"
      >
        <X size={18} class="text-gray-500" />
      </button>
    </div>
    {@render children()}
  </div>
</div>
