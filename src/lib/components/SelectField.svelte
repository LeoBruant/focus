<script lang="ts">
	import { Select } from 'bits-ui';
	import Icon from './Icon.svelte';

	let {
		value,
		options,
		label,
		onchange
	}: {
		value: string;
		options: { id: string; name: string }[];
		label: string;
		onchange: (v: string) => void;
	} = $props();

	const selectedName = $derived(options.find((o) => o.id === value)?.name ?? '');
</script>

<!-- Bits UI Select replaces the native <select>: a listbox combobox with managed
     open/close, typeahead, arrow-key navigation and focus return, styled to match
     the app on every browser (the native control's popup couldn't be themed). -->
<Select.Root
	type="single"
	{value}
	onValueChange={onchange}
	items={options.map((o) => ({ value: o.id, label: o.name }))}
>
	<Select.Trigger
		aria-label={label}
		class="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-control border border-control-edge bg-control py-0 pr-2.25 pl-2.75 text-[12.5px] font-medium text-text transition-colors hover:bg-control-hover focus-visible:bg-control-hover"
	>
		<span class="truncate">{selectedName}</span>
		<span class="grid place-items-center text-overlay1">
			<Icon name="chevron-down" size={13} stroke={2} />
		</span>
	</Select.Trigger>
	<Select.Portal>
		<Select.Content
			sideOffset={6}
			class="z-60 max-h-(--bits-select-content-available-height) min-w-(--bits-select-anchor-width) overflow-y-auto rounded-control border border-edge bg-mantle p-1 shadow-(--panel-shadow)"
		>
			<Select.Viewport>
				{#each options as o (o.id)}
					<Select.Item
						value={o.id}
						label={o.name}
						class="flex h-9 cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 text-[12.5px] font-medium text-text outline-none select-none data-highlighted:bg-control-hover"
					>
						{#snippet children({ selected })}
							<span class="truncate">{o.name}</span>
							{#if selected}
								<span class="flex-none text-accent">
									<Icon name="check" size={14} stroke={2.4} />
								</span>
							{/if}
						{/snippet}
					</Select.Item>
				{/each}
			</Select.Viewport>
		</Select.Content>
	</Select.Portal>
</Select.Root>
