// What the two CSS 3D skies share (layers.js, puffs.js): fading a layer, and mrdoob's fog as sheets
// of its colour hung in the space between the clouds. Each lets through what is left of the light
// from its depth, so a cloud behind several is fogged as clouds.js fogs its sprites.

const FAR = 4000;

/**
 * The fog sheets' spacing. They hang this close only near, in thick fog; every other one goes over
 * MIDDLE, then every other one left over WIDE, by depth and by how far the fog reaches. A thin
 * fog through many sheets would be many faint blends, each rounded to 8 bits, and tint the whites.
 */
const SHEET = 50;
const MIDDLE = { depth: [320, 400], far: [500, 900] };
const WIDE = { depth: [1000, 1200], far: [1200, 2000] };

/** Far sheets reach only as low as the far slabs, near ones past the bottom of the view. */
const LOW = [900, 1350];

/** Smoothstep from a to b. @param {number} a @param {number} b @param {number} x */
export const ramp = (a, b, x) => {
	if (a === b) return x >= b ? 1 : 0;
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
/** mrdoob's fog at a depth, 0-1. @param {number} d @param {number} far */
export const fogAt = (d, far) => ramp(-100, far, d - 1);
/** @param {number[]} c */
export const rgb = (c) => `rgb(${c.map((v) => (v * 255).toFixed(1)).join(' ')})`;

/** @typedef {{ el: HTMLElement, alpha: number, mid: number }} Layer */

/** @param {Layer} layer @param {number} alpha */
export const fade = (layer, alpha) => {
	const a = alpha < 0.002 ? 0 : Math.round(alpha * 1000) / 1000;
	if (a === layer.alpha) return;
	if (!a !== !layer.alpha) layer.el.style.visibility = a ? 'visible' : 'hidden';
	layer.alpha = a;
	layer.el.style.opacity = String(a);
};

/**
 * Hangs the fog in a world whose camera flies down -z. Returns what draws it for a frame: how far the
 * camera has flown, the fog's distance, its colour.
 * @param {HTMLElement} world
 * @param {boolean} [low] hang the far sheets as low as the near ones, for clouds that reach down there
 */
export function createFog(world, low = false) {
	/** @type {Map<number, Layer & { tall: number }>} */
	const sheets = new Map();
	let fog = '';
	/** @param {number} dist @param {number} reach @param {string} colour */
	return (dist, reach, colour) => {
		// The sheets, near to far: each takes what is left down to what its depth's fog leaves.
		const recolour = colour !== fog;
		fog = colour;
		const first = Math.ceil((-dist - FAR) / SHEET);
		const final = Math.ceil(-dist / SHEET) - 1;
		for (const [j, sheet] of sheets) {
			if (j >= first && j <= final) continue;
			sheet.el.remove();
			sheets.delete(j);
		}
		let hid = 0;
		const thick = [MIDDLE, WIDE].map((s) => 1 - ramp(s.far[0], s.far[1], reach));
		for (let j = final; j >= first; j--) {
			const d = -dist - j * SHEET;
			const half = (1 - ramp(WIDE.depth[0], WIDE.depth[1], d)) * thick[1];
			const all = (1 - ramp(MIDDLE.depth[0], MIDDLE.depth[1], d)) * thick[0];
			const weight = j % 4 === 0 ? 1 : j % 2 === 0 ? half : all;
			let sheet = sheets.get(j);
			if (!weight || hid > 0.998) {
				if (sheet) fade(sheet, 0);
				continue;
			}
			if (!sheet) {
				const el = document.createElement('div');
				el.style.cssText = `position:absolute;left:-4000px;top:-6px;width:8000px;height:800px;transform-origin:0 0;will-change:transform,opacity;visibility:hidden;background:${colour};transform:translateZ(${j * SHEET}px)`;
				world.append(el);
				sheet = { el, alpha: 0, mid: j * SHEET, tall: 1 };
				sheets.set(j, sheet);
			} else if (recolour) sheet.el.style.background = colour;
			// Its fog is right for the middle of what hangs behind it, up to the next.
			const behind = (SHEET / 2) * (all + (1 - all) * (half * 2 + (1 - half) * 4));
			const to = hid + weight * Math.max(0, fogAt(d + behind, reach) - hid);
			fade(sheet, 1 - (1 - to) / (1 - hid));
			// Scaled, not resized: no layout, and a plain colour has nothing to blur.
			const tall = low ? 1 : d > LOW[1] ? 0.21 : d > LOW[0] ? 0.25 : 1;
			if (tall !== sheet.tall) {
				sheet.tall = tall;
				sheet.el.style.transform = `translateZ(${sheet.mid}px) scaleY(${tall})`;
			}
			hid = to;
		}
	};
}
