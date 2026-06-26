<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		progress = 1,
		color = 'var(--accent)',
		size = 244,
		stroke = 7,
		dim = false,
		children
	}: {
		progress?: number;
		color?: string;
		size?: number;
		stroke?: number;
		dim?: boolean;
		children?: Snippet;
	} = $props();

	// Fixed 120-unit viewBox keeps the geometry crisp regardless of render size.
	const VB = 120;
	const radius = $derived((VB - stroke) / 2 - 2);
	const circumference = $derived(2 * Math.PI * radius);
	const offset = $derived(circumference * (1 - Math.max(0, Math.min(1, progress))));
</script>

<div class="relative grid place-items-center" style="width:{size}px;height:{size}px;">
	<svg class="block" viewBox="0 0 {VB} {VB}" width={size} height={size} aria-hidden="true">
		<circle class="stroke-track" cx={VB / 2} cy={VB / 2} r={radius} fill="none" stroke-width={stroke} />
		<circle
			class={['bar', dim && 'opacity-55']}
			cx={VB / 2}
			cy={VB / 2}
			r={radius}
			fill="none"
			stroke={color}
			stroke-width={stroke}
			stroke-linecap="round"
			stroke-dasharray={circumference}
			stroke-dashoffset={offset}
			transform="rotate(-90 {VB / 2} {VB / 2})"
		/>
	</svg>
	<div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5">
		{@render children?.()}
	</div>
</div>

<style>
	/* Two-rate transition (dashoffset sweeps, stroke colour cross-fades). */
	.bar {
		transition:
			stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1),
			stroke 0.4s ease;
	}
</style>
