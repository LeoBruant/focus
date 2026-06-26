<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';
	import { currentLocale, changeLocale, locales, LOCALE_NAMES } from '$lib/i18n.svelte';
	import SelectField from './SelectField.svelte';
	import ThemeToggle from './ThemeToggle.svelte';

	// Each language is offered under its own endonym (these are fixed strings, so
	// the list doesn't need to recompute when the active locale changes).
	const localeOptions = locales.map((code) => ({ id: code, name: LOCALE_NAMES[code] }));
</script>

<header class="flex flex-none items-center justify-end gap-2.5 px-4 pt-5 pb-2">
	<SelectField
		value={currentLocale()}
		options={localeOptions}
		label={m.settings_language()}
		onchange={(v) => changeLocale(v)}
	/>
	<ThemeToggle />
</header>
