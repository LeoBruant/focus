<script lang="ts">
	import { Slider } from 'bits-ui';

	let {
		value,
		label,
		onchange,
		onpreview
	}: {
		value: number;
		label: string;
		onchange: (v: number) => void;
		/** fired when the value is committed (drag release / keypress) — sample the level */
		onpreview?: () => void;
	} = $props();

	// The snap stops: 0%, 10% … 100%. Slider step={0.1} snaps to these; the ticks
	// make the snapping visible.
	const TICKS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
	// the loudness shown to the user (0–100%)
	const pct = $derived(Math.round(value * 100));
</script>

<div class="inline-flex items-center gap-2.75">
	<!-- Bits UI Slider.Root provides the role="slider" thumb, the full keyboard map
	     (arrows / Home / End / PageUp-Down), pointer dragging and value snapping.
	     The Root is the 44px-tall pointer target (WCAG 2.5.5); the thin visual
	     track is flex-centred inside it, and the thumb inherits that centring. -->
	<Slider.Root
		type="single"
		{value}
		min={0}
		max={1}
		step={0.1}
		onValueChange={onchange}
		onValueCommit={() => onpreview?.()}
		class="relative flex h-11 w-29 cursor-pointer touch-none items-center select-none"
	>
		<span
			class="relative h-1.5 w-full overflow-hidden rounded-full bg-track"
			aria-hidden="true"
		>
			<Slider.Range class="absolute h-full rounded-full bg-accent transition-[left,right] duration-120" />
		</span>
		<span
			class="pointer-events-none absolute inset-x-1 top-1/2 flex h-1.5 -translate-y-1/2 items-center justify-between"
			aria-hidden="true"
		>
			{#each TICKS as t (t)}
				<span class="tick size-0.5 rounded-full" class:on={value > 0 && value >= t}></span>
			{/each}
		</span>
		<Slider.Thumb
			index={0}
			aria-label={label}
			aria-valuetext="{pct}%"
			class="block size-3.5 rounded-full border-2 border-base bg-text shadow-[0_1px_3px_rgba(0,0,0,0.4)]"
		/>
	</Slider.Root>
	<span class="w-8 text-right font-mono text-xs tabular-nums text-faint">{pct}%</span>
</div>

<style>
	/* snap notches: faint on the empty track, on-accent ink over the fill */
	.tick {
		background: color-mix(in srgb, var(--ctp-text) 28%, transparent);
	}
	.tick.on {
		background: color-mix(in srgb, var(--on-accent) 65%, transparent);
	}
</style>
