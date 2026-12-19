import { describe, expect, it } from 'bun:test';
import { Blob, DIALS, heightOf, TUNING } from './blob.js';

const { windup: WINDUP, pull: PULL, lag: LAG } = TUNING;

const W = 66;
const GAP = 4;

/** A blob at rest on the stop at x, sent n stops along (negative: to the left). */
const sent = (n, x = 0) => {
	const b = new Blob();
	b.place(x, x + W);
	const to = x + n * (W + GAP);
	b.go(to, to + W, n);
	return { b, to };
};

/** Every millisecond of a move, as [left, right, height]. */
const film = (b, ms = 1500) => {
	const frames = [];
	for (let t = 0; t < ms && b.advance(1); t++) frames.push([b.left, b.right, b.height]);
	return frames;
};

describe('heightOf', () => {
	it('is the rest height at the rest width', () => {
		expect(heightOf(W, W)).toBe(1);
	});
	it('thins as it stretches and stands taller as it squashes, within bounds', () => {
		expect(heightOf(2 * W, W)).toBeLessThan(1);
		expect(heightOf(W / 2, W)).toBeGreaterThan(1);
		expect(heightOf(100 * W, W)).toBe(0.7);
		expect(heightOf(1, W)).toBe(1.12);
	});
});

describe('Blob', () => {
	it('placed, rests there', () => {
		const b = new Blob();
		b.place(10, 76);
		expect(b.advance(16)).toBe(false);
		expect([b.left, b.right, b.height]).toEqual([10, 76, 1]);
	});

	it('winds up first: the end ahead draws back, the body squashes and leans back a little', () => {
		const { b } = sent(1);
		b.advance(WINDUP);
		expect(b.right).toBeCloseTo(W * (1 - PULL), 0);
		expect(b.left).toBeLessThan(0);
		expect(b.left).toBeGreaterThan((-W * PULL) / 2);
		expect(b.height).toBeGreaterThan(1);
	});

	it('the other way, winds up the other way', () => {
		const { b } = sent(-1, 200);
		b.advance(WINDUP);
		expect(b.left).toBeCloseTo(200 + W * PULL, 0);
		expect(b.right).toBeGreaterThan(200 + W);
		expect(b.right).toBeLessThan(200 + W + (W * PULL) / 2);
	});

	it('stretches on the way, overshoots, lands squashed and comes to rest exactly there', () => {
		const { b, to } = sent(1);
		const frames = film(b);
		expect(Math.min(...frames.map((f) => f[2]))).toBeLessThan(0.95);
		expect(Math.max(...frames.map((f) => f[1]))).toBeGreaterThan(to + W);
		const landing = frames.filter((f) => f[1] > to + W - 1);
		expect(Math.max(...landing.map((f) => f[2]))).toBeGreaterThan(1.05);
		expect(frames.length).toBeLessThan(1000);
		expect(b.resting).toBe(true);
		expect([b.left, b.right, b.height]).toEqual([to, to + W, 1]);
	});

	it('the end behind waits out the windup and the lag', () => {
		const { b } = sent(1);
		const frames = film(b, WINDUP + LAG);
		expect(Math.max(...frames.map((f) => f[0]))).toBeLessThan(1);
	});

	it('overshoots a long jump hardly more than a short one', () => {
		const over = (n) => {
			const { b, to } = sent(n);
			return Math.max(...film(b).map((f) => f[1])) - (to + W);
		};
		expect(over(5)).toBeLessThan(over(2) * 1.3);
	});

	it('never passes a wall, and squashes against it', () => {
		const { b, to } = sent(-4, 4 * (W + GAP));
		b.walls = [to - 2, Infinity];
		const frames = film(b);
		expect(Math.min(...frames.map((f) => f[0]))).toBeGreaterThanOrEqual(to - 2);
		expect(Math.max(...frames.map((f) => f[2]))).toBeGreaterThan(1.05);
		expect(b.left).toBe(to);
	});

	it('between stops of unlike widths, never changes height at once', () => {
		const b = new Blob();
		b.place(0, 66);
		b.go(70, 134, 1);
		b.advance(1);
		expect(Math.abs(b.height - 1)).toBeLessThan(0.002);
		film(b);
		expect([b.left, b.right, b.height]).toEqual([70, 134, 1]);
	});

	it('moves the same at any frame rate', () => {
		const at = (ms) => {
			const { b } = sent(2);
			for (let t = 0; t < 240; t += ms) b.advance(ms);
			return [b.left, b.right];
		};
		const [l, r] = at(16);
		expect(at(8)[0]).toBeCloseTo(l, 6);
		expect(at(8)[1]).toBeCloseTo(r, 6);
	});

	it('sent elsewhere in flight, changes course without a jump or a second windup', () => {
		const { b } = sent(3);
		b.advance(200);
		const [l, r] = [b.left, b.right];
		const v = b.ends[1].v;
		b.go(W + GAP, 2 * W + GAP, 1);
		b.advance(1);
		expect(Math.abs(b.left - l)).toBeLessThan(2);
		expect(Math.abs(b.right - r)).toBeLessThan(2);
		expect(b.ends[1].v).toBeGreaterThan(v * 0.8);
	});
});

describe('tuning', () => {
	it('starts from the dials: every value inside its range, on its step', () => {
		/** @param {any} dials @param {any} values */
		const check = (dials, values) => {
			for (const [k, d] of Object.entries(dials)) {
				if (!Array.isArray(d)) {
					check(d, values[k]);
					continue;
				}
				const [value, min, max, step] = d;
				expect(values[k]).toBe(value);
				expect(value).toBeGreaterThanOrEqual(min);
				expect(value).toBeLessThanOrEqual(max);
				expect(Math.abs(value / step - Math.round(value / step))).toBeLessThan(1e-9);
			}
		};
		check(DIALS, TUNING);
	});

	it("is the blob's own: without a windup it leaves at once, where the default draws back", () => {
		const right = (/** @type {import('./blob.js').Tuning | undefined} */ tune) => {
			const b = new Blob();
			if (tune) b.tune = tune;
			b.place(0, W);
			b.go(W + GAP, 2 * W + GAP, 1);
			b.advance(WINDUP);
			return b.right;
		};
		expect(right()).toBeLessThan(W);
		expect(right({ ...TUNING, windup: 0 })).toBeGreaterThan(W);
		expect(new Blob().tune).toBe(TUNING);
	});
});
