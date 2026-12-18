<!--
	The sky the panels float in: mrdoob's clouds (clouds.js), or the lab's CSS 3D ones (layers.js,
	puffs.js, loaded when picked), flown at a depth. A change of depth is one ease-out quart, however
	many levels it crosses, and the camera turns toward the picked spot as it goes; between changes it
	drifts, faster the deeper it is.

	One frame loop on one clock: each frame's timestamp, the time the pages' zoom animations run on
	too, so sky and panels move as one. It asks for frames only while something moves: under
	prefers-reduced-motion a still sky draws nothing until the depth, the size or the texture changes.
-->
<script>
	import { untrack } from 'svelte';
	import { quartOut } from 'svelte/easing';
	import { MediaQuery } from 'svelte/reactivity';
	import { asset } from '$app/paths';
	import { panEase, passCamera } from '#lib/zoom/zoom.js';

	import { createClouds, look } from './clouds.js';

	// Travel: drift per second (times the level's pace), and distance flown per level of depth.
	const DRIFT = 2;
	const DIVE = 160;
	// How far ahead a page stands in the sky, in world units: the scale of a pass's swerve in it.
	const PAGE = 200;

	/**
	 * @type {{
	 *   renderer?: 'sprites' | 'css' | 'puffs',
	 *   depth: number,
	 *   side?: number,
	 *   move?: import('#lib/zoom/zoom.js').Move | null,
	 *   view: { cam: number[] },
	 *   onerror: (message: string) => void,
	 *   [attribute: string]: unknown
	 * }}
	 * view.cam is where the camera steers at the depth it is heading for; the sky turns to it over the
	 * move. A plain object, read when the depth or the side changes. side is where the page sits along
	 * its depth: between two pages at one depth the camera swerves across to the page beside, as the
	 * pages' camera does (see passCamera). move is the pages' move, read as a glide
	 * starts, so sky and pages take the same time; without one, a glide takes 600 ms (300 with
	 * reduced motion). renderer is what draws the clouds; a new one starts on a new canvas, the
	 * flight going on where it was.
	 */
	let { renderer = 'sprites', depth, side = 0, move = null, view, onerror, ...rest } = $props();

	const reduce = new MediaQuery('prefers-reduced-motion: reduce');

	/** @type {{ paint: (z: number, dist: number, cam: number[], turn: number[], ahead: number[]) => void, destroy: () => void } | null} */
	let clouds = null;

	// The loop's own state: plain variables, so a frame costs no reactivity.
	let z = untrack(() => depth);
	let cam = untrack(() => view.cam.slice());
	let dist = 0;
	/** @type {number | null} */
	let last = null;
	let raf = 0;
	/** The camera's turn, [yaw, roll]: level but for a pass. */
	let turn = [0, 0];
	/**
	 * pan: the pages' pass, when the glide is one, with k, world units per px of it; flown: how far
	 * forward it has flown so far, in world units.
	 * @type {{ t0: number | null, ms: number, z0: number, z1: number, c0: number[], c1: number[],
	 *   pan: import('#lib/zoom/zoom.js').Move | null, k: number, flown: number } | null}
	 */
	let glide = null;

	/** @param {number} now */
	const frame = (now) => {
		raf = 0;
		const dt = Math.min(0.1, Math.max(0, (now - (last ?? now)) / 1000));
		last = now;
		const z0 = z;
		if (glide) {
			glide.t0 ??= now;
			const p = Math.min(1, (now - glide.t0) / glide.ms);
			// The pages' own curve: a zoom eases out; a pass shapes its own swerve.
			const e = glide.pan ? panEase(p) : quartOut(p);
			const { z0: a, z1: b, c0, c1 } = glide;
			z = a + (b - a) * e;
			cam = [c0[0] + (c1[0] - c0[0]) * e, c0[1] + (c1[1] - c0[1]) * e];
			if (glide.pan) {
				// The pages' camera, in the sky's units: it swerves across, heading and banking.
				const pose = passCamera(glide.pan, e);
				dist += pose.z * glide.k - glide.flown;
				glide.flown = pose.z * glide.k;
				cam = [c0[0] + pose.x * glide.k, c0[1]];
				turn = [pose.yaw, pose.roll];
			}
			if (p === 1) {
				glide = null;
				turn = [0, 0];
			}
		}
		const drifting = !reduce.current;
		if (drifting) dist += (z - z0) * DIVE + dt * DRIFT * look(z).pace;
		// Where the glide ends, for a sky that draws ahead of itself: its depth, and how far off it is.
		const to = glide ? glide.z1 : z;
		clouds?.paint(z, dist, cam, turn, [to, drifting ? (to - z) * DIVE : 0]);
		if (glide || drifting) wake();
		else last = null;
	};

	/** Ask for a frame, unless one is already coming. */
	const wake = () => {
		if (!raf && clouds) raf = requestAnimationFrame(frame);
	};

	/**
	 * The canvas (an empty div for the CSS layers), attached: the scene starts with it and ends with it.
	 * @param {any} canvas
	 */
	const sky = (canvas) => {
		let gone = false;
		const kind = untrack(() => renderer);
		/** @param {typeof createClouds | typeof import('./layers.js').createClouds} create */
		const start = (create) => {
			if (gone) return;
			clouds = untrack(() =>
				create(canvas, asset('images/skywalk/clouds.png'), onerror, { invalidate: wake })
			);
			wake();
		};
		if (kind !== 'sprites')
			(kind === 'css' ? import('./layers.js') : import('./puffs.js')).then(
				(module) => start(module.createClouds),
				() => onerror('These clouds failed to load. Reload the page to try again.')
			);
		else start(createClouds);
		return () => {
			gone = true;
			cancelAnimationFrame(raf);
			raf = 0;
			clouds?.destroy();
			clouds = null;
		};
	};

	// Where the sky was last sent: a new depth or side glides there, starting on the next frame, as
	// the pages' animations do.
	let aim = untrack(() => [depth, side]);
	$effect(() => {
		const to = depth;
		const at = side;
		untrack(() => {
			if (aim[0] === to && aim[1] === at) return;
			aim = [to, at];
			const pan = move && !move.dir && !move.reduce && move.focal ? move : null;
			const k = pan ? PAGE / (pan.focal ?? 1) : 0;
			glide = {
				t0: null,
				ms: move?.duration ?? (reduce.current ? 300 : 600),
				z0: z,
				z1: to,
				c0: cam,
				// A pass ends where its swerve does; anything else steers where the page says.
				c1: pan ? [cam[0] + passCamera(pan, 1).x * k, cam[1]] : view.cam.slice(),
				pan,
				k,
				flown: 0
			};
			turn = [0, 0];
			wake();
		});
	});

	// Motion allowed again: the drift resumes.
	$effect(() => {
		if (!reduce.current) untrack(wake);
	});
</script>

{#key renderer}
	<svelte:element
		this={renderer === 'sprites' ? 'canvas' : 'div'}
		class="scene"
		role="img"
		{@attach sky}
		aria-label="Clouds. Scroll, drag up or down, or use the arrow keys to change depth."
		{...rest}
	></svelte:element>
{/key}

<style>
	.scene {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		/* Drags up and down change depth; sideways ones stay the browser's swipe back and forward. */
		touch-action: pan-x;
		cursor: ns-resize;
	}
</style>
