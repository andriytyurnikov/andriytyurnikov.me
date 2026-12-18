// The same scene as clouds.js in CSS 3D: no WebGL, no shader. Every puff faces the camera, so the
// puffs of a slab of sky can be drawn once, onto one canvas, and the slab hung in space as a flat
// layer. The browser's compositor does the rest: each frame moves one element, the world, and fades
// a few dozen others.
//
// - Tiers: thin, fine slabs near, where parallax shows; thick, coarse ones far off. A slab coming
//   closer fades in over the coarser one it is part of, which then leaves behind it.
// - Fog: sheets of the fog's colour hang between the slabs. Each lets through what is left of the
//   light from its depth, so a slab behind several is fogged as clouds.js fogs its sprites.

import { createFog, fade, ramp, rgb } from './fog.js';
import { CAP, DIP, FOV, look, LOOP, layout, lowerBound, SWELL } from './clouds.js';

const TAN = Math.tan((FOV * Math.PI) / 360);
const FAR = 4000;

/**
 * The tiers, near to far. deep: a slab's thickness; texels: per world unit; from: the depths over
 * which it gives way to the finer tier, gone at the first, whole at the second; to: those over which
 * it takes over from the coarser one, whole at the first, gone at the second; top, bottom: heights
 * it covers, the far ones only what shows over the deck in front; swell: how far its puffs are on
 * the way to the far, swollen shape clouds.js grows them to over NEAR_FAR.
 */
const TIERS = [
	{ deep: 50, texels: 3, from: [0, 0], to: [340, 400], top: 0, bottom: -285, swell: 0 },
	{ deep: 100, texels: 1.5, from: [280, 340], to: [700, 900], top: 0, bottom: -285, swell: 0.02 },
	{ deep: 100, texels: 1.5, from: [550, 700], to: [1150, 1350], top: 4, bottom: -215, swell: 0.2 },
	{ deep: 200, texels: 1, from: [950, 1150], to: [1600, 1900], top: 8, bottom: -160, swell: 0.6 },
	{ deep: 200, texels: 1, from: [1300, 1600], to: [FAR, FAR + 1], top: 12, bottom: -130, swell: 1 }
];
/** A far slab thins out over this much above its lower edge, so a gap in the deck shows no cut. */
const FEATHER = 70;
/** How far aside the camera goes before the near slabs are drawn anew, and the room others leave. */
const ASIDE = 100;
const ROOM = 240;
/**
 * Starts the scene in an element, as clouds.js does on a canvas.
 * @param {HTMLElement} root
 * @param {string} spriteUrl 2x2 atlas of four soft puffs
 * @param {(message: string) => void} fail
 * @param {{ invalidate?: () => void }} [options]
 */
export function createClouds(root, spriteUrl, fail, { invalidate } = {}) {
	const { data, zs } = layout();
	root.style.overflow = 'hidden';
	const world = document.createElement('div');
	world.style.cssText =
		'position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d;will-change:transform';
	root.append(world);

	let ready = false;
	const img = new Image();
	img.onload = () => {
		ready = true;
		invalidate?.();
	};
	img.onerror = () => fail('The cloud texture failed to load. Reload the page to try again.');
	img.src = spriteUrl;

	/**
	 * Draws a slab's puffs, far to near, on a canvas.
	 * @param {HTMLCanvasElement} canvas
	 * @param {typeof TIERS[number]} tier
	 * @param {number} k which slab along the flight
	 * @param {number} x where its middle is
	 */
	const bake = (canvas, tier, k, x) => {
		const c = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
		const t = tier.texels;
		c.setTransform(1, 0, 0, 1, 0, 0);
		c.clearRect(0, 0, canvas.width, canvas.height);
		c.imageSmoothingQuality = 'medium';
		const cell = img.naturalWidth / 2;
		const z0 = (((k * tier.deep) % LOOP) + LOOP) % LOOP;
		const end = lowerBound(zs, z0 + tier.deep);
		for (let i = lowerBound(zs, z0); i < end; i++) {
			const o = i * 7;
			const s0 = data[o + 4];
			const m = data[o + 6];
			const w = tier.swell;
			const s = s0 * (1 + m * SWELL * w);
			const top = Math.min(data[o + 1] + 30 * s0, CAP);
			const y = top - 30 * (s0 + (s - s0) * w) - (1 - m) * DIP * w;
			const px = (data[o] - x) * t + canvas.width / 2;
			const py = (tier.top - y) * t;
			const r = 32 * s * t;
			if (px < -1.5 * r || px > canvas.width + 1.5 * r || py > canvas.height + 1.5 * r) continue;
			const roll = -data[o + 3];
			const cos = Math.cos(roll);
			const sin = Math.sin(roll);
			const a = data[o + 5];
			c.setTransform(cos, sin, -sin, cos, px, py);
			c.drawImage(
				img,
				(a % 2) * cell,
				(1 - Math.floor(a / 2)) * cell,
				cell,
				cell,
				-r,
				-r,
				2 * r,
				2 * r
			);
		}
		if (tier.bottom <= -285) return;
		const edge = c.createLinearGradient(0, canvas.height - FEATHER * t, 0, canvas.height);
		edge.addColorStop(0, 'rgb(0 0 0 / 0)');
		edge.addColorStop(1, 'rgb(0 0 0)');
		c.setTransform(1, 0, 0, 1, 0, 0);
		c.globalCompositeOperation = 'destination-out';
		c.fillStyle = edge;
		c.fillRect(0, canvas.height - FEATHER * t, canvas.width, FEATHER * t);
		c.globalCompositeOperation = 'source-over';
	};

	/** Each tier's slabs by their place along the flight. */
	const slabs = TIERS.map(
		() => /** @type {Map<number, import('./fog.js').Layer & { x: number }>} */ (new Map())
	);
	const spare = TIERS.map(() => /** @type {HTMLCanvasElement[]} */ ([]));
	let width = 0;
	let height = 0;
	/** The view's half-width a unit ahead, the slabs are drawn for: they are redrawn for a wider one. */
	let spread = 0;
	const resize = new ResizeObserver(([entry]) => {
		({ width, height } = entry.contentRect);
		const need = (width / Math.max(1, height)) * TAN;
		if (need > spread || need < spread / 2) {
			spread = need * 1.05;
			slabs.forEach((live, n) => {
				for (const { el } of live.values()) el.remove();
				for (const el of spare[n].splice(0)) el.remove();
				live.clear();
			});
		}
		invalidate?.();
	});
	resize.observe(root);

	const last = new Float64Array(9).fill(NaN);
	let sky = '';
	const fog = createFog(world);

	/**
	 * @param {number} z depth, 0-4
	 * @param {number} dist distance flown
	 * @param {number[]} cam camera offset [x, y]
	 * @param {number[]} [turn] [yaw, roll] in radians
	 */
	const paint = (z, dist, cam, turn = [0, 0]) => {
		if (!width) return;
		const now = [width, height, z, dist, cam[0], cam[1], turn[0], turn[1], ready ? 1 : 0];
		if (now.every((v, i) => v === last[i])) return;
		last.set(now);

		const lk = look(z);
		const focal = height / 2 / TAN;
		const colour = rgb(lk.fog);
		const back = `linear-gradient(${(180 - (turn[1] * 180) / Math.PI).toFixed(2)}deg, ${rgb(lk.top)}, ${colour} 50%)`;
		if (back !== sky) root.style.background = sky = back;
		root.style.perspective = `${focal}px`;
		world.style.transform = `translateZ(${focal}px) rotateZ(${-turn[1]}rad) rotateY(${turn[0]}rad) translate3d(${-cam[0]}px, ${lk.y + cam[1]}px, ${dist}px)`;
		if (!ready) return;

		TIERS.forEach((tier, n) => {
			const live = slabs[n];
			// Out to the edge of the view where the tier ends, or of the puffs.
			const half = Math.min(1600, Math.ceil(spread * tier.to[1]) + (n ? ROOM : ASIDE + 30));
			const reach = Math.min(FAR, tier.to[1]);
			// Slab k fills world z from k deep to (k + 1) deep; the camera is at -dist, looking down z.
			const first = Math.ceil((-dist - reach) / tier.deep - 0.5);
			const final = Math.floor(-dist / tier.deep - 0.5);
			for (const [k, slab] of live) {
				if (k >= first && k <= final) continue;
				fade(slab, 0);
				spare[n].push(/** @type {HTMLCanvasElement} */ (slab.el));
				live.delete(k);
			}
			for (let k = first; k <= final; k++) {
				let slab = live.get(k);
				// The near tier is narrow: it is drawn anew where the camera has moved aside.
				if (!slab || (n === 0 && Math.abs(slab.x - cam[0]) > ASIDE)) {
					const canvas =
						/** @type {HTMLCanvasElement | undefined} */ (slab?.el) ??
						spare[n].pop() ??
						document.createElement('canvas');
					if (!canvas.isConnected) {
						const w = 2 * half;
						const h = tier.top - tier.bottom;
						canvas.width = w * tier.texels;
						canvas.height = h * tier.texels;
						canvas.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;max-width:none;transform-origin:0 0;will-change:transform,opacity;visibility:hidden`;
						world.append(canvas);
					}
					const x = n === 0 ? cam[0] : 0;
					bake(canvas, tier, k, x);
					const mid = (k + 0.5) * tier.deep;
					canvas.style.transform = `translate3d(${x - half}px, ${-tier.top}px, ${mid}px)`;
					slab = { el: canvas, alpha: slab?.alpha ?? 0, mid, x };
					live.set(k, slab);
				}
				const d = -dist - slab.mid;
				const near = Math.pow(Math.max(0, (FAR * (1 - 1 / Math.max(1, d))) / (FAR - 1)), 20);
				const shown = ramp(tier.from[0], tier.from[1], d) * (1 - ramp(tier.to[0], tier.to[1], d));
				fade(slab, d > lk.far ? 0 : near * shown);
			}
		});
		fog(dist, lk.far, colour);
	};

	const destroy = () => {
		resize.disconnect();
		img.onload = null;
		img.onerror = null;
		world.remove();
	};

	return { paint, destroy };
}
