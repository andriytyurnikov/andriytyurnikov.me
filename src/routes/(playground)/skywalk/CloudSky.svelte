<!--
	The sky the panels float in: mrdoob's clouds (clouds.js), flown at a depth. A change of depth is
	one ease-out quart, however many levels it crosses, and the camera dives as it goes; between
	changes it drifts, faster the deeper it is.
-->
<script>
	import { onMount } from 'svelte';
	import { quartOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';
	import { asset } from '$app/paths';

	import { createClouds, look } from './clouds.js';

	// Travel: drift per second (times the level's pace), and distance flown per level of depth.
	const DRIFT = 2;
	const DIVE = 160;

	/**
	 * @type {{
	 *   depth: number,
	 *   view: { cam: number[] },
	 *   onerror: (message: string) => void,
	 *   [attribute: string]: unknown
	 * }}
	 * view.cam is the camera's steer toward the picked spot. It changes every frame during a move,
	 * so it is a plain object read by the frame loop rather than state.
	 */
	let { depth, view, onerror, ...rest } = $props();

	const reduce = new MediaQuery('prefers-reduced-motion: reduce');
	const z = Tween.of(() => depth, {
		duration: () => (reduce.current ? 250 : 500),
		easing: quartOut
	});

	/** @type {HTMLCanvasElement} */
	let canvas;

	onMount(() => {
		const clouds = createClouds(canvas, asset('images/skywalk/clouds.png'), onerror);
		if (!clouds) return;
		/** @type {number | null} */
		let last = null;
		let dist = 0;
		let zPrev = z.current;
		let raf = 0;
		/** @param {number} now */
		const frame = (now) => {
			const dt = Math.min(0.1, Math.max(0, (now - (last ?? now)) / 1000));
			last = now;
			const zv = z.current;
			if (!reduce.current) dist += (zv - zPrev) * DIVE + dt * DRIFT * look(zv).pace;
			zPrev = zv;
			if (!document.hidden) clouds.paint(zv, dist, view.cam);
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			clouds.destroy();
		};
	});
</script>

<canvas
	class="scene"
	bind:this={canvas}
	aria-label="Clouds. Scroll, drag up or down, or use the arrow keys to change depth."
	{...rest}
></canvas>

<style>
	.scene {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		touch-action: none;
		cursor: ns-resize;
	}
</style>
