import { describe, expect, it } from 'vitest';
import { look, lowerBound, reachOf, spriteDepths } from './clouds.js';

describe('look', () => {
	it('at a whole depth, is that level’s key', () => {
		const cloud = look(0);
		expect(cloud.y).toBe(-15);
		expect(cloud.far).toBeCloseTo(4000);
		expect(cloud.pace).toBeCloseTo(1);
		expect(cloud.fog).toEqual([69 / 255, 132 / 255, 180 / 255]);

		const fog = look(3);
		expect(fog.y).toBe(-150);
		expect(fog.far).toBeCloseTo(320);
		expect(fog.pace).toBeCloseTo(8);
		expect(fog.top).toEqual([214 / 255, 224 / 255, 234 / 255]);
	});

	it('blends height linearly, fog distance and pace geometrically', () => {
		const half = look(0.5);
		expect(half.y).toBe(-30);
		expect(half.far).toBeCloseTo(Math.sqrt(4000 * 1600));
		expect(half.pace).toBeCloseTo(Math.SQRT2);
	});

	it('holds at the ends instead of extrapolating', () => {
		expect(look(-1)).toEqual(look(0));
		expect(look(4)).toEqual(look(3));
	});
});

// mrdoob's shader, as the GPU runs it, for a sprite d ahead: projected with fov 30°, near 1, far 4000,
// it reads the window depth zw = gl_FragCoord.z and 1 / gl_FragCoord.w = clip w.
/** @param {number} d @param {number} far */
const mrdoob = (d, far) => {
	const [n, f] = [1, 4000];
	const clipZ = ((f + n) / (n - f)) * -d + (2 * f * n) / (n - f);
	const zw = (clipZ / d) * 0.5 + 0.5;
	const t = Math.min(1, Math.max(0, (zw * d + 100) / (far + 100)));
	return { fog: t * t * (3 - 2 * t), fade: Math.pow(zw, 20), clipped: d >= f || d <= n };
};

describe('spriteDepths', () => {
	for (const far of [4000, 1600, 700, 320, look(1.3).far, look(2.8).far]) {
		const { near, far: last } = spriteDepths(far);

		it(`fog ${Math.round(far)}: a sprite past the range is fully fogged or clipped`, () => {
			for (const d of [last, last + 0.5, last + 10, last * 2]) {
				const at = mrdoob(d, far);
				expect(at.clipped || at.fog === 1).toBe(true);
			}
		});

		it(`fog ${Math.round(far)}: a sprite nearer than the range moves no colour half a level`, () => {
			for (const d of [near, near / 2, 1.5]) {
				expect(mrdoob(d, far).fade * 255).toBeLessThan(0.5);
			}
		});

		it(`fog ${Math.round(far)}: the range is tight, so nothing that shows is cut`, () => {
			expect(mrdoob(near + 0.5, far).fade * 255).toBeGreaterThan(0.5);
			if (far < 3990) expect(mrdoob(last - 3, far).fog).toBeLessThan(1);
		});
	}
});

describe('lowerBound', () => {
	const zs = [0, 1, 1, 2, 5, 8];
	it('finds the first value at least v', () => {
		expect(lowerBound(zs, -1)).toBe(0);
		expect(lowerBound(zs, 1)).toBe(1);
		expect(lowerBound(zs, 1.5)).toBe(3);
		expect(lowerBound(zs, 8)).toBe(5);
		expect(lowerBound(zs, 9)).toBe(6);
	});
});

describe('reachOf', () => {
	// An 8 x 8 atlas: four 4 x 4 cells, each two texels to a half-width.
	/** @param {[number, number][]} opaque */
	const atlas = (opaque) => {
		const rgba = new Uint8Array(8 * 8 * 4);
		for (const [x, y] of opaque) rgba[(y * 8 + x) * 4 + 3] = 1;
		return rgba;
	};

	it('is 0 for a clear atlas', () => {
		expect(reachOf(atlas([]), 8, 8)).toBe(0);
	});

	it('measures to the far corner of the farthest texel with any alpha, in any cell', () => {
		expect(reachOf(atlas([[1, 1]]), 8, 8)).toBeCloseTo(Math.SQRT1_2);
		expect(reachOf(atlas([[5, 6]]), 8, 8)).toBeCloseTo(Math.SQRT1_2);
		expect(
			reachOf(
				atlas([
					[1, 1],
					[4, 5]
				]),
				8,
				8
			)
		).toBeCloseTo(Math.hypot(1, 0.5));
		expect(reachOf(atlas([[0, 0]]), 8, 8)).toBeCloseTo(Math.SQRT2);
	});
});
