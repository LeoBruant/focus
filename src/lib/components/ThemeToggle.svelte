<script lang="ts">
	import Icon from './Icon.svelte';
	import { m } from '$lib/paraglide/messages.js';
	import { effectiveTheme, setThemePref } from '$lib/appearance.svelte';

	// Binary light/dark switch. With no stored preference the resolved theme tracks
	// the OS setting (see appearance.svelte.ts + the no-flash script in app.html);
	// the first tap pins it explicitly to the opposite of whatever is showing.
	const theme = $derived(effectiveTheme());
	const icon = $derived(theme === 'light' ? 'sun' : 'moon');
	// Recomputes on locale change, like the other translated labels.
	const name = $derived(theme === 'light' ? m.theme_light() : m.theme_dark());
	const label = $derived(`${m.settings_theme()}: ${name}`);

	function toggle() {
		setThemePref(theme === 'light' ? 'dark' : 'light');
	}
</script>

<button
	type="button"
	class="control-btn tap-target size-9.5"
	onclick={toggle}
	aria-label={label}
	title={label}
>
	<Icon name={icon} size={18} stroke={1.9} />
</button>
