import { browser } from '$app/environment';
import {
	baseLocale,
	locales,
	isLocale,
	getTextDirection,
	overwriteGetLocale,
	overwriteSetLocale,
	type Locale
} from '$lib/paraglide/runtime.js';

const STORAGE_KEY = 'focus.locale';

/** Startup locale: saved choice → browser language → base locale. */
function detectLocale(): Locale {
	if (!browser) return baseLocale;
	const saved = localStorage.getItem(STORAGE_KEY);
	if (isLocale(saved)) return saved;
	const nav = navigator.language?.slice(0, 2).toLowerCase();
	if (isLocale(nav)) return nav;
	return baseLocale;
}

// Single source of truth for the active locale. Paraglide's getLocale() is
// overwritten to read this $state, so every m.*() call is tracked by Svelte and
// re-renders when the locale changes — no page reload needed.
let active = $state<Locale>(detectLocale());

overwriteGetLocale(() => active);
overwriteSetLocale((next) => {
	active = next;
});

/** Reactive read of the active locale — use inside components/$derived. */
export function currentLocale(): Locale {
	return active;
}

/** Reflect the active locale onto <html lang/dir> (RTL for Arabic). */
export function applyDocumentLocale(): void {
	if (!browser) return;
	document.documentElement.lang = active;
	document.documentElement.dir = getTextDirection(active);
}

/** Switch language: validate, update state, persist, and update the document. */
export function changeLocale(next: string): void {
	if (!isLocale(next) || next === active) return;
	active = next;
	if (browser) localStorage.setItem(STORAGE_KEY, next);
	applyDocumentLocale();
}

/** Each language shown in its own name (endonym) for the picker. */
export const LOCALE_NAMES: Record<Locale, string> = {
	en: 'English',
	ar: 'العربية',
	es: 'Español',
	fr: 'Français',
	hi: 'हिन्दी',
	zh: '中文'
};

export { locales, baseLocale, type Locale };
