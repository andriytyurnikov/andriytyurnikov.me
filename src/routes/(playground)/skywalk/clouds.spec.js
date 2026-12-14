import { describe, expect, it } from 'vitest';
import { look } from './clouds.js';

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
