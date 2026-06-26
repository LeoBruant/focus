<script lang="ts">
	import type { Snippet } from 'svelte';
	import '../app.css';
	import { applyDocumentLocale } from '$lib/i18n.svelte';
	import { applyTheme } from '$lib/appearance.svelte';

	let { children }: { children: Snippet } = $props();

	// Keep <html lang/dir> in step with the active locale (sets dir="rtl" for Arabic).
	$effect(() => {
		applyDocumentLocale();
	});

	// Reflect the chosen/system theme onto <html data-theme> + theme-color meta.
	// Re-runs when the preference or the OS light/dark setting changes.
	$effect(() => {
		applyTheme();
	});
</script>

{@render children()}
