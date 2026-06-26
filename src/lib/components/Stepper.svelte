<script lang="ts">
	import Icon from './Icon.svelte';
	import { m } from '$lib/paraglide/messages.js';

	let {
		value,
		min = 0,
		max = 999,
		step = 1,
		unit = '',
		unitTitle = '',
		label,
		onchange
	}: {
		value: number;
		min?: number;
		max?: number;
		/** amount the arrows / +- buttons add or remove per press */
		step?: number;
		unit?: string;
		/** expanded form of an abbreviated `unit` (e.g. "hours" for "h") — WCAG 3.1.4 */
		unitTitle?: string;
		label: string;
		onchange: (v: number) => void;
	} = $props();

	function commit(n: number) {
		if (Number.isNaN(n)) return;
		onchange(Math.min(max, Math.max(min, Math.round(n))));
	}

	function onInput(e: Event & { currentTarget: HTMLInputElement }) {
		commit(Number.parseInt(e.currentTarget.value, 10));
		e.currentTarget.value = String(value);
	}

	function onKey(e: KeyboardEvent) {
		if (e.key === 'ArrowUp') {
			e.preventDefault();
			commit(value + step);
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			commit(value - step);
		} else if (e.key === 'PageUp') {
			e.preventDefault();
			commit(value + step * 10);
		} else if (e.key === 'PageDown') {
			e.preventDefault();
			commit(value - step * 10);
		} else if (e.key === 'Home') {
			e.preventDefault();
			commit(min);
		} else if (e.key === 'End') {
			e.preventDefault();
			commit(max);
		}
	}
</script>

<div class="inline-flex items-center gap-1.75">
	<div
		class="inline-flex h-11 items-stretch overflow-hidden rounded-control border border-control-edge bg-control has-focus-visible:ring-2 has-focus-visible:ring-(--focus)"
	>
		<input
			class="w-11 border-0 bg-transparent pr-0.5 pl-1.5 text-center font-mono text-[13px] font-medium text-text focus:outline-none"
			type="text"
			inputmode="numeric"
			value={String(value)}
			role="spinbutton"
			aria-label={label}
			aria-valuenow={value}
			aria-valuemin={min}
			aria-valuemax={max}
			aria-valuetext={unit ? `${value} ${unit}` : `${value}`}
			onchange={onInput}
			onkeydown={onKey}
		/>
		<div class="flex flex-col border-l border-control-edge">
			<button
				class="grid w-5.5 flex-1 place-items-center border-b border-control-edge bg-transparent text-overlay1 hover:bg-control-hover hover:text-text"
				type="button"
				tabindex="-1"
				aria-label={m.stepper_increase({ label })}
				onclick={() => commit(value + step)}
			>
				<Icon name="chevron-up" size={12} stroke={2.4} />
			</button>
			<button
				class="grid w-5.5 flex-1 place-items-center bg-transparent text-overlay1 hover:bg-control-hover hover:text-text"
				type="button"
				tabindex="-1"
				aria-label={m.stepper_decrease({ label })}
				onclick={() => commit(value - step)}
			>
				<Icon name="chevron-down" size={12} stroke={2.4} />
			</button>
		</div>
	</div>
	{#if unit}
		<span class="w-3.5 text-xs text-faint">
			{#if unitTitle}<abbr title={unitTitle} class="no-underline">{unit}</abbr>{:else}{unit}{/if}
		</span>
	{/if}
</div>
