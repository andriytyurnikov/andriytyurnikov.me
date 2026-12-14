/*
 * STEPS
 * =====
 *
 * Gestures read as steps of one: a scroll or a drag that goes far enough moves one level, down (+1,
 * scrolling or dragging toward the content below) or up (-1), however long it lasts. Svelte
 * attachments:
 *
 *   <div {@attach wheelSteps({ onstep })}>      scrolling, over everything inside
 *   <canvas {@attach dragSteps({ onstep })}>    dragging up or down, by mouse, pen or touch
 *
 * A scroll over something that can still scroll that way scrolls it instead. After a step the wheel
 * rests a moment, so a trackpad's momentum does not run on through the next levels. Pinch-zoom (a
 * wheel event with ctrlKey) stays the browser's, and so does a scroll or a drag that goes more
 * sideways than up or down: a trackpad's or a finger's swipe back and forward.
 */

/**
 * @typedef {object} StepOptions
 * @property {(dir: 1 | -1) => void} onstep
 * @property {() => boolean} [off] while true, gestures are left to the browser (a dialog is open)
 * @property {() => boolean} [busy] while true, gestures are taken but make no step (a move is
 *   under way)
 * @property {number} [distance] px a gesture travels for a step (60)
 */

const never = () => false;
// Pixels per line, for wheels that count lines.
const LINE = 16;

/**
 * Whether something between the event's target and the root can still scroll in the wheel's
 * direction, and so should.
 * @param {EventTarget | null} target
 * @param {EventTarget} root
 * @param {number} dy
 */
const scrollsFirst = (target, root, dy) => {
	let el = target && 'parentElement' in target ? /** @type {Element | null} */ (target) : null;
	for (; el && el !== root; el = el.parentElement) {
		if (el.scrollHeight <= el.clientHeight + 1) continue;
		const { overflowY } = getComputedStyle(el);
		if (overflowY !== 'auto' && overflowY !== 'scroll') continue;
		if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) {
			return true;
		}
	}
	return false;
};

/**
 * Steps by scrolling: wheels and trackpads.
 * @param {StepOptions & { rest?: number }} options rest: ms the wheel rests after a step (650)
 */
export function wheelSteps({ onstep, off = never, busy = never, distance = 60, rest = 650 }) {
	return (/** @type {EventTarget} */ node) => {
		let travelled = 0;
		let restUntil = -Infinity;
		/** @param {Event} event */
		const onwheel = (event) => {
			const e = /** @type {WheelEvent} */ (event);
			if (e.ctrlKey || off()) return;
			// Sideways: the browser's swipe between pages, left uncancelled.
			if (Math.abs(e.deltaX || 0) > Math.abs(e.deltaY)) return;
			const dy =
				e.deltaMode === 1 ? e.deltaY * LINE : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
			if (scrollsFirst(e.target, node, dy)) return;
			e.preventDefault();
			if (busy() || e.timeStamp < restUntil) {
				travelled = 0;
				return;
			}
			travelled += dy;
			if (Math.abs(travelled) > distance) {
				const dir = travelled > 0 ? 1 : -1;
				travelled = 0;
				restUntil = e.timeStamp + rest;
				onstep(dir);
			}
		};
		// Not passive: it cancels the scroll it turns into a step.
		node.addEventListener('wheel', onwheel, { passive: false });
		return () => node.removeEventListener('wheel', onwheel);
	};
}

/**
 * Steps by dragging up (+1) or down (-1), with the primary pointer. The element keeps the pointer
 * until it lets go, and should set touch-action: pan-x, so a touch drag up or down is not taken for
 * a scroll, while one sideways stays the browser's (a swipe back or forward).
 * @param {StepOptions} options
 */
export function dragSteps({ onstep, off = never, busy = never, distance = 60 }) {
	return (/** @type {Element} */ node) => {
		/** @type {number | null} */
		let fromY = null;
		/** @param {Event} event */
		const down = (event) => {
			const e = /** @type {PointerEvent} */ (event);
			if (!e.isPrimary || off()) return;
			fromY = e.clientY;
			node.setPointerCapture?.(e.pointerId);
		};
		/** @param {Event} event */
		const move = (event) => {
			const e = /** @type {PointerEvent} */ (event);
			if (fromY === null || !e.isPrimary || busy()) return;
			const d = fromY - e.clientY;
			if (Math.abs(d) > distance) {
				fromY = e.clientY;
				onstep(d > 0 ? 1 : -1);
			}
		};
		const up = () => {
			fromY = null;
		};
		node.addEventListener('pointerdown', down);
		node.addEventListener('pointermove', move);
		node.addEventListener('pointerup', up);
		node.addEventListener('pointercancel', up);
		return () => {
			node.removeEventListener('pointerdown', down);
			node.removeEventListener('pointermove', move);
			node.removeEventListener('pointerup', up);
			node.removeEventListener('pointercancel', up);
		};
	};
}
