import { expoOut } from 'svelte/easing';

/*
 * Transitions the docs play, written as ordinary Svelte transitions, the way any rule can
 * bring its own.
 */

/**
 * A page thaws into view: from a blur and a small drift to sharp and in place, and freezes
 * the same way on its way out.
 * @param {Element} _node
 * @param {{ delay?: number, duration?: number, easing?: (t: number) => number, y?: number, amount?: number }} [params]
 *   `y` is the drift in rem (negative drifts up), `amount` the blur in px.
 */
export function thaw(
	_node,
	{ delay = 0, duration = 420, easing = expoOut, y = 0.75, amount = 6 } = {}
) {
	return {
		delay,
		duration,
		easing,
		css: (/** @type {number} */ t, /** @type {number} */ u) =>
			`opacity: ${t}; transform: translateY(${u * y}rem); filter: blur(${u * amount}px)`
	};
}

/**
 * A page grows out of the tile that leads to it, and going out shrinks back into it. At the
 * small end, the page's plate (`[data-stage="name"]`) lies exactly over the tile of the same
 * name (`[data-tile="name"]`), cropped to the tile; at the large end the page fills its stage.
 *
 * It returns a function, which Svelte calls a moment later, once both pages are on the
 * stage, so it can find the tile in whichever page holds it. Going out, it lifts its page
 * above the arriving one, to be seen going.
 * @param {HTMLElement} node
 * @param {{ delay?: number, duration?: number, easing?: (t: number) => number }} [params]
 * @param {{ direction?: 'in' | 'out' | 'both' }} [options]
 */
export function grow(
	node,
	{ delay = 0, duration = 620, easing = expoOut } = {},
	{ direction = 'in' } = {}
) {
	return () => {
		const plate = node.querySelector('[data-stage]');
		const name = plate?.getAttribute('data-stage');
		const tile = name && document.querySelector(`[data-tile="${CSS.escape(name)}"]`);
		if (!plate || !tile) return thaw(node, { delay, duration });
		if (direction === 'out') node.style.zIndex = '2';

		const box = node.getBoundingClientRect();
		const p = plate.getBoundingClientRect();
		const t = tile.getBoundingClientRect();
		const pcx = p.left - box.left + p.width / 2;
		const pcy = p.top - box.top + p.height / 2;
		// A tile scrolled out of sight is reached at the stage's nearest edge.
		const tcx = clamp(t.left - box.left + t.width / 2, t.width / 2, box.width - t.width / 2);
		const tcy = clamp(t.top - box.top + t.height / 2, t.height / 2, box.height - t.height / 2);
		// The plate covers the tile, as an image covers its box.
		const s = Math.max(t.width / p.width, t.height / p.height);
		const crop = {
			left: pcx - t.width / 2 / s,
			right: pcx + t.width / 2 / s,
			top: pcy - t.height / 2 / s,
			bottom: pcy + t.height / 2 / s
		};
		const cut = parseFloat(getComputedStyle(tile).getPropertyValue('--gi-cut')) || 0;
		const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);

		return {
			delay,
			duration,
			easing,
			css: (/** @type {number} */ _t, /** @type {number} */ u) => {
				const left = crop.left * u;
				const top = crop.top * u;
				const right = box.width - (box.width - crop.right) * u;
				const bottom = box.height - (box.height - crop.bottom) * u;
				const corner = ((cut * rem) / s) * u;
				return [
					'transform-origin: 0 0',
					`transform: translate(${(tcx - pcx * s) * u}px, ${(tcy - pcy * s) * u}px) scale(${1 + (s - 1) * u})`,
					`clip-path: polygon(${left}px ${top}px, ${right - corner}px ${top}px, ${right}px ${top + corner}px, ${right}px ${bottom}px, ${left}px ${bottom}px)`
				].join('; ');
			}
		};
	};
}

/**
 * The page a tile opened from sinks back and dims while the new page grows over it; coming
 * back, it only brightens again, in place, so the tile stays where the page shrinks into it.
 * @param {Element} _node
 * @param {{ delay?: number, duration?: number, easing?: (t: number) => number, depth?: number, dim?: number }} [params]
 * @param {{ direction?: 'in' | 'out' | 'both' }} [options]
 */
export function sink(
	_node,
	{ delay = 0, duration = 620, easing = expoOut, depth = 0.05, dim = 0.5 } = {},
	{ direction = 'out' } = {}
) {
	const scale = direction === 'in' ? 0 : depth;
	return {
		delay,
		duration,
		easing,
		css: (/** @type {number} */ _t, /** @type {number} */ u) =>
			`transform: scale(${1 - u * scale}); filter: brightness(${1 - u * dim})`
	};
}

/** @param {number} value @param {number} low @param {number} high */
function clamp(value, low, high) {
	return Math.min(Math.max(value, low), Math.max(low, high));
}
