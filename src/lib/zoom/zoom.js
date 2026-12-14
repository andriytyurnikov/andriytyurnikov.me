/*
 * ZOOM
 * ====
 *
 * Zoom-like navigation between levels. Going deeper, the page left behind grows past the camera
 * around the spot that was picked while the next one emerges from that spot; going up runs the same
 * motion backwards, toward the spot the level was picked from.
 *
 * These are the transitions, for Svelte's in: and out: directives on a {#key} of the page;
 * navigation.svelte.js turns route changes into moves for them. One ease-out quart, however many
 * levels a move crosses, and Svelte plays the keyframes on the browser's animation engine, so
 * transform, opacity and blur stay on the compositor. *
 * What measuring it taught, in Chrome on an M2 (production build, 1512x982 x2, 2026-12):
 * - A page costs by its drawing, not its size on screen. Told its transform will change, Chrome
 *   keeps the drawing a page starts with and only stretches it, for about a screen of pixels at
 *   any scale; drawn once at 17.6x, a page stalled a move for up to 390 ms. So every page starts
 *   at rest (see hint), and is never shown larger than four times the screen (the cap).
 * - Only what is on screen is drawn: clipping the stage to the window changed nothing.
 * - Drawing a page again on its way (at 4x, 2.8x, 2x, 1.4x) cost 2.3 times the GPU time and
 *   missed frames, for no sharpness anyone could see: a blurred, moving page passes for sharp.
 * - Without a backdrop-filter, Chrome does not keep the drawing of a page coming back in: it
 *   draws it again as it shrinks (1,848 raster events against 335), and three levels up missed
 *   22-26 frames of 36. The cap makes each of those drawings cheap; why a backdrop-filter keeps
 *   the drawing is not known.
 * - Effects add up rather than multiply: blur, grain, shadow and fade cost tens of ms of GPU time
 *   per move each. Their radii matter little: a 448 px backdrop blur cost about 20 ms more per
 *   move than a 28 px one, and a 5 to 20 px zoom blur showed no trend.
 * - A page fading out is cheap at the end; the cost is where both pages are large and visible.
 * - Layout and style take about 6 ms per move: reflows are not the cost.
 */
import { quartOut } from 'svelte/easing';

/**
 * @typedef {{ x: number, y: number }} Point
 * @typedef {object} Move
 * @property {1 | -1} dir 1 zooms in, -1 zooms out
 * @property {number} from the level left
 * @property {number} to the level arrived at
 * @property {number} steps levels crossed
 * @property {Point} origin the picked spot (in), or the spot the level was picked from (out), in px
 * @property {Point} centre the stage's centre, in px
 * @property {number} duration ms
 * @property {boolean} reduce prefers-reduced-motion: a plain cross-fade, no growth, no blur
 * @property {number} [grow] how much the page left behind grows, per level crossed (2.6)
 * @property {number} [seed] the size the next page emerges at, per level crossed (0.38)
 * @property {number} [blur] px of blur on a page at the far end of a move (10)
 * @property {number} [cap] the most a page grows past the screen, however many levels a move
 *   crosses (4): bigger, it is faint, blurred and mostly off screen, and no one can tell its size
 * @property {number} [handover] the share of the move's time by which the page left behind has
 *   faded out, and from which the page arriving fades in (0.35)
 */

/** The default handover: Material's fade-through threshold. */
const HANDOVER = 0.35;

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
 * A move at eased progress e, as [outgoing, incoming] styles. Scale, position and blur are linear in
 * e, one curve for the whole move. Opacity fades through rather than across: the page left behind
 * fades out by the handover, and only then does the page arriving fade in, each linearly in time
 * (e = quartOut(t)), so the two are never seen together. Reduced motion keeps a plain cross-fade.
 * @param {Pick<Move, 'dir' | 'steps' | 'origin' | 'centre' | 'reduce' | 'grow' | 'seed' | 'blur' | 'cap' | 'handover'>} move
 * @param {number} e eased progress, 0-1
 */
export function zoomFrames(move, e) {
	const { reduce } = move;
	const grow = reduce ? 1 : Math.min(move.cap ?? 4, Math.pow(move.grow ?? 2.6, move.steps));
	const seed = reduce ? 1 : Math.pow(move.seed ?? 0.38, move.steps);
	const blur = reduce ? 0 : (move.blur ?? 10);
	const dx = move.origin.x - move.centre.x;
	const dy = move.origin.y - move.centre.y;
	let out = 1 - e;
	let inn = e;
	if (!reduce) {
		const h = move.handover ?? HANDOVER;
		const t = 1 - Math.pow(1 - e, 0.25);
		out = Math.max(0, 1 - t / h);
		inn = Math.max(0, (t - h) / (1 - h));
	}
	if (move.dir > 0) {
		const so = 1 + (grow - 1) * e;
		const si = seed + (1 - seed) * e;
		return [
			style(dx * (1 - so), dy * (1 - so), so, out, blur * e),
			style(dx * (1 - e), dy * (1 - e), si, inn, blur * 0.8 * (1 - e))
		];
	}
	const so = 1 + (seed - 1) * e;
	const si = grow + (1 - grow) * e;
	return [
		style(dx * e, dy * e, so, out, blur * 0.8 * e),
		style(dx * (1 - si), dy * (1 - si), si, inn, blur * (1 - e))
	];
}

/**
 * Where a move between levels zooms around. Deeper, the picked spot (the centre without one), and
 * each level it opens remembers where: the first at that spot, any it passes through at the centre.
 * Up, the spot the level above the destination was opened at.
 *
 * @param {number} from
 * @param {number} to
 * @param {Point | null} picked
 * @param {Point} centre
 * @param {(Point | null | undefined)[]} opened where each level was opened, updated going deeper
 * @returns {Point}
 */
export function originOf(from, to, picked, centre, opened) {
	if (to > from) {
		const spot = picked ?? centre;
		for (let level = from + 1; level <= to; level++) {
			opened[level] = level === from + 1 ? spot : centre;
		}
		return spot;
	}
	return opened[to + 1] ?? centre;
}

/** @param {{ transform: string, opacity: number, filter: string }} s */
const AT_REST = 'translate(0.00px, 0.00px) scale(1.0000)';

const css = (s) => `transform: ${s.transform}; opacity: ${s.opacity}; filter: ${s.filter};`;

/**
 * Chrome draws a layer afresh at each new scale as it grows or shrinks. Told its transform will
 * change, it keeps the drawing it starts with instead, so a hinted page must start at rest: drawn
 * once at the size it is sharp at, then only scaled. The page that grows past the camera (zooming
 * in) is at rest when it starts. The page that comes in from past it (zooming out) would start up to
 * four times its size (the cap), and a drawing that large (once 17.6 times, three levels up) stalled
 * for a third of a second on an M2; so it spends its first frame at rest, where it is
 * invisible anyway (see zoomIn), and is drawn at the size it lands at. Either way the large page is
 * also blurred and faint, so its scaled-up drawing passes for sharp. The page that emerges small is
 * left alone, or it would land blurred.
 * @param {Element} node
 * @param {Move} move
 * @param {1 | -1} dir the direction in which this page is the one to hint
 */
const hint = (node, move, dir) => {
	if (move.reduce || move.dir !== dir) return false;
	/** @type {HTMLElement} */ (node).style.willChange = 'transform';
	return true;
};

/**
 * The deeper page stands above the other, whichever way the move goes: it lives inside a link of the
 * shallower one, grows out of it on the way in and shrinks back into it on the way out. (Stacking by
 * arrival would put a page coming back up over the page shrinking into it.) Pages that share a place
 * on the stage stack by z-index; each needs a position, or to be a grid or flex item.
 * @param {Element} node
 * @param {boolean} deeper
 */
const stack = (node, deeper) => {
	/** @type {HTMLElement} */ (node).style.zIndex = deeper ? '1' : '0';
};

/**
 * The incoming page. Without a move (a first render, a page outside the zoom, a move between pages
 * at the same depth) it just appears. Svelte hands a transition {} for a null parameter.
 * @param {Element} node
 * @param {Move | null | Record<string, never>} move
 */
export function zoomIn(node, move) {
	if (!move?.dir) return { duration: 0 };
	stack(node, move.dir > 0);
	const hinted = hint(node, move, -1);
	if (hinted) {
		// Landed: drawn afresh at rest, sharp.
		const el = /** @type {HTMLElement} */ (node);
		el.addEventListener('introend', () => (el.style.willChange = ''), { once: true });
	}
	// CSS only, no tick: the animation runs off the main thread, and a scene that moves with it
	// can follow on the same clock, the frame's timestamp, from its own frame loop.
	return {
		duration: move.duration,
		easing: quartOut,
		// Svelte hands an intro t = eased progress. A hinted page's first frame is at rest, unseen.
		css: (/** @type {number} */ t) => {
			const frame = zoomFrames(move, t)[1];
			return css(hinted && t === 0 ? { ...frame, transform: AT_REST } : frame);
		}
	};
}

/**
 * When the page left behind is let go, as a share of the move: at the handover it has faded out,
 * and until the move ends it would still be drawn every frame, full screen and blurred when it
 * grows past the camera, unseen. Under reduced motion it cross-fades to the end, so never.
 * @param {Pick<Move, 'reduce' | 'handover'>} move
 */
export const fadedAt = (move) => (move.reduce ? 1 : (move.handover ?? HANDOVER));

/**
 * The outgoing page; without a move, it just goes. Faded out (fadedAt), it is no longer drawn.
 * @param {Element} node
 * @param {Move | null | Record<string, never>} move
 */
export function zoomOut(node, move) {
	if (!move?.dir) return { duration: 0 };
	stack(node, move.dir < 0);
	hint(node, move, 1);
	const el = /** @type {HTMLElement} */ (node);
	el.addEventListener(
		'outrostart',
		() => {
			// A timer, not a keyframe: visibility would take the whole animation off the compositor.
			const at = fadedAt(move);
			if (at >= 1) return;
			const timer = setTimeout(() => (el.style.visibility = 'hidden'), at * move.duration);
			el.addEventListener('outroend', () => clearTimeout(timer), { once: true });
		},
		{ once: true }
	);
	return {
		duration: move.duration,
		easing: quartOut,
		// Svelte runs an outro from t = 1 to 0, so u = 1 - t is the eased progress.
		css: (/** @type {number} */ t, /** @type {number} */ u) => css(zoomFrames(move, u)[0])
	};
}
