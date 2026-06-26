import { browser } from '$app/environment';

/** What the user picked. `system` defers to the OS light/dark preference. */
export type ThemePref = 'system' | 'light' | 'dark';
/** The concrete theme actually applied to the document. */
export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'focus.theme';

/** Browser theme-color for each resolved theme (matches the meta in app.html). */
const THEME_COLOR: Record<Theme, string> = {
	dark: '#181825',
	light: '#e6e9ef'
};

function readPref(): ThemePref {
	if (!browser) return 'system';
	const v = localStorage.getItem(STORAGE_KEY);
	return v === 'light' || v === 'dark' || v === 'system' ? v : 'system';
}

const lightQuery = browser ? window.matchMedia('(prefers-color-scheme: light)') : null;

// Two pieces of reactive state drive the resolved theme: the saved preference
// and (for `system`) the OS setting. getLocale-style accessors below expose them
// so any $derived/$effect that reads effectiveTheme() re-runs when either flips.
let pref = $state<ThemePref>(readPref());
let systemLight = $state(lightQuery?.matches ?? false);

lightQuery?.addEventListener('change', (e) => {
	systemLight = e.matches;
});

/** Reactive read of the user's preference (for the settings control). */
export function themePref(): ThemePref {
	return pref;
}

/** Reactive read of the theme actually in effect right now. */
export function effectiveTheme(): Theme {
	if (pref === 'light' || pref === 'dark') return pref;
	return systemLight ? 'light' : 'dark';
}

/**
 * Reflect the effective theme onto <html data-theme> and the theme-color meta.
 * Call from a $effect so it re-applies when the preference or the OS setting
 * changes; the no-flash script in app.html does the same on first load.
 */
export function applyTheme(): void {
	if (!browser) return;
	const theme = effectiveTheme();
	document.documentElement.dataset.theme = theme;
	document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
}

/** Change and persist the user's preference. */
export function setThemePref(next: ThemePref): void {
	pref = next;
	if (browser) localStorage.setItem(STORAGE_KEY, next);
	applyTheme();
}
