import { describe, expect, it } from 'vitest';
import { fadedAt, originOf, zoomFrames, zoomIn, zoomOut } from './zoom.js';
import { quartOut } from 'svelte/easing';

const centre = { x: 500, y: 400 };
const origin = { x: 700, y: 300 };
const rest = {
	transform: 'translate(0.00px, 0.00px) scale(1.0000)',
	opacity: 1,
	filter: 'blur(0.00px)'
};
/** A node that keeps its inline style and the listeners added to it. */
const fakeNode = () => {
	/** @type {Record<string, () => void>} */
	const on = {};
	const el = {
		style: { willChange: '', zIndex: '' },
		/** @param {string} type @param {() => void} f */
		addEventListener: (type, f) => (on[type] = f),
		/** @param {string} type */
		fire: (type) => on[type]?.()
	};
	return el;
};
const node = /** @type {Element} */ (/** @type {unknown} */ (fakeNode()));

describe('zoomFrames', () => {
	for (const dir of /** @type {const} */ ([1, -1])) {
		const move = { dir, steps: 1, origin, centre, reduce: false };
		const name = dir > 0 ? 'zooming in' : 'zooming out';

		it(`${name}, the outgoing page starts at rest`, () => {
			const [out] = zoomFrames(move, 0);
			expect(out).toEqual(rest);
		});

		it(`${name}, the incoming page lands at rest and the outgoing one is gone`, () => {
			const [out, inn] = zoomFrames(move, 1);
			expect(inn.opacity).toBe(1);
			expect(inn.transform).toMatch(/scale\(1\.0000\)$/);
			expect(inn.transform).toMatch(/translate\(-?0\.00px, -?0\.00px\)/);
			expect(inn.filter).toBe('blur(0.00px)');
			expect(out.opacity).toBe(0);
		});
	}

	it('zooming in, the new page emerges from the picked spot, small', () => {
		const [, inn] = zoomFrames({ dir: 1, steps: 1, origin, centre, reduce: false }, 0);
		expect(inn.transform).toBe('translate(200.00px, -100.00px) scale(0.3800)');
		expect(inn.opacity).toBe(0);
	});

	it('zooming in, the old page grows past the camera, more per level crossed, up to the cap', () => {
		const at = (steps, extra = {}) =>
			zoomFrames({ dir: 1, steps, origin, centre, reduce: false, ...extra }, 1)[0].transform;
		expect(at(1)).toMatch(/scale\(2\.6000\)$/);
		expect(at(2)).toMatch(/scale\(4\.0000\)$/);
		expect(at(2, { cap: Infinity })).toMatch(/scale\(6\.7600\)$/);
	});

	it('zooming out, the page coming back starts at most four times the screen', () => {
		const at = (steps) => zoomFrames({ dir: -1, steps, origin, centre, reduce: false }, 0)[1];
		expect(at(1).transform).toMatch(/scale\(2\.6000\)$/);
		expect(at(3).transform).toBe('translate(-600.00px, 300.00px) scale(4.0000)');
		expect(zoomFrames({ dir: -1, steps: 3, origin, centre, reduce: false }, 1)[1]).toEqual(rest);
	});

	it('takes its growth, seed size and blur from the move', () => {
		const move = { dir: 1, steps: 1, origin, centre, reduce: false, grow: 2, seed: 0.5, blur: 4 };
		const [out, inn] = zoomFrames(move, 1);
		expect(out.transform).toMatch(/scale\(2\.0000\)$/);
		expect(out.filter).toBe('blur(4.00px)');
		expect(zoomFrames(move, 0)[1].transform).toMatch(/scale\(0\.5000\)$/);
		expect(inn.filter).toBe('blur(0.00px)');
	});

	it('with reduced motion, pages only cross-fade', () => {
		const [out, inn] = zoomFrames({ dir: 1, steps: 3, origin, centre, reduce: true }, 0.5);
		expect(out.transform).toMatch(/scale\(1\.0000\)$/);
		expect(inn.transform).toMatch(/scale\(1\.0000\)$/);
		expect(out.filter).toBe('blur(0.00px)');
		expect(inn.filter).toBe('blur(0.00px)');
		expect(out.opacity).toBe(0.5);
		expect(inn.opacity).toBe(0.5);
	});
});

describe('originOf', () => {
	const a = { x: 100, y: 100 };

	it('going deeper, zooms around the picked spot, or the centre without one', () => {
		expect(originOf(0, 1, a, centre, [])).toBe(a);
		expect(originOf(0, 1, null, centre, [])).toBe(centre);
	});

	it('remembers where each level was opened: the first at the spot, the rest at the centre', () => {
		/** @type {({ x: number, y: number } | null | undefined)[]} */
		const opened = [];
		originOf(0, 3, a, centre, opened);
		expect(opened.slice(1)).toEqual([a, centre, centre]);
	});

	it('going up, zooms back toward where the level above the destination was opened', () => {
		/** @type {({ x: number, y: number } | null | undefined)[]} */
		const opened = [];
		originOf(0, 1, a, centre, opened);
		const b = { x: 900, y: 50 };
		originOf(1, 2, b, centre, opened);
		expect(originOf(2, 1, null, centre, opened)).toBe(b);
		expect(originOf(1, 0, null, centre, opened)).toBe(a);
		expect(originOf(2, 0, null, centre, opened)).toBe(a);
	});

	it('going up to a level never opened from here (a deep link), zooms around the centre', () => {
		expect(originOf(3, 2, null, centre, [])).toBe(centre);
	});
});

describe('zoomIn and zoomOut', () => {
	/** @type {import('./zoom.js').Move} */
	const move = {
		dir: 1,
		from: 0,
		to: 1,
		steps: 1,
		origin,
		centre,
		duration: 500,
		reduce: false
	};
	const restCss = `transform: ${rest.transform}; opacity: 1; filter: ${rest.filter};`;

	it('without a move, the page just appears', () => {
		expect(zoomIn(node, null)).toEqual({ duration: 0 });
		expect(zoomOut(node, null)).toEqual({ duration: 0 });
		// Svelte hands a transition {} when its parameter is null.
		expect(zoomIn(node, {})).toEqual({ duration: 0 });
		expect(zoomOut(node, {})).toEqual({ duration: 0 });
	});

	it('take the move’s duration and an ease-out quart', () => {
		const t = zoomIn(node, move);
		expect(t.duration).toBe(500);
		expect(t.easing?.(0.5)).toBeCloseTo(0.9375);
	});

	it('the incoming page ends at rest (Svelte runs an intro to t = 1)', () => {
		expect(zoomIn(node, move).css?.(1, 0)).toBe(restCss);
	});

	it('the outgoing page starts at rest (Svelte runs an outro from t = 1)', () => {
		expect(zoomOut(node, move).css?.(1, 0)).toBe(restCss);
	});

	it('the outgoing page ends grown and gone', () => {
		const end = zoomOut(node, move).css?.(0, 1);
		expect(end).toContain('scale(2.6000)');
		expect(end).toContain('opacity: 0;');
	});

	it('runs as CSS alone, with nothing to call every frame', () => {
		expect(zoomIn(node, move)).not.toHaveProperty('tick');
		expect(zoomOut(node, move)).not.toHaveProperty('tick');
	});

	it('hints the page that starts large, and the incoming one drops the hint once landed', () => {
		const deeper = fakeNode();
		zoomOut(/** @type {Element} */ (/** @type {unknown} */ (deeper)), { ...move, dir: 1 });
		expect(deeper.style.willChange).toBe('transform');

		const up = fakeNode();
		zoomIn(/** @type {Element} */ (/** @type {unknown} */ (up)), { ...move, dir: -1 });
		expect(up.style.willChange).toBe('transform');
		up.fire('introend');
		expect(up.style.willChange).toBe('');
	});

	it('coming back up, the incoming page spends its unseen first frame at rest, then starts large', () => {
		const up = { ...move, dir: /** @type {const} */ (-1) };
		const t = zoomIn(/** @type {Element} */ (/** @type {unknown} */ (fakeNode())), up);
		const first = t.css?.(0, 1) ?? '';
		expect(first).toContain(`transform: ${rest.transform};`);
		expect(first).toContain('opacity: 0;');
		expect(t.css?.(0.01, 0.99)).toMatch(/scale\(2\.5\d+\)/);
	});

	it('going deeper, the incoming page starts small from the first frame', () => {
		expect(
			zoomIn(/** @type {Element} */ (/** @type {unknown} */ (fakeNode())), move).css?.(0, 1)
		).toContain('scale(0.3800)');
	});

	it('stacks the deeper page above the other, both ways', () => {
		const [shallow, deep] = [fakeNode(), fakeNode()];
		const as = (/** @type {unknown} */ n) => /** @type {Element} */ (n);
		zoomOut(as(shallow), { ...move, dir: 1 });
		zoomIn(as(deep), { ...move, dir: 1 });
		expect([shallow.style.zIndex, deep.style.zIndex]).toEqual(['0', '1']);

		const [leaving, arriving] = [fakeNode(), fakeNode()];
		zoomOut(as(leaving), { ...move, dir: -1 });
		zoomIn(as(arriving), { ...move, dir: -1 });
		expect([leaving.style.zIndex, arriving.style.zIndex]).toEqual(['1', '0']);
	});

	it('leaves the page that starts small unhinted, and every page under reduced motion', () => {
		const small = fakeNode();
		zoomIn(/** @type {Element} */ (/** @type {unknown} */ (small)), { ...move, dir: 1 });
		expect(small.style.willChange).toBe('');

		const calm = fakeNode();
		zoomOut(/** @type {Element} */ (/** @type {unknown} */ (calm)), {
			...move,
			dir: 1,
			reduce: true
		});
		expect(calm.style.willChange).toBe('');
	});
});

describe('fade-through', () => {
	const at = (move, time) => zoomFrames(move, quartOut(time));
	for (const dir of /** @type {const} */ ([1, -1])) {
		const move = { dir, steps: 3, origin, centre, reduce: false };
		it(`never shows both pages at once (${dir > 0 ? 'in' : 'out'}), handing over at 35%`, () => {
			for (let i = 0; i <= 100; i++) {
				const [out, inn] = at(move, i / 100);
				expect(Math.min(out.opacity, inn.opacity)).toBeLessThanOrEqual(1e-9);
			}
			expect(at(move, 0.175)[0].opacity).toBeCloseTo(0.5, 6);
			expect(at(move, 0.35)[0].opacity).toBeCloseTo(0, 6);
			expect(at(move, 0.35)[1].opacity).toBeCloseTo(0, 6);
			expect(at(move, 0.675)[1].opacity).toBeCloseTo(0.5, 6);
			expect(at(move, 1)[1].opacity).toBe(1);
		});
	}

	it('takes its handover from the move', () => {
		const move = { dir: 1, steps: 1, origin, centre, reduce: false, handover: 0.5 };
		expect(at(move, 0.25)[0].opacity).toBeCloseTo(0.5, 6);
		expect(at(move, 0.75)[1].opacity).toBeCloseTo(0.5, 6);
	});

	it('lets the page left behind go once it has faded out, and never under reduced motion', () => {
		expect(fadedAt({ reduce: false })).toBe(0.35);
		expect(fadedAt({ reduce: false, handover: 0.5 })).toBe(0.5);
		expect(fadedAt({ reduce: true })).toBe(1);
	});
});
