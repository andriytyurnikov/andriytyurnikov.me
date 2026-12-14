/*
 * The visitor's sound preference, kept for cuelume, which stores nothing itself.
 *
 * Sound is on until the visitor mutes it. The choice lives in localStorage under `sound`
 * ('off' when muted) and on <html data-sound="off">, which app.html also sets before the
 * first paint, so a muted toggle never flashes its "on" state. Turning sound on starts
 * audio inside that same click, as browsers require, and answers with the toggle cue;
 * muting is silent at once.
 */
import { play, setEnabled, unlock } from 'cuelume';

const KEY = 'sound';

let enabled = $state(true);

/** @param {boolean} value */
function apply(value) {
	enabled = value;
	setEnabled(value);
	if (value) delete document.documentElement.dataset.sound;
	else document.documentElement.dataset.sound = 'off';
}

export const sound = {
	/** Whether cues may sound. */
	get enabled() {
		return enabled;
	},

	/** Read the stored choice. Call once in the browser, on mount. */
	restore() {
		let stored = null;
		try {
			stored = localStorage.getItem(KEY);
		} catch {
			// storage refused (private mode, a sandboxed frame): keep the default
		}
		apply(stored !== 'off');
	},

	/** Flip the choice and remember it. Call from the click that asks for it. */
	toggle() {
		const value = !enabled;
		apply(value);
		try {
			if (value) localStorage.removeItem(KEY);
			else localStorage.setItem(KEY, 'off');
		} catch {
			// not remembered, but applied for this visit
		}
		if (value) {
			void unlock();
			play('toggle');
		}
	},

	/**
	 * Start audio from inside a gesture whose cue plays later, after an await (a clipboard
	 * write, a request): cuelume would otherwise drop a first cue played off the gesture.
	 */
	prime() {
		if (enabled) void unlock();
	}
};
