import { describe, expect, it } from 'bun:test';
import {
	fadedAt,
	originOf,
	panEase,
	panFrames,
	passCamera,
	zoomFrames,
	zoomIn,
	zoomOut
} from './zoom.js';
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
		style: { willChange: '', zIndex: '', visibility: '' },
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

describe('a pass between pages at one level', () => {
	/** @type {import('./zoom.js').Move} */
	const right = {
		dir: 0,
		side: 1,
		span: 1500,
		width: 1000,
		focal: 2000,
		from: 0,
		to: 0,
		steps: 0,
		origin: centre,
		centre,
		duration: 600,
		reduce: false
	};
	const left = { ...right, side: /** @type {-1} */ (-1) };
	const as = (/** @type {unknown} */ n) => /** @type {Element} */ (n);
	const REST =
		'perspective(2000.00px) rotate(0.00000rad) translate3d(0.00px, 0px, 0.00px) rotateY(0.00000rad)';
	/** @param {string} transform */
	const parts = (transform) => {
		const n = [...transform.matchAll(/-?\d+\.\d+/g)].map((m) => Number(m[0]));
		return { roll: -n[1], x: n[2], z: n[3], yaw: n[4] };
	};

	/** Where a page's middle and its edges fall on screen, px from the middle. @param {string} transform */
	const onScreen = (transform) => {
		const p = parts(transform);
		const k = 2000 / (2000 - p.z);
		return { mid: p.x * k, k };
	};

	it('the camera starts and ends level and at rest, aside and a little ahead', () => {
		const start = passCamera(right, 0);
		expect([start.x, start.z, start.yaw, start.roll]).toEqual([0, 0, 0, 0]);
		const end = passCamera(right, 1);
		// Half the view, seen a quarter of a focal farther off, plus half the page and a margin.
		expect(end.x).toBeCloseTo(750 * 1.25 + 500 + 75);
		expect(end.z).toBeCloseTo(500);
		expect(end.yaw).toBeCloseTo(0, 10);
		expect(end.roll).toBeCloseTo(0, 10);
	});

	it('heads toward the next page, never past it', () => {
		const end = passCamera(right, 1);
		for (let t = 0.05; t < 1; t += 0.05) {
			const c = passCamera(right, t);
			const bearing = Math.atan2(end.x - c.x, end.z + 2000 - c.z);
			expect(c.yaw).toBeGreaterThan(0);
			expect(c.yaw).toBeLessThan(bearing);
		}
	});

	it('banks in a swell: from level, deepest at 35%, level again, never the other way', () => {
		const DEG = Math.PI / 180;
		const roll = (/** @type {number} */ t) => passCamera(right, t).roll;
		expect(roll(0.35)).toBeCloseTo(4.5 * DEG);
		for (let t = 0.01; t < 1; t += 0.01) {
			expect(roll(t)).toBeGreaterThan(0);
			expect(roll(t)).toBeLessThanOrEqual(4.5 * DEG + 1e-12);
		}
		// It eases in and out: the first and the last frames barely move.
		const frame = 1 / 36;
		expect(roll(frame) - roll(0)).toBeLessThan(0.02 * DEG);
		expect(roll(1 - frame) - roll(1)).toBeLessThan(0.02 * DEG);
		// And rounds over the top: a frame either side is all but as deep.
		expect(roll(0.35) - roll(0.35 + frame)).toBeLessThan(0.01 * DEG);
	});

	it('brings the next page to the middle from its own side, never slipping across and back', () => {
		let last = Infinity;
		for (let t = 0; t <= 1.0001; t += 1 / 36) {
			const { mid } = onScreen(panFrames(right, t)[1].transform);
			expect(mid).toBeGreaterThanOrEqual(-0.01);
			expect(mid).toBeLessThanOrEqual(last + 0.01);
			last = mid;
		}
	});

	it('mirrors going left', () => {
		for (const t of [0.2, 0.5, 1]) {
			const [r, l] = [passCamera(right, t), passCamera(left, t)];
			expect(l.x).toBeCloseTo(-r.x);
			expect(l.yaw).toBeCloseTo(-r.yaw);
			expect(l.roll).toBeCloseTo(-r.roll);
			expect(l.z).toBeCloseTo(r.z);
		}
	});

	it('the page left starts at rest, the next page ends at rest', () => {
		expect(panFrames(right, 0)[0].transform).toBe(REST);
		expect(panFrames(right, 1)[1].transform).toBe(REST);
	});

	it('the next page starts wholly off screen beside, the page left ends so', () => {
		// The view is 1500 wide; the pages 1000.
		const inn = onScreen(panFrames(right, 0)[1].transform);
		expect(inn.mid - 500 * inn.k).toBeGreaterThan(750);
		const out = onScreen(panFrames(right, 1)[0].transform);
		expect(out.mid + 500 * out.k).toBeLessThan(-750);
	});

	it('keeps both pages near their size while on screen, whole and sharp, and hands one to the other', () => {
		let both = false;
		for (let t = 0; t <= 1.0001; t += 0.05) {
			const seen = panFrames(right, t).map((f) => {
				const { mid, k } = onScreen(f.transform);
				const on = mid + 500 * k > -750 && mid - 500 * k < 750;
				if (on) {
					expect(k).toBeGreaterThan(0.7);
					expect(k).toBeLessThan(1.3);
				}
				expect([f.opacity, f.filter]).toEqual([1, 'none']);
				return on;
			});
			both ||= seen[0] && seen[1];
		}
		expect(both).toBe(true);
	});

	it('under reduced motion, cross-fades in place, evenly', () => {
		const [out, inn] = panFrames({ ...right, reduce: true }, 0.25);
		expect([out.transform, inn.transform]).toEqual(['none', 'none']);
		expect([out.opacity, inn.opacity]).toEqual([0.75, 0.25]);
	});

	it('runs for as long as a zoom, in CSS alone, on plain time: the swerve shapes itself', () => {
		const t = zoomIn(as(fakeNode()), right);
		expect(t.duration).toBe(600);
		expect(t.easing).toBe(panEase);
		expect(panEase(0.25)).toBe(0.25);
		expect(zoomOut(as(fakeNode()), right).easing).toBe(panEase);
		expect(t).not.toHaveProperty('tick');
	});

	it('keeps the page left above the next page, and hints both', () => {
		const [leaving, arriving] = [fakeNode(), fakeNode()];
		zoomOut(as(leaving), right);
		zoomIn(as(arriving), right);
		expect([leaving.style.zIndex, arriving.style.zIndex]).toEqual(['1', '0']);
		expect([leaving.style.willChange, arriving.style.willChange]).toEqual([
			'transform',
			'transform'
		]);
		arriving.fire('introend');
		expect(arriving.style.willChange).toBe('');
	});

	it('hints nothing under reduced motion', () => {
		const page = fakeNode();
		zoomIn(as(page), { ...right, reduce: true });
		expect(page.style.willChange ?? '').toBe('');
	});
});
