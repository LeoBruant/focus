<script lang="ts">
	import { timer } from '$lib/timer.svelte';
	import { m } from '$lib/paraglide/messages.js';
</script>

<footer class="flex flex-none items-center justify-center px-4 pt-2 pb-5">
	<button
		class="tap-target h-11 rounded-control border border-control-edge bg-control px-3.5 text-[12.5px] font-medium text-subtext0 transition-colors hover:border-red/45 hover:bg-red/10 hover:text-red focus-visible:border-red/45 focus-visible:bg-red/10 focus-visible:text-red"
		onclick={() => timer.resetToday()}>{m.settings_reset_today()}</button
	>
</footer>
