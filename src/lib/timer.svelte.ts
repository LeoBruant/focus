import { browser } from '$app/environment';
import { clamp, dayKey, formatClock } from './utils';
import { playAlert, primeAudio } from './sounds';
import { ACCENT_BY_ID, ALERT_SOUNDS, accentHex, type Mode } from './theme';
import { effectiveTheme, type Theme } from './appearance.svelte';
import { m } from '$lib/paraglide/messages.js';

export interface Settings {
	dailyGoalMin: number;
	focusMin: number;
	shortBreakMin: number;
	enableLongBreaks: boolean;
	longBreakAfter: number;
	longBreakMin: number;
	autoStart: boolean;
	/** single-key Space/N/R/S timer shortcuts (WCAG 2.1.4 — user-disableable) */
	keyboardShortcuts: boolean;
	alertSound: string;
	/** alert loudness, 0–1 (snaps to 0.1 steps in the UI) */
	volume: number;
	accent: string;
}

/** A named snapshot of every setting, applied as one unit. */
export interface Preset {
	id: string;
	name: string;
	settings: Settings;
}

// Classic Pomodoro defaults (25 / 5 / 15). The design mock used short test
// values like a 1-minute focus block; everything here is editable in Settings.
export const DEFAULT_SETTINGS: Settings = {
	dailyGoalMin: 7 * 60,
	focusMin: 25,
	shortBreakMin: 5,
	enableLongBreaks: true,
	longBreakAfter: 4,
	longBreakMin: 15,
	autoStart: true,
	keyboardShortcuts: true,
	alertSound: 'soft-chime',
	volume: 0.8,
	accent: 'blue'
};

/** Coerce/clamp a possibly-corrupt persisted settings object to valid ranges. */
function sanitizeSettings(raw: unknown): Settings {
	const d = DEFAULT_SETTINGS;
	const r = (raw ?? {}) as Record<string, unknown>;
	const num = (v: unknown, lo: number, hi: number, fb: number) =>
		typeof v === 'number' && Number.isFinite(v) ? clamp(Math.round(v), lo, hi) : fb;
	const bool = (v: unknown, fb: boolean) => (typeof v === 'boolean' ? v : fb);
	return {
		dailyGoalMin: num(r.dailyGoalMin, 0, 24 * 60, d.dailyGoalMin),
		focusMin: num(r.focusMin, 1, 24 * 60, d.focusMin),
		shortBreakMin: num(r.shortBreakMin, 1, 24 * 60, d.shortBreakMin),
		enableLongBreaks: bool(r.enableLongBreaks, d.enableLongBreaks),
		longBreakAfter: num(r.longBreakAfter, 1, 12, d.longBreakAfter),
		longBreakMin: num(r.longBreakMin, 1, 24 * 60, d.longBreakMin),
		autoStart: bool(r.autoStart, d.autoStart),
		keyboardShortcuts: bool(r.keyboardShortcuts, d.keyboardShortcuts),
		alertSound: ALERT_SOUNDS.some((s) => s.id === r.alertSound)
			? (r.alertSound as string)
			: d.alertSound,
		volume:
			typeof r.volume === 'number' && Number.isFinite(r.volume)
				? clamp(r.volume, 0, 1)
				: d.volume,
		accent: ACCENT_BY_ID.has(r.accent as string) ? (r.accent as string) : d.accent
	};
}

/** Stable, order-independent key for comparing two settings snapshots. */
function settingsKey(s: Settings): string {
	return JSON.stringify(sanitizeSettings(s));
}

/** Coerce a possibly-corrupt persisted presets array to valid presets. */
function sanitizePresets(raw: unknown): Preset[] {
	if (!Array.isArray(raw)) return [];
	return raw
		.filter(
			(p): p is { id: unknown; name: unknown; settings: unknown } =>
				!!p && typeof p === 'object'
		)
		.filter((p) => typeof p.id === 'string' && typeof p.name === 'string' && p.name.trim() !== '')
		.slice(0, MAX_PRESETS)
		.map((p) => ({
			id: p.id as string,
			name: (p.name as string).trim().slice(0, PRESET_NAME_MAX),
			settings: sanitizeSettings(p.settings)
		}));
}

/** Generate a unique preset id (crypto when available, timestamp fallback). */
function newPresetId(): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
		return crypto.randomUUID();
	return `p${Date.now().toString(36)}`;
}

const MAX_PRESETS = 24;
const PRESET_NAME_MAX = 40;
const STORAGE_KEY = 'focus.state.v1';
const TICK_MS = 250;

const now0 = browser ? Date.now() : 0;

// Break hues per theme, mirroring --c-short / --c-long in app.css
// (Catppuccin green / sky in both Mocha and Latte).
const BREAK_HEX: Record<Theme, { short: string; long: string }> = {
	dark: { short: '#a6e3a1', long: '#89dceb' },
	light: { short: '#40a02b', long: '#04a5e5' }
};

// Favicon colours per theme (the SVG data URI can't read CSS vars). The brand
// mark is drawn in --on-accent ink; a paused tile uses a neutral overlay grey.
const FAVICON_INK: Record<Theme, string> = { dark: '#11111b', light: '#ffffff' };
const FAVICON_NEUTRAL: Record<Theme, string> = { dark: '#9399b2', light: '#7c7f93' };

/**
 * Build a 64×64 favicon: the "Focus." brand mark (an open ring with a central
 * focal point, matching Logo.svelte and static/favicon.svg) on a state-coloured
 * tile. Only the tile colour varies — the accent while focusing, the break hue on
 * a break, a neutral grey while paused — so a glance at the tab reads the state.
 */
function faviconSvg(bg: string, ink: string): string {
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">` +
		`<rect width="64" height="64" rx="16" fill="${bg}"/>` +
		`<path d="M42.28 19.74 A16 16 0 1 1 21.72 19.74" fill="none" stroke="${ink}"` +
		` stroke-width="5" stroke-linecap="round"/>` +
		`<circle cx="32" cy="32" r="4.3" fill="${ink}"/>` +
		`</svg>`
	);
}

/**
 * Point the page's favicon at an inline SVG data URI. We remove every existing
 * icon link and append a fresh element rather than mutating href in place:
 * Chromium often ignores an href change on the same node and keeps the cached
 * icon, so a swap would silently no-op.
 */
function setFavicon(svg: string): void {
	if (!browser) return;
	document.querySelectorAll('link[rel~="icon"]').forEach((el) => el.remove());
	const link = document.createElement('link');
	link.rel = 'icon';
	link.type = 'image/svg+xml';
	link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
	document.head.appendChild(link);
}

class TimerStore {
	// ── persisted settings ──────────────────────────────────
	settings = $state<Settings>({ ...DEFAULT_SETTINGS });

	// ── saved presets (full-settings snapshots) ─────────────
	presets = $state<Preset[]>([]);
	/** id of the preset whose snapshot matches the live settings, if any */
	activePresetId = $derived(
		this.presets.find((p) => settingsKey(p.settings) === settingsKey(this.settings))?.id ?? null
	);
	canSaveMorePresets = $derived(this.presets.length < MAX_PRESETS);

	// ── runtime ─────────────────────────────────────────────
	mode = $state<Mode>('focus');
	running = $state(false);
	/** seconds left in the current block (kept as a float for a smooth ring) */
	remaining = $state(DEFAULT_SETTINGS.focusMin * 60);
	/** has the current block been started/touched? gates idle settings sync */
	touched = $state(false);
	/**
	 * Was the break most recently entered a long break? Disambiguates prev() when
	 * stepping back from a focus block: cyclePosition === 0 is overloaded (it also
	 * means "wrapped with long breaks disabled"), so we record the fact directly.
	 */
	#lastBreakWasLong = $state(false);

	// ── today's progress (rolls over at local midnight) ─────
	completedFocusBlocks = $state(0);
	focusSecondsToday = $state(0);
	cyclePosition = $state(0);
	today = $state(dayKey(new Date(now0)));

	// ── wall clock (drives the date + "goal by" readouts) ───
	now = $state(now0);

	#tick: ReturnType<typeof setInterval> | null = null;
	#clock: ReturnType<typeof setInterval> | null = null;
	#targetEnd = 0;
	#lastRemaining = 0;
	#disposeRoot: (() => void) | null = null;
	// Background tabs throttle setInterval, so a block can finish while hidden.
	// Catch up the moment the tab is shown again.
	#onVisible = () => {
		if (browser && !document.hidden && this.running) this.#onTick();
	};

	// ── derived ─────────────────────────────────────────────
	total = $derived(this.modeDurationSec(this.mode));
	/** fraction of the block still remaining (1 = full, 0 = done) */
	progress = $derived(this.total > 0 ? clamp(this.remaining / this.total, 0, 1) : 0);
	dailyGoalSec = $derived(this.settings.dailyGoalMin * 60);
	goalRemainingSec = $derived(Math.max(0, this.dailyGoalSec - this.focusSecondsToday));
	goalProgress = $derived(
		this.dailyGoalSec > 0 ? clamp(this.focusSecondsToday / this.dailyGoalSec, 0, 1) : 0
	);
	goalReached = $derived(this.focusSecondsToday >= this.dailyGoalSec && this.dailyGoalSec > 0);
	/** wall-clock seconds until the goal is met (remaining focus + the breaks in between) */
	goalEtaSec = $derived(this.#goalEtaSec());
	goalBy = $derived(new Date(this.now + this.goalEtaSec * 1000));
	modeColor = $derived(
		this.mode === 'focus'
			? 'var(--accent)'
			: this.mode === 'shortBreak'
				? 'var(--c-short)'
				: 'var(--c-long)'
	);

	/** Concrete hex for the current mode + theme (favicon SVG can't read CSS vars). */
	modeColorHex(theme: Theme): string {
		if (this.mode === 'shortBreak') return BREAK_HEX[theme].short;
		if (this.mode === 'longBreak') return BREAK_HEX[theme].long;
		return accentHex(ACCENT_BY_ID.get(this.settings.accent) ?? ACCENT_BY_ID.get('blue')!, theme);
	}

	modeDurationSec(mode: Mode): number {
		const s = this.settings;
		const min =
			mode === 'focus' ? s.focusMin : mode === 'shortBreak' ? s.shortBreakMin : s.longBreakMin;
		return Math.max(1, Math.round(min)) * 60;
	}

	/**
	 * Wall-clock seconds from now until the daily focus goal is met, counting the
	 * remaining focus time *and* every break that falls between the focus blocks
	 * along the way. We walk the cycle forward block by block from the current
	 * point — `remaining` is already kept equal to the full block when idle
	 * (see syncIdle), so it is the correct starting point in every state.
	 */
	#goalEtaSec(): number {
		let focusLeft = this.goalRemainingSec;
		if (focusLeft <= 0) return 0;
		const s = this.settings;
		const focusSec = this.modeDurationSec('focus');
		let mode: Mode = this.mode;
		let remaining = this.remaining;
		let cyclePos = this.cyclePosition;
		let wall = 0;
		// Each focus block burns ≥1 min of focusLeft, so this converges quickly;
		// the iteration cap is just a backstop against pathological settings.
		for (let guard = 0; focusLeft > 0 && guard < 10000; guard++) {
			if (mode === 'focus') {
				const used = Math.min(remaining, focusLeft);
				wall += used;
				focusLeft -= used;
				if (focusLeft <= 0) break;
				// focus block spent — step into the break that follows it
				cyclePos += 1;
				if (s.enableLongBreaks && cyclePos >= s.longBreakAfter) {
					mode = 'longBreak';
					remaining = this.modeDurationSec('longBreak');
				} else {
					mode = 'shortBreak';
					remaining = this.modeDurationSec('shortBreak');
				}
			} else {
				wall += remaining;
				if (mode === 'longBreak') cyclePos = 0;
				mode = 'focus';
				remaining = focusSec;
			}
		}
		return wall;
	}

	// ── transport controls ──────────────────────────────────
	play() {
		if (this.running) return;
		primeAudio();
		if (this.remaining <= 0) this.remaining = this.total;
		this.running = true;
		this.touched = true;
		this.#targetEnd = Date.now() + this.remaining * 1000;
		this.#lastRemaining = this.remaining;
		this.#startTick();
	}

	pause() {
		if (!this.running) return;
		this.running = false;
		this.#stopTick();
	}

	toggle() {
		this.running ? this.pause() : this.play();
	}

	/** R — restart the current block, paused. */
	reset() {
		this.#stopTick();
		this.running = false;
		this.touched = false;
		this.remaining = this.total;
	}

	/** N / ⏭ — jump to the next block in the sequence and start it running. */
	next() {
		this.#advance(false);
		this.play();
	}

	/** ⏮ — restart the current block, or step back to the previous one. */
	prev() {
		this.#stopTick();
		this.running = false;
		const elapsed = this.total - this.remaining;
		// Media-player semantics: if we're meaningfully into the block, restart
		// it; only step back to the previous block when near the start.
		if (elapsed > 1.5 && this.touched) {
			this.touched = false;
			this.remaining = this.total;
			return;
		}
		if (this.mode === 'focus') {
			// Step back into the break that preceded this focus block. #lastBreakWasLong
			// records which kind it was (cyclePosition alone is ambiguous — see #advance).
			if (this.completedFocusBlocks > 0) {
				if (this.settings.enableLongBreaks && this.#lastBreakWasLong) {
					this.mode = 'longBreak';
					this.cyclePosition = this.settings.longBreakAfter;
				} else {
					this.mode = 'shortBreak';
				}
			}
			// else: first focus block — nothing precedes it, just restart.
		} else {
			// Step back into the focus block we just finished; it is no longer done.
			this.mode = 'focus';
			this.completedFocusBlocks = Math.max(0, this.completedFocusBlocks - 1);
			this.cyclePosition = Math.max(0, this.cyclePosition - 1);
		}
		this.touched = false;
		this.remaining = this.modeDurationSec(this.mode);
	}

	/** Clear everything earned today and return to a fresh focus block. */
	resetToday() {
		this.#stopTick();
		this.running = false;
		this.touched = false;
		this.completedFocusBlocks = 0;
		this.focusSecondsToday = 0;
		this.cyclePosition = 0;
		this.mode = 'focus';
		this.remaining = this.modeDurationSec('focus');
	}

	/** Keep the face in sync while editing durations of an unstarted block. */
	syncIdle() {
		if (!this.running && !this.touched) {
			this.remaining = this.total;
		} else if (this.running && this.remaining > this.total) {
			// A duration edit mid-run must not leave remaining above the new block
			// length (which would pin progress/ring at full and skew the goal ETA).
			// Cap it and re-anchor #targetEnd the same way play() does.
			this.remaining = this.total;
			this.#lastRemaining = this.remaining;
			this.#targetEnd = Date.now() + this.remaining * 1000;
		}
	}

	// ── presets ─────────────────────────────────────────────
	/** Snapshot the current settings as a new named preset. */
	savePreset(name: string) {
		const trimmed = name.trim().slice(0, PRESET_NAME_MAX);
		if (!trimmed || !this.canSaveMorePresets) return;
		this.presets = [
			...this.presets,
			{ id: newPresetId(), name: trimmed, settings: { ...this.settings } }
		];
	}

	/** Apply a saved preset, replacing every setting at once. */
	applyPreset(id: string) {
		const p = this.presets.find((x) => x.id === id);
		if (!p) return;
		this.settings = sanitizeSettings(p.settings);
		if (this.cyclePosition > this.settings.longBreakAfter)
			this.cyclePosition = this.settings.longBreakAfter;
		// Switching presets starts the current block fresh: stop the clock and reset
		// its time + progress to the new block length. (syncIdle only re-synced an
		// untouched block, so a running or paused block kept its old time/ring.)
		this.reset();
	}

	/** Forget a saved preset. */
	deletePreset(id: string) {
		this.presets = this.presets.filter((p) => p.id !== id);
	}

	/** Quick one-shot sample of the current alert at the current volume. */
	previewSound() {
		primeAudio();
		playAlert(this.settings.alertSound, this.settings.volume, 1);
	}

	// ── internals ───────────────────────────────────────────
	#advance(auto: boolean) {
		this.#stopTick();
		if (this.mode === 'focus') {
			this.completedFocusBlocks += 1;
			this.cyclePosition += 1;
			const reachedLong = this.cyclePosition >= this.settings.longBreakAfter;
			if (this.settings.enableLongBreaks) {
				// Keep cyclePosition (it stays full through the long break and is
				// reset when we leave it) so prev()/next() are exact inverses.
				this.mode = reachedLong ? 'longBreak' : 'shortBreak';
			} else {
				this.mode = 'shortBreak';
				if (reachedLong) this.cyclePosition = 0; // keep it bounded; cosmetic only here
			}
			this.#lastBreakWasLong = this.mode === 'longBreak';
		} else {
			// Leaving a long break completes the cycle.
			if (this.mode === 'longBreak') this.cyclePosition = 0;
			this.mode = 'focus';
		}
		this.remaining = this.modeDurationSec(this.mode);
		this.touched = false;
		this.running = false;
		if (auto && this.settings.autoStart) this.play();
	}

	#complete() {
		this.#stopTick();
		this.remaining = 0;
		if (this.settings.alertSound !== 'none')
			playAlert(this.settings.alertSound, this.settings.volume);
		this.#advance(true);
	}

	#startTick() {
		this.#stopTick();
		this.#tick = setInterval(() => this.#onTick(), TICK_MS);
	}

	#stopTick() {
		if (this.#tick !== null) {
			clearInterval(this.#tick);
			this.#tick = null;
		}
	}

	#onTick() {
		const ms = Date.now();
		const next = Math.max(0, (this.#targetEnd - ms) / 1000);
		const elapsed = this.#lastRemaining - next;
		if (this.mode === 'focus' && elapsed > 0) {
			this.focusSecondsToday += elapsed;
		}
		this.#lastRemaining = next;
		this.remaining = next;
		if (next <= 0) this.#complete();
	}

	#rolloverIfNeeded() {
		const key = dayKey(new Date(this.now));
		if (key !== this.today) {
			this.today = key;
			this.completedFocusBlocks = 0;
			this.focusSecondsToday = 0;
			this.cyclePosition = 0;
		}
	}

	// ── persistence + ambient effects (browser only) ────────
	serialize() {
		return {
			settings: { ...this.settings },
			presets: this.presets.map((p) => ({ id: p.id, name: p.name, settings: { ...p.settings } })),
			mode: this.mode,
			// round sub-second churn away: restore only needs second precision
			remaining: Math.round(this.remaining),
			touched: this.touched,
			lastBreakWasLong: this.#lastBreakWasLong,
			completedFocusBlocks: this.completedFocusBlocks,
			focusSecondsToday: Math.round(this.focusSecondsToday),
			cyclePosition: this.cyclePosition,
			today: this.today
		};
	}

	/**
	 * Memoized so the persist effect re-runs at most ~once/second instead of on
	 * every 250ms tick: the derived recomputes each tick but its string value is
	 * unchanged until a whole second elapses, so dependents aren't notified.
	 */
	serialized = $derived(JSON.stringify(this.serialize()));

	/**
	 * mm:ss for the running tab title. Memoized like `serialized`: it recomputes
	 * each 250ms tick but its value only changes ~once a second, so the title
	 * effect re-runs ~1×/sec rather than on every tick.
	 */
	faceTimeStr = $derived(formatClock(this.remaining));

	#hydrate() {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (!raw) return;
			const data = JSON.parse(raw);
			if (data.settings && typeof data.settings === 'object') {
				this.settings = sanitizeSettings(data.settings);
			}
			this.presets = sanitizePresets(data.presets);
			if (data.mode === 'focus' || data.mode === 'shortBreak' || data.mode === 'longBreak') {
				this.mode = data.mode;
			}
			const num = (v: unknown, lo: number, hi: number, fallback: number) =>
				typeof v === 'number' && Number.isFinite(v) ? clamp(Math.round(v), lo, hi) : fallback;
			// Clamp against the restored mode's own duration, not a flat 24h, so a
			// stale payload (settings changed between sessions) can't yield remaining
			// > total even when `touched` is restored true (syncIdle skips that case).
			this.remaining = num(data.remaining, 0, this.total, this.total);
			if (typeof data.touched === 'boolean') this.touched = data.touched;
			if (typeof data.lastBreakWasLong === 'boolean') this.#lastBreakWasLong = data.lastBreakWasLong;
			this.completedFocusBlocks = num(data.completedFocusBlocks, 0, 9999, 0);
			this.focusSecondsToday = num(data.focusSecondsToday, 0, 24 * 3600, 0);
			this.cyclePosition = num(data.cyclePosition, 0, this.settings.longBreakAfter, 0);
			if (typeof data.today === 'string') this.today = data.today;
		} catch {
			/* corrupt storage — fall back to defaults */
		}
		this.running = false; // never auto-resume a stale timer
		this.#rolloverIfNeeded();
		this.syncIdle();
	}

	/** Called from the page's onMount. Idempotent: safe to call after HMR/remount. */
	init() {
		if (!browser) return () => {};
		this.dispose(); // tear down any prior setup so we never leak a clock/effect-root
		this.now = Date.now();
		this.#hydrate();

		this.#clock = setInterval(() => {
			this.now = Date.now();
			this.#rolloverIfNeeded();
		}, 1000);

		document.addEventListener('visibilitychange', this.#onVisible);

		this.#disposeRoot = $effect.root(() => {
			// persist on any change (memoized string → fires ~1×/second, not per tick)
			$effect(() => {
				try {
					localStorage.setItem(STORAGE_KEY, this.serialized);
				} catch {
					/* storage full / blocked — ignore */
				}
			});
			// apply accent color to the document, tracking the active theme so the
			// accent shifts between its Mocha and Latte hue; --on-accent (the ink on
			// the play glyph, toggle knob, …) follows the theme — dark ink in dark
			// mode, light ink in light mode — for a consistent look within each theme.
			$effect(() => {
				const a = ACCENT_BY_ID.get(this.settings.accent) ?? ACCENT_BY_ID.get('blue')!;
				const theme = effectiveTheme();
				document.documentElement.style.setProperty('--accent', accentHex(a, theme));
				document.documentElement.style.setProperty('--on-accent', theme === 'dark' ? '#11111b' : '#ffffff');
			});
			// keep the document title in step with the running timer (and locale)
			$effect(() => {
				const label = this.mode === 'focus' ? m.tab_focus() : m.tab_break();
				document.title = this.running ? `${this.faceTimeStr} · ${label}` : m.app_title();
			});
			// recolour the favicon tile so a glance at the tab reads the timer's
			// state: the accent while focusing, the break hue on a break, a neutral
			// grey while paused. The brand mark itself never changes.
			$effect(() => {
				const theme = effectiveTheme();
				const bg = this.running ? this.modeColorHex(theme) : FAVICON_NEUTRAL[theme];
				setFavicon(faviconSvg(bg, FAVICON_INK[theme]));
			});
		});

		return () => this.dispose();
	}

	dispose() {
		this.#stopTick();
		if (this.#clock !== null) clearInterval(this.#clock);
		this.#clock = null;
		if (browser) document.removeEventListener('visibilitychange', this.#onVisible);
		this.#disposeRoot?.();
		this.#disposeRoot = null;
	}
}

export const timer = new TimerStore();
