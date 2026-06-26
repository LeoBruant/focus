<script lang="ts">
	// Brand logomark for "Focus." — an open focus ring with a central focal point
	// (the dot of "Focus."), echoing the hero TimerRing. Decorative: it always sits
	// beside the localized app title, which carries the accessible name, so it's
	// aria-hidden. Defaults to the runtime --accent so it tracks the chosen swatch.
	let { size = 32, color = 'var(--accent)' }: { size?: number; color?: string } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 64 64"
	fill="none"
	aria-hidden="true"
	class="block shrink-0"
>
	<path
		d="M42.28 19.74 A16 16 0 1 1 21.72 19.74"
		stroke={color}
		stroke-width="5"
		stroke-linecap="round"
	/>
	<circle cx="32" cy="32" r="4.3" fill={color} />
</svg>
