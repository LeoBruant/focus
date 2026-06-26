<script lang="ts">
	// Minimal inline icon set (lucide-style geometry) so we ship no icon dep.
	type Name =
		| 'sliders'
		| 'play'
		| 'pause'
		| 'skip-back'
		| 'skip-forward'
		| 'close'
		| 'chevron-up'
		| 'chevron-down'
		| 'sun'
		| 'moon'
		| 'plus'
		| 'check';

	let {
		name,
		size = 20,
		stroke = 2
	}: { name: Name; size?: number; stroke?: number } = $props();

	const filled = $derived(name === 'play');
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill={filled ? 'currentColor' : 'none'}
	stroke={filled ? 'none' : 'currentColor'}
	stroke-width={stroke}
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	{#if name === 'sliders'}
		<line x1="21" x2="14" y1="4" y2="4" />
		<line x1="10" x2="3" y1="4" y2="4" />
		<line x1="21" x2="12" y1="12" y2="12" />
		<line x1="8" x2="3" y1="12" y2="12" />
		<line x1="21" x2="16" y1="20" y2="20" />
		<line x1="12" x2="3" y1="20" y2="20" />
		<line x1="14" x2="14" y1="2" y2="6" />
		<line x1="8" x2="8" y1="10" y2="14" />
		<line x1="16" x2="16" y1="18" y2="22" />
	{:else if name === 'play'}
		<path d="M7 4.5v15a1 1 0 0 0 1.54.84l11.18-7.5a1 1 0 0 0 0-1.68L8.54 3.66A1 1 0 0 0 7 4.5Z" />
	{:else if name === 'pause'}
		<rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" />
		<rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" />
	{:else if name === 'skip-back'}
		<path d="M18.5 19.2 9 12.5l9.5-6.7v13.4Z" />
		<line x1="5.5" y1="5" x2="5.5" y2="19" />
	{:else if name === 'skip-forward'}
		<path d="M5.5 4.8 15 11.5l-9.5 6.7V4.8Z" />
		<line x1="18.5" y1="5" x2="18.5" y2="19" />
	{:else if name === 'close'}
		<path d="M18 6 6 18" />
		<path d="m6 6 12 12" />
	{:else if name === 'chevron-up'}
		<path d="m18 15-6-6-6 6" />
	{:else if name === 'chevron-down'}
		<path d="m6 9 6 6 6-6" />
	{:else if name === 'sun'}
		<circle cx="12" cy="12" r="4" />
		<path
			d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
		/>
	{:else if name === 'moon'}
		<path d="M12 3a6.4 6.4 0 0 0 9 9 9 9 0 1 1-9-9Z" />
	{:else if name === 'plus'}
		<path d="M12 5v14M5 12h14" />
	{:else if name === 'check'}
		<path d="M20 6 9 17l-5-5" />
	{/if}
</svg>
