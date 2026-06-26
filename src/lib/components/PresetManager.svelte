<script lang="ts">
	import { browser } from '$app/environment';
	import { Popover } from 'bits-ui';
	import { scale } from 'svelte/transition';
	import { timer } from '$lib/timer.svelte';
	import { m } from '$lib/paraglide/messages.js';
	import Icon from './Icon.svelte';

	let name = $state('');
	let open = $state(false);
	let input = $state<HTMLInputElement | null>(null);

	const hasPresets = $derived(timer.presets.length > 0);
	const canSave = $derived(name.trim() !== '' && timer.canSaveMorePresets);
	const triggerLabel = $derived(
		timer.canSaveMorePresets ? m.settings_preset_save_current() : m.settings_preset_limit()
	);

	function save() {
		if (!canSave) return;
		timer.savePreset(name);
		name = '';
		open = false;
	}

	function onKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			save();
		}
	}

	// Start each "new preset" flow from an empty field, and focus it on open.
	$effect(() => {
		if (open) input?.focus();
		else name = '';
	});

	// Respect reduced motion for the popover's open animation (mirrors SettingsPanel).
	let reduce = $state(browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
	$effect(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		const onChange = (e: MediaQueryListEvent) => (reduce = e.matches);
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	});
	const popT = $derived(reduce ? 0 : 130);
</script>

<div
	class="flex flex-wrap items-center justify-center gap-2"
	role="group"
	aria-label={m.settings_section_presets()}
>
	{#each timer.presets as p (p.id)}
		{@const active = p.id === timer.activePresetId}
		<div
			class={[
				'group inline-flex items-center rounded-full border transition-colors',
				active
					? 'border-transparent bg-accent text-on-accent'
					: 'border-control-edge bg-control text-text hover:bg-control-hover has-focus-visible:bg-control-hover'
			]}
		>
			<button
				type="button"
				class="max-w-40 truncate py-1.5 pr-1.5 pl-3.25 text-[12.5px] font-medium"
				aria-pressed={active}
				title={m.settings_preset_apply({ name: p.name })}
				onclick={() => timer.applyPreset(p.id)}
			>
				{p.name}
			</button>
			<button
				type="button"
				class={[
					'mr-1.25 grid size-5 flex-none place-items-center rounded-full transition-opacity',
					active
						? 'opacity-80 hover:opacity-100 focus-visible:opacity-100'
						: 'opacity-55 hover:opacity-100 focus-visible:opacity-100'
				]}
				aria-label={m.settings_preset_delete({ name: p.name })}
				onclick={() => timer.deletePreset(p.id)}
			>
				<Icon name="close" size={12} stroke={2.5} />
			</button>
		</div>
	{/each}

	<Popover.Root bind:open>
		<Popover.Trigger>
			{#snippet child({ props })}
				<button
					{...props}
					class={[
						'tap-target inline-flex items-center justify-center gap-1.5 rounded-full border border-control-edge bg-control font-medium text-text transition-colors hover:bg-control-hover focus-visible:bg-control-hover disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-control',
						hasPresets ? 'size-7.5' : 'h-7.5 pr-3.25 pl-2.75 text-[12.5px]'
					]}
					aria-label={triggerLabel}
					title={triggerLabel}
					disabled={!timer.canSaveMorePresets}
				>
					<Icon name="plus" size={14} stroke={2.25} />
					{#if !hasPresets}<span>{m.settings_preset_new()}</span>{/if}
				</button>
			{/snippet}
		</Popover.Trigger>

		<Popover.Portal>
			<Popover.Content forceMount side="bottom" align="center" sideOffset={8}>
				{#snippet child({ props, wrapperProps, open: shown })}
					{#if shown}
						<div {...wrapperProps}>
							<div
								{...props}
								class="z-50 w-64 rounded-card border border-edge bg-mantle p-3 shadow-(--panel-shadow)"
								aria-label={m.settings_preset_new()}
								transition:scale={{ duration: popT, start: 0.96, opacity: 0 }}
							>
								<div class="flex items-center gap-2">
									<input
										bind:this={input}
										class="h-11 min-w-0 flex-1 rounded-control border border-control-edge bg-control px-2.75 text-[12.5px] font-medium text-text placeholder:text-faint focus-visible:border-accent"
										type="text"
										maxlength="40"
										bind:value={name}
										placeholder={m.settings_preset_name_placeholder()}
										aria-label={m.settings_preset_name_placeholder()}
										onkeydown={onKeydown}
									/>
									<button
										type="button"
										class="tap-target inline-flex h-11 flex-none items-center gap-1.5 rounded-control border border-control-edge bg-control px-3.25 text-[12.5px] font-medium text-text transition-colors hover:bg-control-hover focus-visible:bg-control-hover disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-control"
										disabled={!canSave}
										onclick={save}
									>
										<Icon name="check" size={14} stroke={2.25} />
										{m.settings_preset_save()}
									</button>
								</div>
							</div>
						</div>
					{/if}
				{/snippet}
			</Popover.Content>
		</Popover.Portal>
	</Popover.Root>
</div>
