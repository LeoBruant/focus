/** mm:ss for the main timer face (clamps negatives to 0). */
export function formatClock(totalSeconds: number): string {
	const s = Math.max(0, Math.round(totalSeconds));
	const m = Math.floor(s / 60);
	const sec = s % 60;
	return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

/** Wall-clock time, localized for `locale` (e.g. "1:56 AM" / "13:56" / "下午1:56"). */
export function formatClockTime(date: Date, locale: string): string {
	return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(date);
}

/** Localized long date, e.g. "Tuesday, June 23" / "mardi 23 juin". */
export function formatDate(date: Date, locale: string): string {
	return new Intl.DateTimeFormat(locale, {
		weekday: 'long',
		month: 'long',
		day: 'numeric'
	}).format(date);
}

/** Local YYYY-MM-DD key used to roll over daily counters at midnight. */
export function dayKey(date: Date): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

export function clamp(n: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, n));
}
