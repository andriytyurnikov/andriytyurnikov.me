import { describe, expect, it } from 'bun:test';
import { drawingSize, look, lowerBound, reachOf, spriteDepths } from './clouds.js';

describe('look', () => {
	it('at a whole depth, is that level’s key', () => {
		const cloud = look(0);
		expect(cloud.y).toBe(-15);
		expect(cloud.far).toBeCloseTo(4000);
		expect(cloud.pace).toBeCloseTo(1);
		expect(cloud.fog).toEqual([69 / 255, 132 / 255, 180 / 255]);

		const fog = look(4);
		expect(fog.y).toBe(-150);
		expect(fog.far).toBeCloseTo(320);
		expect(fog.pace).toBeCloseTo(8);
		expect(fog.top).toEqual([214 / 255, 224 / 255, 234 / 255]);
	});

	it('blends height linearly, fog distance and pace geometrically', () => {
		const half = look(1.5);
		expect(half.y).toBe(-37.5);
		expect(half.far).toBeCloseTo(Math.sqrt(2530 * 1600));
		expect(half.pace).toBeCloseTo(Math.sqrt(Math.SQRT2 * 2));
	});

	it('puts Veil where Cloud and Mist met before it: the sky halfway between them', () => {
		const veil = look(1);
		const [cloud, mist] = [look(0), look(2)];
		expect(veil.y).toBe((cloud.y + mist.y) / 2);
		expect(veil.far).toBeCloseTo(Math.sqrt(cloud.far * mist.far), 0);
		expect(veil.pace).toBeCloseTo(Math.sqrt(cloud.pace * mist.pace));
		veil.fog.forEach((c, i) => expect(c).toBeCloseTo((cloud.fog[i] + mist.fog[i]) / 2));
		veil.top.forEach((c, i) => expect(c).toBeCloseTo((cloud.top[i] + mist.top[i]) / 2));
	});

	it('holds at the ends instead of extrapolating', () => {
		expect(look(-1)).toEqual(look(0));
		expect(look(5)).toEqual(look(4));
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

describe('drawingSize', () => {
	it('on a 2x screen up to Full HD, draws one pixel per CSS pixel', () => {
		expect(drawingSize(1512, 982, 2)).toEqual({ width: 1512, height: 982 });
		expect(drawingSize(1920, 1080, 2)).toEqual({ width: 1920, height: 1080 });
	});

	it('on a 1x screen, draws a quarter of its pixels, half each way', () => {
		expect(drawingSize(1280, 720, 1)).toEqual({ width: 640, height: 360 });
		expect(drawingSize(1280, 720, 1.5)).toEqual({ width: 960, height: 540 });
	});

	it('on a 3x phone, still one pixel per CSS pixel, no more', () => {
		expect(drawingSize(390, 844, 3)).toEqual({ width: 390, height: 844 });
	});

	it('on a larger screen, draws at most Full HD’s pixels, the same shape', () => {
		const six = drawingSize(3008, 1692, 2);
		expect(six.width * six.height).toBeLessThanOrEqual(1920 * 1080 + 3008);
		expect(six.width / six.height).toBeCloseTo(3008 / 1692, 2);
		expect(six.width).toBe(Math.round(3008 * Math.sqrt((1920 * 1080) / (3008 * 1692))));
	});

	it('takes another budget, and never goes below 2 × 2', () => {
		expect(drawingSize(2000, 1000, 2, 500_000)).toEqual({ width: 1000, height: 500 });
		expect(drawingSize(0, 0)).toEqual({ width: 2, height: 2 });
	});
});
