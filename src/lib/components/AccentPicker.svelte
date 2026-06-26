<script lang="ts">
	import { RadioGroup } from 'bits-ui';
	import { ACCENTS, accentHex } from '$lib/theme';
	import { effectiveTheme } from '$lib/appearance.svelte';
	import { m } from '$lib/paraglide/messages.js';

	let { value, onchange }: { value: string; onchange: (id: string) => void } = $props();

	// Show each swatch in the hue it will actually take under the active theme.
	const theme = $derived(effectiveTheme());
</script>

<!-- Bits UI RadioGroup gives the swatches true single-select radio semantics:
     one tab stop into the group, arrow keys to move between colours, Space to
     pick — replacing the previous list of aria-pressed buttons. -->
<RadioGroup.Root
	{value}
	onValueChange={onchange}
	aria-label={m.settings_section_accent()}
	class="flex flex-wrap gap-4.5"
>
	{#each ACCENTS as a (a.id)}
		<RadioGroup.Item
			value={a.id}
			class={[
				'tap-target relative size-6.5 rounded-full border-0 bg-(--sw) p-0 transition-transform duration-150 hover:scale-110 focus-visible:scale-110',
				a.id === value && 'shadow-[0_0_0_2px_var(--ctp-mantle),0_0_0_4px_var(--sw)]'
			]}
			style="--sw:{accentHex(a, theme)};"
			aria-label={a.name}
			title={a.name}
		/>
	{/each}
</RadioGroup.Root>
