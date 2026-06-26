<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import Duration from './Duration.svelte';

	let {
		progress,
		doneSec,
		goalSec,
		remainingSec,
		goalBy,
		reached
	}: {
		progress: number;
		doneSec: number;
		goalSec: number;
		remainingSec: number;
		goalBy: string;
		reached: boolean;
	} = $props();
</script>

<section class="flex flex-col gap-3.5">
	<div class="flex items-center justify-between">
		<span class="eyebrow">{m.goal_daily()}</span>
		<span class="font-mono text-[12.5px] tracking-[0.02em]">
			<span class="text-text"><Duration seconds={doneSec} /></span>
			<span class="mx-1.25 text-faint">/</span>
			<span class="text-faint"><Duration seconds={goalSec} /></span>
		</span>
	</div>

	<div
		class="h-1.5 overflow-hidden rounded-full bg-track"
		role="progressbar"
		aria-valuemin={0}
		aria-valuemax={100}
		aria-valuenow={Math.round(progress * 100)}
		aria-label={m.goal_progress_aria()}
	>
		<div
			class="fill h-full rounded-full transition-[width] duration-500 ease-in-out"
			class:reached
			style="width:{Math.max(progress * 100, progress > 0 ? 1.5 : 0)}%"
		></div>
	</div>

	<div class="flex items-end justify-between">
		<div class="flex flex-col gap-1.75">
			<span class="eyebrow">{m.goal_remaining()}</span>
			<span class="font-mono text-[19px] font-medium tracking-[0.01em] text-text">
				{#if reached}{m.goal_met()}{:else}<Duration seconds={remainingSec} />{/if}</span
			>
		</div>
		<div class="flex flex-col items-end gap-1.75">
			<span class="eyebrow">{m.goal_by()}</span>
			<span class="goal-by font-mono text-[19px] font-medium tracking-[0.01em]"
				>{reached ? '—' : goalBy}</span
			>
		</div>
	</div>
</section>

<style>
	/* The "goal by" time wears the accent on the dark card (clears AAA 7:1), but
	   Latte accents drop below 7:1 as text, so use the primary ink on light. */
	.goal-by {
		color: var(--accent);
	}
	:global(html[data-theme='light']) .goal-by {
		color: var(--ctp-text);
	}

	/* Bespoke glow that tracks the runtime --accent (and turns green when met). */
	.fill {
		background: var(--accent);
		box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 55%, transparent);
	}
	.fill.reached {
		background: var(--ctp-green);
		box-shadow: 0 0 10px color-mix(in srgb, var(--ctp-green) 55%, transparent);
	}
</style>
