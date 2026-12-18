// The same scene as clouds.js the way Jaume Sanchez's CSS3D Clouds does it
// (https://www.clicktorelease.com/tutorials/css3dclouds/): every puff is one element in CSS 3D
// space, turning slowly on its own. No WebGL, no shader, and never more than two sets of COUNT puffs.
//
// - Sets: a level has a set of its own, picked for the view from there. At a level one set shows; on
//   the way to another, its set fades in over the first, or the first out from over it. Two sets take
//   turns at this, whatever the levels. Both are picked from one sky, mrdoob's sixteen thousand, so a
//   puff that both levels see stands in the same place in both, and stays put through the fade.
// - Which puffs: those in view from the level. Deep in the fog they are few enough to draw them all.
//   Up at Cloud thousands are in view, nearly all far off and buried in the deck, so the far ones
//   thin out, evenly and more with distance: each has its place in the draw, and fades in as the
//   camera drifts near enough for it. Those left grow to cover for the rest, nearly to the same size
//   on screen at any distance: a pyramid (GROW).
// - What a frame costs: the browser carries every element through every stage, from style to drawing,
//   so the count is the cost, and a write to one more so. On the way the set left is frozen, and the
//   set ahead is picked for where the camera will land: little is written but what passes close by.
//   The turning is the compositor's.
// - The browser sorts the puffs by depth, with a tree it builds in the order of the page: in an order
//   unlike that of their depths, the tree stays shallow. So the images are dealt out shuffled.
// - Fog: sheets of its colour between the puffs (fog.js).

import { createFog, fogAt, ramp, rgb } from './fog.js';
import { CAP, DIP, FOV, look, LOOP, layout, lowerBound, SWELL } from './clouds.js';

const TAN = Math.tan((FOV * Math.PI) / 360);
const FAR = 4000;
/** The most puffs a level has. */
const COUNT = 48;
/**
 * How many the draw goes round to, before the halving, and how far from that it may stray before it is
 * made anew.
 */
const AIM = 61;
const LEAST = 56;
const MOST = 66;
/**
 * The middle distances held most of the puffs, seven in ten, one behind another: every other one there
 * is left out, from whole at the first of these depths to half at the second, and back to whole from
 * the third to the fourth, where the few left make the skyline.
 */
const HALVED = [200, 300, 1000, 1200];
/**
 * Where puffs thin out with distance, those left grow to cover for the rest. At 1 each doubling of the
 * distance would have as many puffs, of twice the size: a pyramid, each step as large on screen as the
 * last. Short of 1, far clouds still look finer than near ones.
 */
const GROW = 0.7;
/** Seconds a puff takes to turn once, at the quickest and the slowest. */
const TURN = [120, 400];
/** How many start or stop turning a frame. */
const BATCH = 12;
/**
 * How far short of the next level its set has taken over, in levels. The flight there eases out, so
 * the two sets are out together for its first few frames, not for most of it.
 */
const SHORT = 0.4;
/** An image's size in world units, before its puff's scale: mrdoob's plane. */
const SIZE = 64;
/** An image's pixels each way. */
const TEXELS = 160;
/** A puff is moved or scaled once that shows by this many px. */
const SLACK = 0.25;

/**
 * An image, and what was last written to it. z is where its puff stands along the flight; share is its
 * opacity but for the fade close to the camera.
 * @typedef {{ el: HTMLCanvasElement, shape: number, puff: number, z: number, y: number, s: number,
 *   alpha: number, share: number, seen: number }} Slot
 */

/** mrdoob's fade close to the camera. @param {number} d */
const nearFade = (d) => (d <= 4 ? 0 : Math.pow((FAR * (1 - 1 / d)) / (FAR - 1), 20));

/** @param {Slot} slot @param {number} alpha */
const fade = (slot, alpha) => {
	const a = alpha < 0.004 ? 0 : Math.round(alpha * 100) / 100;
	if (a === slot.alpha) return;
	slot.alpha = a;
	slot.el.style.opacity = String(a);
};

/**
 * Starts the scene in an element, as clouds.js does on a canvas.
 * @param {HTMLElement} root
 * @param {string} spriteUrl 2x2 atlas of four soft puffs
 * @param {(message: string) => void} fail
 * @param {{ invalidate?: () => void }} [options]
 */
export function createClouds(root, spriteUrl, fail, { invalidate } = {}) {
	const { data, zs } = layout();
	const total = zs.length;
	root.style.overflow = 'hidden';

	// Each puff's place in the draw, 0-1, as a distance factor: its square root, so that the share of
	// puffs shown falls with the square of the distance, as their number in view grows.
	const place = new Float32Array(total);
	for (let i = 0, v = 0.5; i < total; i++) place[i] = Math.sqrt((v = (v + 0.618033988749895) % 1));
	// And its place in the halving, 0-1, which has nothing to do with the first.
	const odds = new Float32Array(total);
	for (let i = 0, v = 0.5; i < total; i++) odds[i] = v = (v + 0.7548776662466927) % 1;

	// The puffs in view of the camera being picked for, and how the draw ranks them: by distance times
	// place.
	const inView = new Int32Array(total);
	const rank = new Float32Array(total);
	const depthOf = new Float32Array(total);
	const yOf = new Float32Array(total);
	const sOf = new Float32Array(total);
	const shareOf = new Float32Array(total);
	const BINS = 1024;
	const bins = new Int32Array(BINS);
	let frame = 0;

	/** One set of puffs, with its own sky and fog, whole: it covers what is under it. */
	const createSet = () => {
		const view = document.createElement('div');
		view.style.cssText =
			'position:absolute;inset:0;overflow:hidden;will-change:opacity;visibility:hidden';
		const world = document.createElement('div');
		world.style.cssText =
			'position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d;will-change:transform';
		view.append(world);
		root.append(view);
		const fog = createFog(world, true);
		/** Free images by shape. @type {Slot[][]} */
		const free = [[], [], [], []];
		/** @type {Map<number, Slot>} */
		const held = new Map();
		/** @type {Animation[]} */
		const turns = [];
		/** How many of them turn: the first so many. */
		let turning = 0;
		/** The rank from which puffs are left out. */
		let cut = Infinity;
		let shown = false;
		let opacity = 1;
		let sky = '';

		/** @param {HTMLImageElement} atlas @param {boolean} still */
		const fill = (atlas, still) => {
			const cell = atlas.naturalWidth / 2;
			const slots = Array.from({ length: COUNT }, (_, n) => {
				const el = document.createElement('canvas');
				el.width = el.height = TEXELS;
				const at = [(n % 2) * cell, (1 - Math.floor((n % 4) / 2)) * cell];
				el.getContext('2d')?.drawImage(atlas, at[0], at[1], cell, cell, 0, 0, TEXELS, TEXELS);
				el.style.cssText = `position:absolute;left:${-SIZE / 2}px;top:${-SIZE / 2}px;width:${SIZE}px;height:${SIZE}px;max-width:none;opacity:0;pointer-events:none;will-change:transform,opacity`;
				if (!still) {
					const turned = el.animate(
						{ rotate: ['0deg', Math.random() < 0.5 ? '360deg' : '-360deg'] },
						{
							duration: (TURN[0] + Math.random() * (TURN[1] - TURN[0])) * 1000,
							iterations: Infinity
						}
					);
					turned.pause();
					turns.push(turned);
				}
				return { el, shape: n % 4, puff: -1, z: 0, y: NaN, s: NaN, alpha: 0, share: 0, seen: 0 };
			});
			for (let i = slots.length - 1; i > 0; i--) {
				const j = Math.floor(Math.random() * (i + 1));
				[slots[i], slots[j]] = [slots[j], slots[i]];
			}
			world.append(...slots.map((s) => s.el));
			for (const slot of slots) free[slot.shape].push(slot);
		};

		/** @param {boolean} on @param {number} alpha */
		const show = (on, alpha) => {
			if (on !== shown) {
				shown = on;
				view.style.visibility = on ? 'visible' : 'hidden';
			}
			const a = Math.round(alpha * 500) / 500;
			if (on && a !== opacity) view.style.opacity = String((opacity = a));
		};

		/**
		 * Sets the puffs turning, or stops them, a few a frame: all at once would hold a frame up.
		 * @param {boolean} on
		 */
		const turn = (on) => {
			for (let n = 0; n < BATCH; n++) {
				if (on && turning < turns.length) turns[turning++].play();
				else if (!on && turning > 0) turns[--turning].pause();
			}
		};

		/**
		 * Picks the puffs seen from a level, and deals them images.
		 * @param {number} level
		 * @param {number} dist how far the camera has flown, there
		 * @param {number[]} cam
		 * @param {number[]} turn
		 * @param {number} aspect
		 * @param {number} focal
		 */
		const pick = (level, dist, cam, [yaw, roll], aspect, focal) => {
			const lk = look(level);
			const cy = lk.y + cam[1];
			// The view's edges, as slopes from its middle; a banked view is taken as a circle.
			const edgeY = roll ? TAN * Math.hypot(1, aspect) : TAN;
			const edgeX = roll ? edgeY : TAN * aspect;
			const cos = Math.cos(yaw);
			const sin = Math.sin(yaw);
			const reach = Math.min(FAR, lk.far + 1);
			frame++;
			/** How much larger a puff is for the ones left out around it. @param {number} d */
			const grown = (d) => (d > cut ? Math.pow(d / cut, GROW) : 1);

			// In view: the world repeats every LOOP, farther than one can see, so each puff stands in it once.
			let n = 0;
			let within = 0;
			bins.fill(0);
			const base = Math.floor(-dist / LOOP) * LOOP;
			for (const offset of [base - LOOP, base]) {
				const to = lowerBound(zs, -dist - offset - 4);
				for (let i = lowerBound(zs, -dist - offset - reach); i < to; i++) {
					const o = i * 7;
					const d = -dist - offset - zs[i];
					const s0 = data[o + 4];
					const m = data[o + 6];
					// clouds.js's shape: far puffs swell on high ground and sink in low.
					const w = ramp(600, 2000, d);
					const s = s0 * (1 + m * SWELL * w);
					const top = Math.min(data[o + 1] + 30 * s0, CAP);
					const y = top - 30 * (s0 + (s - s0) * w) - (1 - m) * DIP * w;
					const x = data[o] - cam[0];
					const r = 32 * 1.2 * Math.max(s, s0 * grown(d));
					const ahead = cos * d + sin * x;
					if (Math.abs(cos * x - sin * d) - r > edgeX * ahead || ahead < 1) continue;
					if (Math.abs(y - cy) - r > edgeY * ahead) continue;
					if (fogAt(d, lk.far) > 0.997) continue;
					// Buried ones count as farther: the deck in front hides them.
					const buried = Math.max(0, CAP - 30 - (y + 30 * s)) * ramp(400, 900, d);
					const k = d * place[i] * (1 + buried / 60);
					rank[i] = k;
					depthOf[i] = d;
					yOf[i] = y;
					sOf[i] = s;
					inView[n++] = i;
					if (k < cut) within++;
					bins[Math.min(BINS - 1, Math.floor((k / FAR) * BINS))]++;
				}
			}
			// How far down the ranks the images go round. It stays where it is while that shows about as many
			// as meant: following every puff that comes or goes would fade many others a little, each frame.
			if (within > MOST || (within < LEAST && within < n)) {
				cut = Infinity;
				for (let b = 0, sum = 0; b < BINS && n > AIM; b++) {
					if (sum + bins[b] > AIM) {
						cut = ((b + (AIM - sum) / bins[b]) / BINS) * FAR;
						break;
					}
					sum += bins[b];
				}
			}

			for (let v = 0; v < n; v++) {
				const i = inView[v];
				const d = depthOf[i];
				// How much of it shows: puffs fade at the edge of the draw, and of the halving.
				const keep = 1 - 0.5 * ramp(HALVED[0], HALVED[1], d) * (1 - ramp(HALVED[2], HALVED[3], d));
				const half = Math.min(1, Math.max(0, (keep * 1.08 - odds[i]) / 0.08));
				shareOf[i] = half * (cut === Infinity ? 1 : 1 - ramp(0.85, 1, rank[i] / cut));
				const slot = shareOf[i] > 0 && held.get(i);
				if (slot) slot.seen = frame;
			}
			for (const [i, slot] of held) {
				if (slot.seen === frame) continue;
				fade(slot, 0);
				held.delete(i);
				free[slot.shape].unshift(slot);
			}
			// Near to far, so that if the images run out it is the farthest that go without.
			for (let v = n - 1; v >= 0; v--) {
				const i = inView[v];
				if (!shareOf[i]) continue;
				let slot = held.get(i);
				if (!slot) {
					// Its own shape, or, when those have run out, the one with the most left.
					const own = free[data[i * 7 + 5]];
					slot = (own.length ? own : free.reduce((a, b) => (b.length > a.length ? b : a))).pop();
					if (!slot) continue;
					held.set(i, slot);
					slot.puff = i;
					slot.seen = frame;
					slot.y = slot.s = NaN;
				}
				const px = focal / depthOf[i];
				const s = Math.max(sOf[i], data[i * 7 + 4] * grown(depthOf[i]));
				// Its top stays where it was: it grows down, into the deck.
				const y = yOf[i] - 30 * (s - sOf[i]);
				slot.z = -dist - depthOf[i];
				if (!(Math.abs(y - slot.y) * px < SLACK)) {
					slot.y = y;
					slot.el.style.translate = `${data[i * 7]}px ${-y}px ${slot.z}px`;
				}
				if (!(Math.abs(s - slot.s) * 32 * px < SLACK)) {
					slot.s = s;
					slot.el.style.transform = `rotate(${-data[i * 7 + 3]}rad) scale(${s})`;
				}
				slot.share = shareOf[i];
			}
		};

		/**
		 * Puts the camera where it is.
		 * @param {number} dist
		 * @param {string} perspective
		 * @param {string} transform
		 * @param {string} back
		 * @param {number} far
		 * @param {string} colour
		 */
		const place3d = (dist, perspective, transform, back, far, colour) => {
			if (back !== sky) view.style.background = sky = back;
			view.style.perspective = perspective;
			world.style.transform = transform;
			for (const slot of held.values()) fade(slot, slot.share * nearFade(-dist - slot.z));
			fog(dist, far, colour);
		};

		/** @type {number} */
		let level = NaN;
		return {
			fill,
			show,
			turn,
			pick,
			place: place3d,
			get level() {
				return level;
			},
			/** Gives the set to another level: its draw starts over. @param {number} to */
			give(to) {
				level = to;
				cut = Infinity;
			}
		};
	};

	const sets = [createSet(), createSet()];
	/** How much of the second set shows over the first. */
	let over = 0;
	/** The set of the level being flown to, and how much of it showed from which depth. */
	let goal = 0;
	let start = { z: NaN, share: 1 };

	let ready = false;
	const atlas = new Image();
	atlas.onload = () => {
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		for (const set of sets) set.fill(atlas, still);
		ready = true;
		invalidate?.();
	};
	atlas.onerror = () => fail('The cloud texture failed to load. Reload the page to try again.');
	atlas.src = spriteUrl;

	let width = 0;
	let height = 0;
	const resize = new ResizeObserver(([entry]) => {
		({ width, height } = entry.contentRect);
		invalidate?.();
	});
	resize.observe(root);

	const last = new Float64Array(11).fill(NaN);

	/**
	 * @param {number} z depth, 0-4
	 * @param {number} dist distance flown
	 * @param {number[]} cam camera offset [x, y]
	 * @param {number[]} [turn] [yaw, roll] in radians
	 * @param {number[]} [ahead] [the level being flown to, how far there is left to fly]
	 */
	const paint = (z, dist, cam, turn = [0, 0], ahead = [z, 0]) => {
		if (!width) return;
		const now = [width, height, z, dist, cam[0], cam[1], turn[0], turn[1], ready ? 1 : 0, ...ahead];
		if (now.every((v, i) => v === last[i])) return;
		last.set(now);

		const [level, left] = ahead;
		if (sets[goal].level !== level) {
			// Off to another level. Its set, if it is one of the two, goes on from what shows of it; or the
			// set that shows less is given to it, and starts from nothing.
			const other = 1 - goal;
			const first = Number.isNaN(sets[goal].level);
			if (!first && sets[other].level !== level) {
				const less = over >= 0.5 ? 0 : 1;
				over = less ? 0 : 1;
				goal = less;
				sets[goal].give(level);
			} else if (first) sets[goal].give(level);
			else goal = other;
			start = { z, share: first ? 1 : goal ? over : 1 - over };
		}
		const way = level - start.z;
		const by = Math.max(0.3, 1 - SHORT / Math.abs(way || 1));
		const done = way ? Math.min(1, Math.max(0, (z - start.z) / way / by)) : 1;
		const share = start.share + (1 - start.share) * done;
		over = goal ? share : 1 - share;

		const lk = look(z);
		const focal = height / 2 / TAN;
		const colour = rgb(lk.fog);
		const back = `linear-gradient(${(180 - (turn[1] * 180) / Math.PI).toFixed(2)}deg, ${rgb(lk.top)}, ${colour} 50%)`;
		const transform = `translateZ(${focal}px) rotateZ(${-turn[1]}rad) rotateY(${turn[0]}rad) translate3d(${-cam[0]}px, ${lk.y + cam[1]}px, ${dist}px)`;
		if (ready) sets[goal].pick(level, dist + left, cam, turn, width / height, focal);
		sets.forEach((set, n) => {
			const on = n ? over > 0 : over < 1;
			set.show(on, n ? over : 1);
			// The set left goes on turning while it shows; the next one starts once there.
			if (!on || (n === goal && z === level)) set.turn(on);
			if (on) set.place(dist, `${focal}px`, transform, back, lk.far, colour);
		});
	};

	const destroy = () => {
		resize.disconnect();
		atlas.onload = null;
		atlas.onerror = null;
		root.replaceChildren();
	};

	return { paint, destroy };
}
