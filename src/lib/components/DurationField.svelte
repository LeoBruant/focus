<script lang="ts">
	import Stepper from './Stepper.svelte';
	import { m as msg } from '$lib/paraglide/messages.js';

	let {
		minutes,
		label,
		onchange
	}: { minutes: number; label: string; onchange: (v: number) => void } = $props();

	const h = $derived(Math.floor(minutes / 60));
	const m = $derived(minutes % 60);
</script>

<div class="inline-flex gap-2.5">
	<Stepper
		value={h}
		min={0}
		max={23}
		unit={msg.unit_hours()}
		unitTitle={msg.unit_hours_full()}
		label={msg.duration_hours_aria({ label })}
		onchange={(v) => onchange(v * 60 + m)}
	/>
	<Stepper
		value={m}
		min={0}
		max={59}
		step={5}
		unit={msg.unit_minutes()}
		unitTitle={msg.unit_minutes_full()}
		label={msg.duration_minutes_aria({ label })}
		onchange={(v) => onchange(h * 60 + v)}
	/>
</div>
