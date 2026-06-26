<script lang="ts">
	import { Toggle } from 'bits-ui';
	import Icon from './Icon.svelte';
	import { m } from '$lib/paraglide/messages.js';

	let {
		running,
		onToggle,
		onPrev,
		onNext
	}: {
		running: boolean;
		onToggle: () => void;
		onPrev: () => void;
		onNext: () => void;
	} = $props();

	// golden ratio: the primary play button is φ× the secondary skip buttons
	const side =
		'grid size-11.5 place-items-center rounded-full border border-control-edge bg-control text-overlay2 transition hover:bg-control-hover hover:text-text focus-visible:bg-control-hover focus-visible:text-text active:scale-[0.93]';
</script>

<div class="flex items-center justify-center gap-5.5">
	<button class={side} onclick={onPrev} aria-label={m.control_previous()} title={m.control_previous()}>
		<Icon name="skip-back" size={19} stroke={1.8} />
	</button>

	<!-- The play/pause control is a two-state button: Bits UI Toggle owns the
	     pressed state (aria-pressed / data-state) and activation, driven by the
	     timer's running flag. The `child` snippet lets us render our own <button>
	     so the scoped `.play` glow below still applies. -->
	<Toggle.Root
		pressed={running}
		onPressedChange={() => onToggle()}
		aria-label={running ? m.control_pause() : m.control_play()}
	>
		{#snippet child({ props })}
			<button
				{...props}
				class={[
					'play grid size-[calc(46px*var(--phi))] place-items-center rounded-full bg-accent text-on-accent transition hover:brightness-[1.06] focus-visible:brightness-[1.06] active:scale-[0.93]',
					running ? 'pl-0' : 'pl-0.75'
				]}
			>
				<Icon name={running ? 'pause' : 'play'} size={24} />
			</button>
		{/snippet}
	</Toggle.Root>

	<button class={side} onclick={onNext} aria-label={m.control_next()} title={m.control_next()}>
		<Icon name="skip-forward" size={19} stroke={1.8} />
	</button>
</div>

<style>
	/* Bespoke accent glow — a stack of accent-tinted shadows that follow the
	   runtime --accent; far more legible here than as a giant arbitrary class. */
	.play {
		box-shadow:
			0 0 0 1px color-mix(in srgb, var(--accent) 60%, transparent),
			0 10px 30px -4px color-mix(in srgb, var(--accent) 55%, transparent),
			0 0 30px color-mix(in srgb, var(--accent) 45%, transparent);
	}
	.play:hover,
	.play:focus-visible {
		box-shadow:
			0 0 0 1px color-mix(in srgb, var(--accent) 70%, transparent),
			0 12px 36px -4px color-mix(in srgb, var(--accent) 65%, transparent),
			0 0 40px color-mix(in srgb, var(--accent) 55%, transparent);
	}
</style>
