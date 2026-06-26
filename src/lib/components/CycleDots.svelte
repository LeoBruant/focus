<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';

	// Progress toward the next long break: `total` dots, `filled` lit.
	let { total, filled }: { total: number; filled: number } = $props();
	const t = $derived(Math.max(0, total));
	const f = $derived(Math.min(Math.max(0, filled), t));
	const dots = $derived(Array.from({ length: t }, (_, i) => i < f));
</script>

<div
	class="flex h-3 items-center gap-1.75"
	role="img"
	aria-label={m.cycle_dots_aria({ filled: f, total: t })}
>
	{#each dots as on, i (i)}
		<span
			class={[
				'size-1.5 rounded-full transition-colors duration-300',
				on ? 'bg-accent' : 'bg-surface1'
			]}
		></span>
	{/each}
</div>
