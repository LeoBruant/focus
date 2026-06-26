<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title,
		desc,
		children
	}: { title: string; desc: string; children: Snippet } = $props();
</script>

<div class="flex items-center justify-between gap-4 py-3.25">
	<div class="flex min-w-0 flex-col gap-0.75">
		<span class="text-[13.5px] font-medium text-text">{title}</span>
		<span class="text-xs leading-normal text-faint">{desc}</span>
	</div>
	<div class="flex flex-none items-center gap-2">
		{@render children()}
	</div>
</div>
