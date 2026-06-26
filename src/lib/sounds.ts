// Tiny Web-Audio synth so alert tones ship with the app — no audio assets,
// no network. The AudioContext is created lazily on first use to respect
// browser autoplay policies (it gets unlocked by the click that triggers it).

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!ctx) {
		// Older Safari only exposes the prefixed constructor.
		const w = window as typeof window & { webkitAudioContext?: typeof AudioContext };
		const Ctor = w.AudioContext ?? w.webkitAudioContext;
		if (!Ctor) return null;
		ctx = new Ctor();
	}
	if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
	return ctx;
}

// The slider runs 0–1 (0–100%). This headroom multiplier makes a full-volume
// alert noticeably louder than the bare note gains while staying clear of the
// hard 1.0 clip ceiling (the loudest motif, the bell, peaks ~0.28 × this).
const VOLUME_BOOST = 3;

interface Note {
	/** seconds from now */
	at: number;
	freq: number;
	dur: number;
	type?: OscillatorType;
	gain?: number;
}

function schedule(notes: Note[], baseAt: number, volume: number) {
	const ac = audio();
	if (!ac) return;
	// Small lead so notes aren't dropped while the context is still resuming
	// on the very first user gesture.
	const now = ac.currentTime + 0.05 + baseAt;
	for (const n of notes) {
		const osc = ac.createOscillator();
		const g = ac.createGain();
		osc.type = n.type ?? 'sine';
		osc.frequency.value = n.freq;
		const start = now + n.at;
		// scale by the user's volume (with headroom boost); clamp above 0 so the
		// exponential ramp stays valid
		const peak = Math.max(0.0001, (n.gain ?? 0.18) * volume * VOLUME_BOOST);
		// quick attack, exponential decay — a soft "pluck" envelope
		g.gain.setValueAtTime(0.0001, start);
		g.gain.exponentialRampToValueAtTime(peak, start + 0.012);
		g.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
		osc.connect(g).connect(ac.destination);
		osc.start(start);
		osc.stop(start + n.dur + 0.02);
	}
}

// Each alert is a short motif, stored as note data so we can replay it back-to-back.
const RECIPES: Record<string, Note[]> = {
	'soft-chime': [
		{ at: 0, freq: 880, dur: 0.5, type: 'sine', gain: 0.16 },
		{ at: 0.13, freq: 1318.5, dur: 0.6, type: 'sine', gain: 0.13 }
	],
	bell: [
		{ at: 0, freq: 660, dur: 1.1, type: 'triangle', gain: 0.16 },
		{ at: 0, freq: 990, dur: 1, type: 'sine', gain: 0.08 },
		{ at: 0, freq: 1980, dur: 0.7, type: 'sine', gain: 0.04 }
	],
	ping: [{ at: 0, freq: 1480, dur: 0.32, type: 'sine', gain: 0.2 }],
	marimba: [
		{ at: 0, freq: 523.25, dur: 0.35, type: 'triangle', gain: 0.2 },
		{ at: 0.12, freq: 659.25, dur: 0.35, type: 'triangle', gain: 0.18 },
		{ at: 0.24, freq: 783.99, dur: 0.45, type: 'triangle', gain: 0.18 }
	],
	none: []
};

/** The end-of-block alert sounds its motif this many times, spaced by this gap. */
const ALERT_REPEATS = 3;
const REPEAT_GAP = 0.16;

/** Length of a motif in seconds (last note's end), used to space the repeats. */
function motifSpan(notes: Note[]): number {
	return notes.reduce((max, n) => Math.max(max, n.at + n.dur), 0);
}

/**
 * Play an alert motif. `volume` scales the synth gain (0–1); `repeats` sounds the
 * motif that many times back-to-back (the block-end alert plays it 3×).
 */
export function playAlert(id: string, volume = 1, repeats = ALERT_REPEATS) {
	const notes = RECIPES[id] ?? RECIPES['soft-chime'];
	if (notes.length === 0 || volume <= 0 || repeats < 1) return;
	const span = motifSpan(notes) + REPEAT_GAP;
	for (let r = 0; r < repeats; r++) {
		schedule(notes, r * span, volume);
	}
}

/** Warm up / unlock the audio context from a user gesture. */
export function primeAudio() {
	audio();
}
