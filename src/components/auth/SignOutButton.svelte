<script lang="ts">
  import { LogOut } from "@lucide/svelte";
</script>

<form action="?/signOut" method="POST">
  <button
    class="flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-700"
    type="submit"
  >
    <LogOut size={14} />
    Sign out
  </button>
</form>
