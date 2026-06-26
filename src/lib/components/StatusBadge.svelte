<script lang="ts">
	let { label, color }: { label: string; color: string } = $props();
</script>

<div class="inline-flex items-center gap-2.25" style="--dot:{color};">
	<span
		class="size-1.75 rounded-full bg-(--dot) shadow-[0_0_8px_color-mix(in_srgb,var(--dot)_70%,transparent)]"
	></span>
	<span class="badge-label text-xs font-semibold tracking-[0.16em]">{label}</span>
</div>

<style>
	/* Dark Mocha accents clear AAA 7:1 as text on the card, so the label wears
	   the mode hue. Latte accents are tuned as fills and drop below 4.5:1 on the
	   light card (WCAG 1.4.6), so fall back to the primary text colour there. */
	.badge-label {
		color: var(--dot);
	}
	:global(html[data-theme='light']) .badge-label {
		color: var(--ctp-text);
	}
</style>
