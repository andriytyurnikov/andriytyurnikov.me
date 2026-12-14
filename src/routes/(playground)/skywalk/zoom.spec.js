import { describe, expect, it } from 'vitest';
import { panelFrames, zoomIn, zoomOut } from './zoom.js';

const C = { x: 500, y: 400 };
const O = { x: 700, y: 300 };
const rest = {
	transform: 'translate(0.00px, 0.00px) scale(1.0000)',
	opacity: 1,
	filter: 'blur(0.00px)'
};
const node = /** @type {Element} */ ({});

describe('panelFrames', () => {
	for (const dir of /** @type {const} */ ([1, -1])) {
		const T = { dir, steps: 1, O, C };
		const name = dir > 0 ? 'zooming in' : 'zooming out';

		it(`${name}, the outgoing panel starts at rest`, () => {
			const [out] = panelFrames(T, 0, false);
			expect(out).toEqual(rest);
		});

		it(`${name}, the incoming panel lands at rest and the outgoing one is gone`, () => {
			const [out, inn] = panelFrames(T, 1, false);
			expect(inn.opacity).toBe(1);
			expect(inn.transform).toMatch(/scale\(1\.0000\)$/);
			expect(inn.transform).toMatch(/translate\(-?0\.00px, -?0\.00px\)/);
			expect(inn.filter).toBe('blur(0.00px)');
			expect(out.opacity).toBe(0);
		});
	}

	it('zooming in, the new panel emerges from the picked spot, small', () => {
		const [, inn] = panelFrames({ dir: 1, steps: 1, O, C }, 0, false);
		expect(inn.transform).toBe('translate(200.00px, -100.00px) scale(0.3800)');
		expect(inn.opacity).toBe(0);
	});

	it('zooming in, the old panel grows past the camera, more per level crossed', () => {
		const [one] = panelFrames({ dir: 1, steps: 1, O, C }, 1, false);
		const [two] = panelFrames({ dir: 1, steps: 2, O, C }, 1, false);
		expect(one.transform).toMatch(/scale\(2\.6000\)$/);
		expect(two.transform).toMatch(/scale\(6\.7600\)$/);
	});

	it('with reduced motion, panels only cross-fade', () => {
		const [out, inn] = panelFrames({ dir: 1, steps: 3, O, C }, 0.5, true);
		expect(out.transform).toMatch(/scale\(1\.0000\)$/);
		expect(inn.transform).toMatch(/scale\(1\.0000\)$/);
		expect(out.filter).toBe('blur(0.00px)');
		expect(inn.filter).toBe('blur(0.00px)');
		expect(out.opacity).toBe(0.5);
		expect(inn.opacity).toBe(0.5);
	});
});

describe('zoomIn and zoomOut', () => {
	/** @type {import('./zoom.js').Move} */
	const move = { dir: 1, steps: 1, O, C, duration: 500, reduce: false };
	const restCss = `transform: ${rest.transform}; opacity: 1; filter: ${rest.filter};`;

	it('without a move, the page just appears', () => {
		expect(zoomIn(node, null)).toEqual({ duration: 0 });
		expect(zoomOut(node, null)).toEqual({ duration: 0 });
	});

	it('take the move’s duration and an ease-out quart', () => {
		const t = zoomIn(node, move);
		expect(t.duration).toBe(500);
		expect(t.easing?.(0.5)).toBeCloseTo(0.9375);
	});

	it('the incoming panel ends at rest (Svelte runs an intro to t = 1)', () => {
		expect(zoomIn(node, move).css?.(1, 0)).toBe(restCss);
	});

	it('the outgoing panel starts at rest (Svelte runs an outro from t = 1)', () => {
		expect(zoomOut(node, move).css?.(1, 0)).toBe(restCss);
	});

	it('the outgoing panel ends grown and gone', () => {
		const end = zoomOut(node, move).css?.(0, 1);
		expect(end).toContain('scale(2.6000)');
		expect(end).toContain('opacity: 0;');
	});

	it('the incoming panel reports its progress every frame, to steer the camera', () => {
		/** @type {number[]} */
		const seen = [];
		const t = zoomIn(node, { ...move, onProgress: (e) => seen.push(e) });
		t.tick?.(0.25, 0.75);
		t.tick?.(1, 0);
		expect(seen).toEqual([0.25, 1]);
	});
});
