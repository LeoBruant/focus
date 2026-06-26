<script lang="ts">
	import { Switch } from 'bits-ui';

	let {
		checked,
		label,
		onchange
	}: { checked: boolean; label: string; onchange: (v: boolean) => void } = $props();
</script>

<!-- Bits UI Switch.Root owns the role="switch"/aria-checked semantics and the
     Space/Enter activation; we only supply the styling and the change handler. -->
<Switch.Root
	{checked}
	onCheckedChange={onchange}
	aria-label={label}
	class={[
		'tap-target relative h-6.25 w-11 flex-none rounded-full border transition-colors duration-220',
		checked ? 'border-transparent bg-accent' : 'border-control-edge bg-surface0'
	]}
>
	<Switch.Thumb
		class={[
			'absolute top-1/2 left-0.75 size-4.75 -translate-y-1/2 rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.4)] transition-transform duration-220 ease-[cubic-bezier(0.34,1.56,0.64,1)]',
			checked ? 'translate-x-4.75 bg-on-accent' : 'bg-text'
		]}
	/>
</Switch.Root>
