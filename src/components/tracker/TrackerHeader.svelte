<script lang="ts">
  import { Gauge } from "@lucide/svelte";
  import SignOutButton from "@/components/auth/SignOutButton.svelte";
</script>

<header class="mb-8 flex items-center justify-between sm:mb-12">
  <div class="flex items-center gap-2.5">
    <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100">
      <Gauge size={18} class="text-emerald-700" />
    </div>
    <span class="text-lg font-bold tracking-tight">OdoBack</span>
  </div>
  <div class="flex items-center gap-4">
    <a
      href="https://www.etiqa.com.my/car/etiqa-cashback-by-driving-less"
      target="_blank"
      rel="noreferrer"
      class="text-xs font-medium text-emerald-700 hover:underline"
    >
      Etiqa rules
    </a>
    <SignOutButton />
  </div>
</header>
