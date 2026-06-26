import { m } from '$lib/paraglide/messages.js';

export type Mode = 'focus' | 'shortBreak' | 'longBreak';

/** Localized status-badge label for a mode (call inside a reactive context). */
export function modeLabel(mode: Mode): string {
	if (mode === 'shortBreak') return m.mode_short_break();
	if (mode === 'longBreak') return m.mode_long_break();
	return m.mode_focus();
}

/** Localized display name for an alert-sound id. */
export function alertSoundName(id: string): string {
	switch (id) {
		case 'bell':
			return m.sound_bell();
		case 'ping':
			return m.sound_ping();
		case 'marimba':
			return m.sound_marimba();
		case 'none':
			return m.sound_none();
		default:
			return m.sound_soft_chime();
	}
}

/**
 * Accent swatches shown in the settings picker. Each carries its Catppuccin
 * Mocha (`dark`) and Latte (`light`) hue so the accent tracks the active theme.
 */
export interface Accent {
	id: string;
	name: string;
	dark: string;
	light: string;
}

export const ACCENTS: Accent[] = [
	{ id: 'rosewater', name: 'Rosewater', dark: '#f5e0dc', light: '#dc8a78' },
	{ id: 'flamingo', name: 'Flamingo', dark: '#f2cdcd', light: '#dd7878' },
	{ id: 'pink', name: 'Pink', dark: '#f5c2e7', light: '#ea76cb' },
	{ id: 'mauve', name: 'Mauve', dark: '#cba6f7', light: '#8839ef' },
	{ id: 'red', name: 'Red', dark: '#f38ba8', light: '#d20f39' },
	{ id: 'maroon', name: 'Maroon', dark: '#eba0ac', light: '#e64553' },
	{ id: 'peach', name: 'Peach', dark: '#fab387', light: '#fe640b' },
	{ id: 'yellow', name: 'Yellow', dark: '#f9e2af', light: '#df8e1d' },
	{ id: 'green', name: 'Green', dark: '#a6e3a1', light: '#40a02b' },
	{ id: 'teal', name: 'Teal', dark: '#94e2d5', light: '#179299' },
	{ id: 'sky', name: 'Sky', dark: '#89dceb', light: '#04a5e5' },
	{ id: 'sapphire', name: 'Sapphire', dark: '#74c7ec', light: '#209fb5' },
	{ id: 'blue', name: 'Blue', dark: '#89b4fa', light: '#1e66f5' },
	{ id: 'lavender', name: 'Lavender', dark: '#b4befe', light: '#7287fd' }
];

export const ACCENT_BY_ID = new Map(ACCENTS.map((a) => [a.id, a]));

/** The accent's hex for a given theme. */
export function accentHex(accent: Accent, theme: 'light' | 'dark'): string {
	return theme === 'light' ? accent.light : accent.dark;
}

export interface AlertSound {
	id: string;
	name: string;
}

export const ALERT_SOUNDS: AlertSound[] = [
	{ id: 'soft-chime', name: 'Soft Chime' },
	{ id: 'bell', name: 'Bell' },
	{ id: 'ping', name: 'Ping' },
	{ id: 'marimba', name: 'Marimba' },
	{ id: 'none', name: 'None' }
];
