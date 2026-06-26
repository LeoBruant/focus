<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';

	const hints = $derived([
		{ key: 'Space', label: m.hint_play() },
		{ key: 'N', label: m.hint_next() },
		{ key: 'R', label: m.hint_reset() },
		{ key: 'S', label: m.hint_settings() }
	]);
</script>

<div class="flex flex-wrap justify-center gap-4">
	{#each hints as h (h.key)}
		<span class="inline-flex items-center gap-1.75">
			<kbd
				class="rounded-md border border-control-edge bg-control px-1.75 py-0.75 font-mono text-[10.5px] font-medium leading-none text-text"
				>{h.key}</kbd
			>
			<span class="text-xs text-faint">{h.label}</span>
		</span>
	{/each}
</div>
