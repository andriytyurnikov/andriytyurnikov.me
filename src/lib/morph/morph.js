/*
 * MORPH
 * =====
 *
 * An element that travels between places on screen: a dialog that grows out of the button that
 * opened it, and shrinks back into it or into another. Its keyframes move its box (boxOf), and
 * any other property can ride along.
 *
 * A move is a set of Web Animations started together: the element's own, during which it is pinned
 * to the viewport so its usual placement (a modal dialog's centring) does not fight the keyframes,
 * and any others played alongside (its content fading, its glow). Starting a move, or stop(),
 * cancels the one under way. When a move ends its animations are dropped, the element is back in
 * its usual place, and its own styles show.
 *
 *   const morph = new Morph(dialog);
 *   dialog.showModal();
 *   await morph.run([{ ...boxOf(opener) }, { ...boxOf(dialog) }], 500, [[content, fadeIn]]);
 *
 * While it moves, the element carries data-morph, for styles that only apply then (content that
 * should clip while the box is small, say).
 */

/** @typedef {{ top: string, left: string, width: string, height: string, borderRadius: string }} Box */

/**
 * Where an element is on screen, and the radius of its corners, as keyframe properties.
 * @param {Element} el
 * @returns {Box}
 */
export function boxOf(el) {
	const r = el.getBoundingClientRect();
	const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
	return {
		top: r.top + 'px',
		left: r.left + 'px',
		width: r.width + 'px',
		height: r.height + 'px',
		borderRadius: radius + 'px'
	};
}

/**
 * Whether an element is still there to travel to or from: in the document, and drawn.
 * @param {HTMLElement | null | undefined} el
 * @returns {el is HTMLElement}
 */
export const onScreen = (el) => !!el && el.isConnected && el.offsetParent !== null;

// Pinned to the viewport while moving: placed only by the keyframes' box.
const PIN = /** @type {const} */ (['position', 'inset', 'margin']);
const PINNED = { position: 'fixed', inset: 'auto', margin: '0px' };

export class Morph {
	#el;
	/** @type {Animation[]} */
	#animations = [];
	/** @type {Partial<Record<(typeof PIN)[number], string>>} */
	#before = {};

	/** @param {HTMLElement} el */
	constructor(el) {
		this.#el = el;
	}

	/** Whether a move is under way. */
	get moving() {
		return this.#animations.length > 0;
	}

	/**
	 * Plays a move: the element's keyframes, pinned, and the others alongside, all over one duration.
	 * @param {Keyframe[]} frames the element's
	 * @param {number} duration ms
	 * @param {[Element, Keyframe[]][]} [along] other elements' keyframes
	 * @returns {Promise<boolean>} true when the move ran to its end, false when cut short
	 */
	async run(frames, duration, along = []) {
		this.stop();
		const el = this.#el;
		for (const p of PIN) {
			this.#before[p] = el.style[p];
			el.style[p] = PINNED[p];
		}
		el.dataset.morph = '';
		/** @type {KeyframeAnimationOptions} */
		const timing = { duration, fill: 'both' };
		const main = el.animate(frames, timing);
		this.#animations = [main, ...along.map(([other, f]) => other.animate(f, timing))];
		try {
			await main.finished;
		} catch {
			return false; // cancelled: a later move, or stop(), has already cleaned up
		}
		this.stop();
		return true;
	}

	/** Cancels the move under way, and puts the element back in its usual place. */
	stop() {
		if (!this.moving) return;
		for (const a of this.#animations) a.cancel();
		this.#animations = [];
		const el = this.#el;
		for (const p of PIN) el.style[p] = this.#before[p] ?? '';
		delete el.dataset.morph;
	}
}
