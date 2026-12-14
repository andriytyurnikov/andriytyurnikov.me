// Zoom transitions for Svelte's in: and out: directives.
//
// Zooming in, the panel left behind grows past the camera around the spot that was picked, while
// the next one emerges from that spot out of the fog. Zooming out runs the same motion backwards,
// toward the spot the level was picked from. One ease-out quart, and Svelte plays the keyframes on
// the browser's animation engine, so transform, opacity and blur stay on the compositor.
import { quartOut } from 'svelte/easing';

/**
 * @typedef {{ x: number, y: number }} Point
 * @typedef {object} Move
 * @property {1 | -1} dir 1 zooms in, -1 zooms out
 * @property {number} steps levels crossed
 * @property {Point} O the picked spot (in) or the spot the level was picked from (out), in px
 * @property {Point} C the stage centre, in px
 * @property {number} duration ms
 * @property {boolean} reduce prefers-reduced-motion: no growth, no blur, a plain cross-fade
 * @property {(e: number) => void} [onProgress] called every frame with the incoming panel's eased
 *   progress, so a scene can move on the panels' own clock
 */

// A panel left behind grows UI_GROW per level crossed; the next one starts at UI_SEED of its size
// per level, out of a UI_BLUR px blur.
const UI_GROW = 2.6;
const UI_SEED = 0.38;
const UI_BLUR = 10;

/**
 * @param {number} tx
 * @param {number} ty
 * @param {number} s
 * @param {number} op
 * @param {number} blur
 */
const style = (tx, ty, s, op, blur) => ({
	transform:
		'translate(' + tx.toFixed(2) + 'px, ' + ty.toFixed(2) + 'px) scale(' + s.toFixed(4) + ')',
	opacity: op,
	filter: 'blur(' + blur.toFixed(2) + 'px)'
});

/**
 * One move at eased progress e, as [outgoing, incoming] styles. Every value is linear in e.
 * @param {Pick<Move, 'dir' | 'steps' | 'O' | 'C'>} T
 * @param {number} e eased progress, 0-1
 * @param {boolean} reduce
 */
export function panelFrames(T, e, reduce) {
	const grow = reduce ? 1 : Math.pow(UI_GROW, T.steps);
	const seed = reduce ? 1 : Math.pow(UI_SEED, T.steps);
	const blur = reduce ? 0 : UI_BLUR;
	const dx = T.O.x - T.C.x;
	const dy = T.O.y - T.C.y;
	if (T.dir > 0) {
		const so = 1 + (grow - 1) * e;
		const si = seed + (1 - seed) * e;
		return [
			style(dx * (1 - so), dy * (1 - so), so, 1 - e, blur * e),
			style(dx * (1 - e), dy * (1 - e), si, e, blur * 0.8 * (1 - e))
		];
	}
	const so = 1 + (seed - 1) * e;
	const si = grow + (1 - grow) * e;
	return [
		style(dx * e, dy * e, so, 1 - e, blur * 0.8 * e),
		style(dx * (1 - si), dy * (1 - si), si, e, blur * (1 - e))
	];
}

/** @param {{ transform: string, opacity: number, filter: string }} s */
const css = (s) => `transform: ${s.transform}; opacity: ${s.opacity}; filter: ${s.filter};`;

/**
 * The incoming panel. Without a move (a first render, or a page outside the zoom) it just appears.
 * @param {Element} node
 * @param {Move | null} move
 */
export function zoomIn(node, move) {
	if (!move) return { duration: 0 };
	const { onProgress } = move;
	return {
		duration: move.duration,
		easing: quartOut,
		// Svelte hands an intro t = eased progress.
		css: (/** @type {number} */ t) => css(panelFrames(move, t, move.reduce)[1]),
		tick: onProgress && ((/** @type {number} */ t) => onProgress(t))
	};
}

/**
 * The outgoing panel.
 * @param {Element} node
 * @param {Move | null} move
 */
export function zoomOut(node, move) {
	if (!move) return { duration: 0 };
	return {
		duration: move.duration,
		easing: quartOut,
		// Svelte runs an outro from t = 1 to 0, so u = 1 - t is the eased progress.
		css: (/** @type {number} */ t, /** @type {number} */ u) =>
			css(panelFrames(move, u, move.reduce)[0])
	};
}
