import { expoOut } from 'svelte/easing';

/**
 * A page thaws into view: from a blur and a small drift to sharp and in place, and freezes
 * the same way on its way out. Written as an ordinary Svelte transition, the way any rule
 * can bring its own.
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
