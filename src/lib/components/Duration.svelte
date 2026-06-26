<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';

	// Renders a compact duration ("6h 59m" / "45m") with each abbreviated unit
	// wrapped in <abbr> so its expanded form is available (WCAG 3.1.4). Hours are
	// unpadded; minutes are zero-padded only when hours show.
	let { seconds }: { seconds: number } = $props();

	const totalMinutes = $derived(Math.floor(Math.max(0, Math.round(seconds)) / 60));
	const h = $derived(Math.floor(totalMinutes / 60));
	const min = $derived(totalMinutes % 60);
</script>

{#if h > 0}<span
		>{h}<abbr title={m.unit_hours_full()} class="no-underline">{m.unit_hours()}</abbr>
		{String(min).padStart(2, '0')}<abbr title={m.unit_minutes_full()} class="no-underline"
			>{m.unit_minutes()}</abbr
		></span
	>{:else}<span
		>{min}<abbr title={m.unit_minutes_full()} class="no-underline">{m.unit_minutes()}</abbr></span
	>{/if}
