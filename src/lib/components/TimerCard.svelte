<script lang="ts">
	import { timer } from '$lib/timer.svelte';
	import { modeLabel } from '$lib/theme';
	import { formatClock, formatClockTime, formatDate } from '$lib/utils';
	import { m } from '$lib/paraglide/messages.js';
	import { currentLocale } from '$lib/i18n.svelte';
	import Icon from './Icon.svelte';
	import Logo from './Logo.svelte';
	import StatusBadge from './StatusBadge.svelte';
	import CycleDots from './CycleDots.svelte';
	import TimerRing from './TimerRing.svelte';
	import Controls from './Controls.svelte';
	import KeyboardHints from './KeyboardHints.svelte';
	import DailyGoal from './DailyGoal.svelte';
	import PresetManager from './PresetManager.svelte';

	let { onOpenSettings, dimmed = false }: { onOpenSettings: () => void; dimmed?: boolean } =
		$props();

	// Golden ratio: the ring is the hero, sized to the card's inner content width
	// (max-width 446 − 2×34 padding = 378) divided by φ ≈ 1.618.
	const RING_SIZE = Math.round((446 - 2 * 34) / 1.618);

	const locale = $derived(currentLocale());

	const blocks = $derived(timer.completedFocusBlocks);
	// Pick the correct plural form for the active language via Intl.PluralRules.
	// Every CLDR category maps to a message so locales with richer plural systems
	// (e.g. Arabic: zero/one/two/few/many/other) read grammatically; one/other
	// languages simply never select the extra categories.
	const pluralForms: Record<Intl.LDMLPluralRule, (i: { count: number }) => string> = {
		zero: m.focus_blocks_zero,
		one: m.focus_blocks_one,
		two: m.focus_blocks_two,
		few: m.focus_blocks_few,
		many: m.focus_blocks_many,
		other: m.focus_blocks_other
	};
	const caption = $derived(
		(pluralForms[new Intl.PluralRules(locale).select(blocks)] ?? m.focus_blocks_other)({
			count: blocks
		})
	);

	// Round remaining goal time up to whole minutes so a sub-minute remainder
	// shows "1m" rather than a misleading "0m" while the goal isn't yet met.
	const remainingSec = $derived(Math.ceil(timer.goalRemainingSec / 60) * 60);

	// Announce only meaningful transitions to screen readers (not every tick).
	// Mode and goal-met get separate live regions so neither clobbers the other.
	let announce = $state('');
	let announceGoal = $state('');
	$effect(() => {
		const mode = timer.mode; // track
		announce =
			mode === 'focus'
				? m.announce_focus()
				: mode === 'shortBreak'
					? m.announce_short_break()
					: m.announce_long_break();
	});
	$effect(() => {
		if (timer.goalReached) announceGoal = m.announce_goal_met();
	});
</script>

<article
	class={[
		'relative z-1 flex w-full max-w-111.5 flex-col rounded-card border border-edge px-8.5 pt-7.5 pb-8.5 [background:var(--card-grad)] shadow-(--card-shadow) transition duration-450 ease-[cubic-bezier(0.22,1,0.36,1)]',
		dimmed && 'scale-[0.965] opacity-55 saturate-[0.8]'
	]}
>
	<header class="flex items-start justify-between">
		<div class="flex items-center gap-3">
			<Logo size={32} />
			<div>
				<h1 class="m-0 text-[22px] font-bold tracking-[-0.01em] text-text">{m.app_title()}</h1>
				<p class="mt-1 text-[13px] text-faint">{formatDate(new Date(timer.now), locale)}</p>
			</div>
		</div>
		<button
			class="control-btn tap-target size-9.5"
			onclick={onOpenSettings}
			aria-label={m.settings_open()}
			title={m.settings_open()}
		>
			<Icon name="sliders" size={18} stroke={1.9} />
		</button>
	</header>

	<div class="mt-5 border-t border-hairline pt-4.5">
		<PresetManager />
	</div>

	<div class="mt-5.5 flex flex-col items-center gap-3.25">
		<StatusBadge label={modeLabel(timer.mode)} color={timer.modeColor} />
		{#if timer.settings.enableLongBreaks}
			<CycleDots total={timer.settings.longBreakAfter} filled={timer.cyclePosition} />
		{/if}
	</div>

	<div class="mt-6 mb-6.5 grid place-items-center">
		<TimerRing progress={timer.progress} color={timer.modeColor} size={RING_SIZE} dim={dimmed}>
			<span class="font-mono text-[60px] font-extrabold leading-none tracking-[0.01em] text-text tabular-nums"
				>{formatClock(timer.remaining)}</span
			>
			<span class="text-[13px] text-faint">{caption}</span>
		</TimerRing>
	</div>

	<div class="flex flex-col items-center gap-5.5">
		<Controls
			running={timer.running}
			onToggle={() => timer.toggle()}
			onPrev={() => timer.prev()}
			onNext={() => timer.next()}
		/>
		{#if timer.settings.keyboardShortcuts}
			<KeyboardHints />
		{/if}
	</div>

	<hr class="mt-7.5 mb-6 w-full border-t border-hairline" />

	<DailyGoal
		progress={timer.goalProgress}
		doneSec={timer.focusSecondsToday}
		goalSec={timer.dailyGoalSec}
		{remainingSec}
		goalBy={formatClockTime(timer.goalBy, locale)}
		reached={timer.goalReached}
	/>

	<p class="sr-only" aria-live="polite" aria-atomic="true">{announce}</p>
	<p class="sr-only" aria-live="polite" aria-atomic="true">{announceGoal}</p>
</article>
