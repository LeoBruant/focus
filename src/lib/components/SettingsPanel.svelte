<script lang="ts">
	import { browser } from '$app/environment';
	import { Dialog } from 'bits-ui';
	import { fly, fade } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { timer } from '$lib/timer.svelte';
	import { ALERT_SOUNDS, alertSoundName } from '$lib/theme';
	import { m } from '$lib/paraglide/messages.js';
	import Icon from './Icon.svelte';
	import SettingRow from './SettingRow.svelte';
	import DurationField from './DurationField.svelte';
	import Stepper from './Stepper.svelte';
	import Toggle from './Toggle.svelte';
	import SelectField from './SelectField.svelte';
	import VolumeSlider from './VolumeSlider.svelte';
	import AccentPicker from './AccentPicker.svelte';

	let { open, onClose }: { open: boolean; onClose: () => void } = $props();

	const s = $derived(timer.settings);

	// Translated option list (recomputes when the locale changes).
	const soundOptions = $derived(ALERT_SOUNDS.map((o) => ({ id: o.id, name: alertSoundName(o.id) })));

	// Track the reduced-motion preference reactively so toggling it (e.g. in OS
	// settings) takes effect without a reload, mirroring the theme media query.
	let reduce = $state(browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
	$effect(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		const onChange = (e: MediaQueryListEvent) => (reduce = e.matches);
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	});
	const flyT = $derived(reduce ? 0 : 380);
	const fadeT = $derived(reduce ? 0 : 280);

	// Block durations have a 1-minute floor (the timer never runs a 0s block).
	function setFocus(v: number) {
		timer.settings.focusMin = Math.max(1, v);
		timer.syncIdle();
	}
	function setShort(v: number) {
		timer.settings.shortBreakMin = Math.max(1, v);
		timer.syncIdle();
	}
	function setLong(v: number) {
		timer.settings.longBreakMin = Math.max(1, v);
		timer.syncIdle();
	}
	function setLongAfter(v: number) {
		timer.settings.longBreakAfter = v;
		if (timer.cyclePosition > v) timer.cyclePosition = v;
	}
</script>

<!-- Bits UI Dialog owns the modal logic the panel used to hand-roll: focus trap,
     focus restore to the trigger, Escape-to-close, click-outside dismissal and
     body scroll lock. We only drive `open` and supply the styling + transitions. -->
<Dialog.Root
	{open}
	onOpenChange={(v) => {
		if (!v) onClose();
	}}
>
	<Dialog.Portal>
		<Dialog.Overlay forceMount>
			{#snippet child({ props, open: shown })}
				{#if shown}
					<div
						{...props}
						class="fixed inset-0 z-50 bg-scrim backdrop-blur-[2px]"
						transition:fade={{ duration: fadeT }}
					></div>
				{/if}
			{/snippet}
		</Dialog.Overlay>

		<!-- Large dismiss target opposite the drawer; mouse affordance (focus is
		     trapped in the drawer, so keyboard users close via Escape or the
		     in-panel close button). -->
		{#if open}
			<Dialog.Close>
				{#snippet child({ props })}
					<button
						{...props}
						class="control-btn tap-target fixed top-5.5 left-6.5 z-50 size-9.5"
						transition:fade={{ duration: fadeT }}
						aria-label={m.settings_close()}
					>
						<Icon name="close" size={18} stroke={2} />
					</button>
				{/snippet}
			</Dialog.Close>
		{/if}

		<Dialog.Content forceMount>
			{#snippet child({ props, open: shown })}
				{#if shown}
					<div
						{...props}
						class="fixed top-0 right-0 z-50 flex h-full w-[min(390px,100vw)] flex-col overflow-hidden border-l border-edge bg-mantle shadow-(--panel-shadow)"
						transition:fly={{ x: 400, duration: flyT, easing: cubicOut }}
					>
						<header class="flex flex-none items-center justify-between px-6.5 pt-6 pb-4.5">
							<Dialog.Title class="m-0 text-[19px] font-bold text-text">{m.settings_title()}</Dialog.Title>
							<Dialog.Close
								class="control-btn-ghost tap-target size-8.5"
								aria-label={m.settings_close()}
							>
								<Icon name="close" size={18} stroke={2} />
							</Dialog.Close>
						</header>

						<div class="panel-body flex-1 overflow-y-auto px-6.5 pt-1 pb-7.5">
							<div class="divide-y divide-hairline">
								<section class="py-2.5">
									<h3 class="eyebrow mt-2 mb-1">{m.settings_section_durations()}</h3>
									<SettingRow title={m.settings_daily_goal()} desc={m.settings_daily_goal_desc()}>
										<DurationField
											minutes={s.dailyGoalMin}
											label={m.settings_daily_goal()}
											onchange={(v) => (timer.settings.dailyGoalMin = v)}
										/>
									</SettingRow>
									<SettingRow title={m.settings_focus_block()} desc={m.settings_focus_block_desc()}>
										<DurationField minutes={s.focusMin} label={m.settings_focus_block()} onchange={setFocus} />
									</SettingRow>
									<SettingRow title={m.settings_short_break()} desc={m.settings_short_break_desc()}>
										<DurationField minutes={s.shortBreakMin} label={m.settings_short_break()} onchange={setShort} />
									</SettingRow>
								</section>

								<section class="py-2.5">
									<h3 class="eyebrow mt-2 mb-1">{m.settings_section_long_breaks()}</h3>
									<SettingRow title={m.settings_enable_long_breaks()} desc={m.settings_enable_long_breaks_desc()}>
										<Toggle
											checked={s.enableLongBreaks}
											label={m.settings_enable_long_breaks()}
											onchange={(v) => (timer.settings.enableLongBreaks = v)}
										/>
									</SettingRow>
									<div
										class={['transition-opacity duration-250', !s.enableLongBreaks && 'opacity-[0.38]']}
										inert={!s.enableLongBreaks}
									>
										<SettingRow title={m.settings_long_break_after()} desc={m.settings_long_break_after_desc()}>
											<Stepper
												value={s.longBreakAfter}
												min={1}
												max={12}
												unit={m.unit_blocks()}
												label={m.settings_long_break_after()}
												onchange={setLongAfter}
											/>
										</SettingRow>
										<SettingRow title={m.settings_long_break_length()} desc={m.settings_long_break_length_desc()}>
											<DurationField minutes={s.longBreakMin} label={m.settings_long_break_length()} onchange={setLong} />
										</SettingRow>
									</div>
								</section>

								<section class="py-2.5">
									<h3 class="eyebrow mt-2 mb-1">{m.settings_section_behavior()}</h3>
									<SettingRow title={m.settings_autostart()} desc={m.settings_autostart_desc()}>
										<Toggle
											checked={s.autoStart}
											label={m.settings_autostart()}
											onchange={(v) => (timer.settings.autoStart = v)}
										/>
									</SettingRow>
									<SettingRow title={m.settings_alert_sound()} desc={m.settings_alert_sound_desc()}>
										<SelectField
											value={s.alertSound}
											options={soundOptions}
											label={m.settings_alert_sound()}
											onchange={(v) => (timer.settings.alertSound = v)}
										/>
										<button
											class="control-btn tap-target size-8.5 pl-0.5"
											aria-label={m.settings_preview_sound()}
											onclick={() => timer.previewSound()}
										>
											<Icon name="play" size={11} />
										</button>
									</SettingRow>
									<SettingRow title={m.settings_alert_volume()} desc={m.settings_alert_volume_desc()}>
										<VolumeSlider
											value={s.volume}
											label={m.settings_alert_volume()}
											onchange={(v) => (timer.settings.volume = v)}
											onpreview={() => timer.previewSound()}
										/>
									</SettingRow>
									<SettingRow title={m.settings_shortcuts()} desc={m.settings_shortcuts_desc()}>
										<Toggle
											checked={s.keyboardShortcuts}
											label={m.settings_shortcuts()}
											onchange={(v) => (timer.settings.keyboardShortcuts = v)}
										/>
									</SettingRow>
								</section>

								<section class="py-2.5">
									<h3 class="eyebrow mt-2 mb-1">{m.settings_section_appearance()}</h3>
									<div class="pt-1 pb-2">
										<span class="mb-3.5 block text-[13.5px] font-medium text-text"
											>{m.settings_section_accent()}</span
										>
										<AccentPicker value={s.accent} onchange={(id) => (timer.settings.accent = id)} />
									</div>
								</section>
							</div>
						</div>
					</div>
				{/if}
			{/snippet}
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>

<style>
	/* Webkit scrollbar can't be expressed as utilities. */
	.panel-body::-webkit-scrollbar {
		width: 8px;
	}
	.panel-body::-webkit-scrollbar-thumb {
		background: var(--ctp-surface0);
		border-radius: 999px;
	}
</style>
