<script lang="ts">
	import { onMount } from 'svelte';
	import { timer } from '$lib/timer.svelte';
	import TimerCard from '$lib/components/TimerCard.svelte';
	import SettingsPanel from '$lib/components/SettingsPanel.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import PageFooter from '$lib/components/PageFooter.svelte';

	let settingsOpen = $state(false);

	onMount(() => timer.init());

	function isTyping(target: EventTarget | null): boolean {
		const el = target as HTMLElement | null;
		if (!el) return false;
		const tag = el.tagName;
		return tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || !!el.isContentEditable;
	}

	// Is focus on a control that natively activates on Space (a button/widget)?
	// If so, let it handle Space itself instead of also firing the timer toggle.
	function isActivatable(target: EventTarget | null): boolean {
		const el = target as HTMLElement | null;
		return !!el?.closest('button,[role="button"],[role="switch"],[role="radio"],[role="slider"],a[href],summary');
	}

	function onKeydown(e: KeyboardEvent) {
		if (e.metaKey || e.ctrlKey || e.altKey) return;
		// While the modal is open, let the Dialog handle its own keys (it owns
		// Escape-to-close and focus trapping); don't leak single-key timer
		// shortcuts (Space/N/R/S) through to the timer.
		if (settingsOpen) return;
		if (isTyping(e.target)) {
			if (e.key === 'Escape') (e.target as HTMLElement).blur();
			return;
		}
		// Single-character timer shortcuts are user-disableable (WCAG 2.1.4).
		if (!timer.settings.keyboardShortcuts) return;
		switch (e.key) {
			case ' ':
				// A focused button/switch/slider already toggles on Space natively;
				// don't double-fire. N/R/S have no such conflict, so they still work.
				if (isActivatable(e.target)) break;
				e.preventDefault();
				timer.toggle();
				break;
			case 'n':
			case 'N':
				timer.next();
				break;
			case 'r':
			case 'R':
				timer.reset();
				break;
			case 's':
			case 'S':
				settingsOpen = true;
				break;
		}
	}
</script>

<svelte:window onkeydown={onKeydown} />

<main class="relative flex min-h-dvh flex-col overflow-hidden" inert={settingsOpen}>
	<PageHeader />
	<div class="relative grid flex-1 place-items-center p-4 sm:p-6">
		<div
			class="glow pointer-events-none absolute top-1/2 left-1/2 z-0 size-155 -translate-x-1/2 -translate-y-1/2 blur-[20px]"
			aria-hidden="true"
		></div>
		<TimerCard onOpenSettings={() => (settingsOpen = true)} dimmed={settingsOpen} />
	</div>
	<PageFooter />
</main>

<SettingsPanel open={settingsOpen} onClose={() => (settingsOpen = false)} />

<style>
	/* Decorative accent halo behind the card — tracks the runtime --accent. */
	.glow {
		background: radial-gradient(
			circle,
			color-mix(in srgb, var(--accent) 9%, transparent) 0%,
			transparent 62%
		);
		transition: background 0.5s ease;
	}
</style>
