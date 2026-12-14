<!--
	Skywalk: a proof of concept for a zoom-like UI, and an experiment in how a HUD-inspired dialog
	opens and closes. Designed in Claude Design.

	Each depth is a route: the atlas, a genus, a species, its field note. This layout stays on
	screen across them: one full-bleed WebGL sky, the stage where the page's frosted panel floats,
	depth rails at the bottom. A navigation is a zoom: the panel left behind grows past the camera
	around the spot that was picked while the next emerges from it, and the camera dives and steers
	on the incoming panel's own clock. Single look by choice: the scene is mrdoob's sky, so the glass
	UI stays light in both themes.
-->
<script>
	import { afterNavigate, goto, onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { MediaQuery } from 'svelte/reactivity';

	import { findGenus, slugOf } from './atlas.js';
	import { LEVELS } from './clouds.js';
	import { setSkywalk } from './context.js';
	import { zoomIn, zoomOut } from './zoom.js';
	import CloudSky from './CloudSky.svelte';
	import LogDialog from './LogDialog.svelte';

	let { children } = $props();

	// A zoom takes 500 ms, however many levels it crosses. The tour dives to the field note and back
	// up, holding each level for 2.6 s.
	const TW_MS = 500;
	const TOUR = [1, 2, 3, 2, 1, 0];
	const TOUR_HOLD = 2600;
	// How far the camera turns toward the picked spot, in world units per screen width.
	const CAM_STEER = 120;

	/** @typedef {{ x: number, y: number }} Point */

	// ---------- where we are ----------
	/** @type {Record<string, number>} */
	const DEPTHS = {
		'/(playground)/skywalk': 0,
		'/(playground)/skywalk/[genus]': 1,
		'/(playground)/skywalk/[genus]/[species]': 2,
		'/(playground)/skywalk/[genus]/[species]/note': 3
	};
	/** @param {string | null | undefined} id */
	const depthOf = (id) => DEPTHS[id ?? ''] ?? -1;
	const depth = $derived(Math.max(0, depthOf(page.route.id)));

	// The trail the rails, keys and wheel dive along: the current genus and species, or the last
	// ones visited (first genus, first species to begin with).
	let last = $state({ genus: 'cumulus', species: 'humilis' });
	const trailGenus = $derived(page.params.genus ?? last.genus);
	const trailSpecies = $derived(
		page.params.species ??
			(trailGenus === last.genus
				? last.species
				: (findGenus(trailGenus)?.species[0].name ?? last.species))
	);
	/** @param {number} i depth */
	const hrefAt = (i) =>
		[
			resolve('skywalk'),
			resolve(`skywalk/${trailGenus}`),
			resolve(`skywalk/${trailGenus}/${trailSpecies}`),
			resolve(`skywalk/${trailGenus}/${trailSpecies}/note`)
		][Math.max(0, Math.min(3, i))];

	// ---------- the zoom ----------
	const reduce = new MediaQuery('prefers-reduced-motion: reduce');
	/** @type {HTMLElement} */
	let stage;
	/** The camera's steer, read by the sky every frame. */
	const view = { cam: [0, 0] };
	/** @type {(Point | null)[]} where each level was picked, to zoom back out toward it */
	const origins = [null, null, null, null];
	const camOff = [
		[0, 0],
		[0, 0],
		[0, 0],
		[0, 0]
	];
	/** @type {Point | null} the centre of the link that started the navigation */
	let picked = null;
	/** @type {import('./zoom.js').Move | null} */
	let move = $state.raw(null);
	let moving = false;

	/**
	 * @param {Element} el
	 * @returns {Point}
	 */
	const centreOf = (el) => {
		const r = el.getBoundingClientRect();
		return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
	};

	/** @param {MouseEvent} e */
	const pick = (e) => {
		const link = /** @type {Element} */ (e.target).closest('a[href]');
		if (link) picked = centreOf(link);
	};

	onNavigate((nav) => {
		const from = depthOf(nav.from?.route.id);
		const to = depthOf(nav.to?.route.id);
		const O = picked;
		picked = null;
		if (!tourDriven && tour) setTour(false);
		tourDriven = false;
		if (from < 0 || to < 0 || from === to) {
			move = null;
			return;
		}
		const C = centreOf(stage);
		const W = innerWidth || 1;
		const H = innerHeight || 1;
		if (to > from) {
			const o = O || C;
			for (let k = from + 1; k <= to; k++) {
				const first = k === from + 1;
				origins[k] = first ? o : C;
				camOff[k] = [
					camOff[k - 1][0] + (first ? ((o.x - C.x) / W) * CAM_STEER : 0),
					camOff[k - 1][1] - (first ? ((o.y - C.y) / H) * CAM_STEER * 0.4 : 0)
				];
			}
		}
		const cam0 = view.cam.slice();
		const cam1 = camOff[to].slice();
		moving = true;
		move = {
			dir: to > from ? 1 : -1,
			steps: Math.abs(to - from),
			O: to > from ? O || C : origins[to + 1] || C,
			C,
			duration: TW_MS * (reduce.current ? 0.5 : 1),
			reduce: reduce.current,
			// The camera follows the incoming panel's eased progress.
			onProgress: (e) => {
				view.cam = [cam0[0] + (cam1[0] - cam0[0]) * e, cam0[1] + (cam1[1] - cam0[1]) * e];
			}
		};
	});

	afterNavigate(() => {
		last = { genus: trailGenus, species: trailSpecies };
		if (!move) landed();
	});

	/** The incoming panel is in place: settle the camera, then focus the title or go on touring. */
	const landed = () => {
		moving = false;
		view.cam = camOff[depth].slice();
		if (tour) scheduleTour();
		else stage?.querySelector('h1')?.focus({ preventScroll: true });
	};

	/** @param {number} d levels, +1 deeper or -1 up */
	const step = (d) => {
		const target = Math.max(0, Math.min(3, depth + d));
		if (target !== depth) goto(hrefAt(target));
	};

	// ---------- the tour ----------
	let tour = $state(false);
	let tourStep = 0;
	let tourDriven = false;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let tourTimer;
	const scheduleTour = () => {
		clearTimeout(tourTimer);
		tourTimer = setTimeout(() => {
			// A step to the level already in view is skipped, as before.
			let target = TOUR[tourStep % TOUR.length];
			for (let i = 0; target === depth && i < TOUR.length; i++) {
				tourStep += 1;
				target = TOUR[tourStep % TOUR.length];
			}
			tourStep += 1;
			tourDriven = true;
			goto(hrefAt(target), { reset: false });
		}, TOUR_HOLD);
	};
	/** @param {boolean} on */
	const setTour = (on) => {
		tour = on;
		tourStep = 0;
		clearTimeout(tourTimer);
		if (on) scheduleTour();
	};
	$effect(() => () => clearTimeout(tourTimer));

	// ---------- input ----------
	let logOpen = $state(false);
	// Scroll and drag move one level per gesture step; a short hold stops trackpad momentum from
	// skipping levels.
	let wheelAcc = 0;
	let wheelHold = 0;
	/** @param {WheelEvent} e */
	const onWheel = (e) => {
		if (e.ctrlKey || logOpen) return;
		const sc = /** @type {Element | null} */ (e.target)?.closest?.('.panel');
		if (sc && sc.scrollHeight > sc.clientHeight + 1) {
			const atTop = sc.scrollTop <= 0;
			const atEnd = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1;
			if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atEnd)) return;
		}
		e.preventDefault();
		const t = performance.now();
		if (moving || t < wheelHold) {
			wheelAcc = 0;
			return;
		}
		wheelAcc += e.deltaY;
		if (Math.abs(wheelAcc) > 60) {
			const d = Math.sign(wheelAcc);
			wheelAcc = 0;
			wheelHold = t + 650;
			step(d);
		}
	};
	// Svelte's onwheel would be passive at window level, and this one has to cancel scrolling.
	$effect(() => {
		addEventListener('wheel', onWheel, { passive: false });
		return () => removeEventListener('wheel', onWheel);
	});
	/** @param {KeyboardEvent} e */
	const onKey = (e) => {
		if (e.altKey || e.ctrlKey || e.metaKey || logOpen) return;
		if (e.key === 'ArrowDown' || e.key === 'PageDown') {
			e.preventDefault();
			step(1);
		} else if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Escape') {
			e.preventDefault();
			step(-1);
		} else if (e.key >= '1' && e.key <= '4') goto(hrefAt(Number(e.key) - 1));
	};
	/** @type {number | null} */
	let dragY = null;
	/** @param {PointerEvent & { currentTarget: HTMLElement }} e */
	const dragStart = (e) => {
		if (!e.isPrimary) return;
		dragY = e.clientY;
		e.currentTarget.setPointerCapture(e.pointerId);
	};
	/** @param {PointerEvent} e */
	const dragMove = (e) => {
		if (dragY === null || !e.isPrimary || moving) return;
		const d = dragY - e.clientY;
		if (Math.abs(d) > 60) {
			dragY = e.clientY;
			step(Math.sign(d));
		}
	};
	const dragEnd = () => {
		dragY = null;
	};

	// ---------- sightings (kept for this visit only) ----------
	/** @type {{ genus: string, species: string, where: string, when: string, notes: string }[]} */
	const sightings = $state([]);
	let cancelStyle = $state('back');
	let error = $state('');
	let status = $state('');
	/** @type {LogDialog} */
	let logDialog;
	const pickedName = $derived(
		page.data.genus && page.data.species ? page.data.genus.name + ' ' + page.data.species.name : ''
	);

	setSkywalk({
		log: (opener) => {
			if (tour) setTour(false);
			logDialog.show(opener);
		},
		sightings: (genus, species) =>
			sightings.filter((x) => x.genus === genus && x.species === species).length,
		error: () => error
	});

	/** @param {{ where: string, when: string, notes: string }} entry */
	const saved = (entry) => {
		sightings.push({ genus: slugOf(page.data.genus), species: page.data.species.name, ...entry });
		status = 'Sighting saved for ' + pickedName + '.';
	};
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		rel="stylesheet"
		href="https://fonts.googleapis.com/css2?family=B612+Mono:ital,wght@0,400;0,700;1,400;1,700&family=Signika:wght@400;600;700&display=swap"
	/>
</svelte:head>

<svelte:window onkeydown={onKey} />

<!-- Every level's code is tiny, so it loads as soon as a link to it shows: a zoom by tap, key or
     tour then starts as promptly as one by a hovered click. -->
<div class="skywalk" data-sveltekit-preload-code="eager">
	<CloudSky
		{depth}
		{view}
		onerror={(m) => (error = m)}
		onpointerdown={dragStart}
		onpointermove={dragMove}
		onpointerup={dragEnd}
		onpointercancel={dragEnd}
	/>

	<main class="stage" bind:this={stage} onclickcapture={pick}>
		{#key page.url.pathname}
			<section
				class="panel frost"
				class:narrow={depth === 2}
				class:read={depth === 3}
				aria-labelledby="sw-title-{depth}"
				in:zoomIn={move}
				out:zoomOut={move}
				onintroend={landed}
			>
				{@render children()}
			</section>
		{/key}
	</main>

	<div class="rails">
		<nav class="rail frost" aria-label="Depth">
			{#each LEVELS as name, i (name)}
				<a class="lv" href={hrefAt(i)} aria-current={depth === i ? 'page' : undefined}>
					<span>{name}</span>
				</a>
			{/each}
			<span class="sep" aria-hidden="true"></span>
			<button
				type="button"
				class="tour"
				aria-pressed={tour}
				aria-label={tour ? 'Pause tour' : 'Play tour'}
				title={tour ? 'Pause tour' : 'Play tour'}
				onclick={() => setTour(!tour)}
			>
				<span class="ic">
					<svg
						width="16"
						height="16"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						{#if tour}<path d="M8 5v14M16 5v14"></path>{:else}<path d="M7 5l12 7-12 7z"></path>{/if}
					</svg>
				</span>
			</button>
		</nav>
	</div>

	<LogDialog
		bind:this={logDialog}
		bind:open={logOpen}
		title={pickedName}
		{cancelStyle}
		onsave={saved}
	/>

	<!-- Lab-only switch for comparing cancel animations. -->
	<div class="lab-switch frost" role="group" aria-label="Cancel animation">
		<span class="lab-label">Cancel</span>
		{#each [['back', 'Back to opener'], ['cancel', 'Into Cancel']] as [key, label] (key)}
			<button type="button" aria-pressed={cancelStyle === key} onclick={() => (cancelStyle = key)}>
				{label}
			</button>
		{/each}
	</div>

	<p class="sr-only" aria-live="polite">{status}</p>
</div>

<style>
	.skywalk {
		--sky-top: #1e4877;
		--sky-hor: #4584b4;
		--ink: #15202b;
		--ink-soft: #2f3b47;
		--ink-mute: #4b5866;
		--on-ink: #ffffff;
		--rule: rgba(21, 32, 43, 0.14);
		--ink-wash: rgba(21, 32, 43, 0.07);
		--key: rgba(238, 244, 251, 0.96);
		--hud-nest-lit: #7cff9a;
		--hud-key-solid: rgba(4, 16, 10, 0.97);
		--hud-key: rgba(14, 44, 26, 0.96);
		--focus: #1d5fa8;
		--shadow: rgba(8, 28, 58, 0.45);
		--frost-hi: rgba(255, 255, 255, 0.21);
		--frost-lo: rgba(232, 241, 251, 0.1);
		--frost-edge: rgba(255, 255, 255, 0.24);
		--frost-glint: rgba(255, 255, 255, 0.35);
		--hud: #3cff64;
		--hud-glow: rgba(60, 255, 100, 0.45);
		--hud-line: rgba(60, 255, 100, 0.35);
		--hud-fill: rgba(60, 255, 100, 0.14);
		--hud-panel: rgba(4, 16, 10, 0.39);
		--hud-scrim: rgba(2, 10, 6, 0.5);
		--hud-glow-soft: rgba(60, 255, 100, 0.18);
		--hud-faint: rgba(60, 255, 100, 0.45);
		--font-ui: 'B612 Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
		--font-display: 'Signika', 'Trebuchet MS', ui-sans-serif, system-ui, sans-serif;
		--tile: rgba(255, 255, 255, 0.17);
		--tile-hover: rgba(255, 255, 255, 0.29);
		--tile-edge: rgba(255, 255, 255, 0.5);

		/* The page itself: the sky behind the canvas, shown until (or unless) WebGL draws. */
		position: fixed;
		inset: 0;
		background: linear-gradient(180deg, var(--sky-top) 0%, var(--sky-hor) 50%, var(--sky-hor) 100%);
		color: var(--ink);
		color-scheme: light;
		font: 14px var(--font-ui);
	}
	/* Frosted glass: heavy blur and lift of the clouds behind, a pale tint, a lit top edge, fine grain. */
	.frost {
		isolation: isolate;
		overflow: hidden;
		background: linear-gradient(160deg, var(--frost-hi), var(--frost-lo));
		border: 0.5px solid var(--frost-edge);
		-webkit-backdrop-filter: blur(28px) saturate(130%) brightness(1.06);
		backdrop-filter: blur(28px) saturate(130%) brightness(1.06);
		box-shadow:
			inset 0 1px 0 var(--frost-glint),
			0 30px 60px -30px var(--shadow);
	}
	.frost::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		pointer-events: none;
		opacity: 0.22;
		mix-blend-mode: overlay;
		background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
	}
	/* Stage: the space above the rails where panels float; panels share one grid cell so the two of a
	   zoom overlap at centre. */
	.stage {
		position: fixed;
		top: calc(16px + env(safe-area-inset-top, 0px));
		left: calc(16px + env(safe-area-inset-left, 0px));
		right: calc(16px + env(safe-area-inset-right, 0px));
		bottom: calc(100px + env(safe-area-inset-bottom, 0px));
		display: grid;
		place-items: center;
		pointer-events: none;
	}
	.panel {
		grid-area: 1 / 1;
		position: relative;
		pointer-events: auto;
		width: min(900px, 100%);
		max-height: 100%;
		overflow: auto;
		box-sizing: border-box;
		padding: 28px 32px 30px;
		border-radius: 24px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		text-align: center;
		transform-origin: 50% 50%;
	}
	.panel.narrow {
		width: min(760px, 100%);
	}
	.panel.read {
		text-align: left;
		align-items: stretch;
	}
	/* The pages' body text. :where keeps it at element weight, so a page's own classes win. */
	:where(.panel) :global(p) {
		margin: 0;
		max-width: 44ch;
		font-size: 24px;
		line-height: 1.5;
		color: var(--ink-soft);
	}
	:where(.panel.read) :global(p) {
		max-width: 62ch;
		line-height: 1.55;
	}
	.rails {
		position: fixed;
		left: 50%;
		bottom: calc(24px + env(safe-area-inset-bottom, 0px));
		transform: translateX(-50%);
		max-width: calc(100% - 32px - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px));
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
	}
	.rail {
		position: relative;
		max-width: 100%;
		box-sizing: border-box;
		display: flex;
		gap: 4px;
		padding: 4px;
		border-radius: 14px;
		box-shadow: 0 12px 32px -16px var(--shadow);
	}
	.rail a,
	.rail button {
		height: 44px;
		border: 0;
		border-radius: 10px;
		background: transparent;
		color: var(--ink);
		font: 400 13px/1 var(--font-ui);
		text-transform: uppercase;
		text-decoration: none;
		letter-spacing: 0.06em;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		transition: transform 120ms cubic-bezier(0.3, 0.7, 0.4, 1);
	}
	.rail .lv {
		min-width: 64px;
		padding: 0 10px;
	}
	.rail a:active,
	.rail button:active {
		transform: scale(0.94);
	}
	.rail a[aria-current='page'],
	.rail button[aria-pressed='true'] {
		background: var(--ink);
		color: var(--on-ink);
	}
	.rail a:focus-visible,
	.rail button:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}
	.rail .sep {
		flex: none;
		width: 1px;
		margin: 8px 2px;
		background: var(--rule);
	}
	.rail .tour {
		flex: none;
		width: 44px;
	}
	.rail .ic {
		display: flex;
	}
	/* Lab-only switch for comparing cancel animations. */
	.lab-switch {
		position: fixed;
		top: calc(16px + env(safe-area-inset-top, 0px));
		right: calc(16px + env(safe-area-inset-right, 0px));
		display: flex;
		align-items: center;
		gap: 2px;
		padding: 4px;
		border-radius: 14px;
	}
	.lab-label {
		padding: 0 8px;
		font-size: 11px;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-mute);
	}
	.lab-switch button {
		height: 36px;
		padding: 0 10px;
		border: 0;
		border-radius: 10px;
		background: transparent;
		color: var(--ink);
		font: 400 12px/1 var(--font-ui);
		letter-spacing: 0.04em;
		text-transform: uppercase;
		white-space: nowrap;
		cursor: pointer;
	}
	.lab-switch button[aria-pressed='true'] {
		background: var(--ink);
		color: var(--on-ink);
	}
	.lab-switch button:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
		border: 0;
	}
	@media (max-width: 560px) {
		.panel {
			padding: 22px 18px 24px;
		}
		:where(.panel) :global(p) {
			font-size: 18px;
		}
		/* On phones the panel would reach under the switch, so the panel area starts below it. */
		.stage {
			top: calc(70px + env(safe-area-inset-top, 0px));
		}
	}
	@media (max-width: 420px) {
		.rail .lv {
			min-width: 0;
			padding: 0 8px;
			font-size: 13px;
		}
	}
	/* Squircle corners where the browser supports corner-shape; a squircle needs a larger radius to read the same size. */
	@supports (corner-shape: squircle) {
		.panel {
			border-radius: 48px;
			corner-shape: squircle;
		}
		.lab-switch {
			border-radius: 22px;
			corner-shape: squircle;
		}
		.lab-switch button {
			border-radius: 16px;
			corner-shape: squircle;
		}
		.rail {
			border-radius: 26px;
			corner-shape: squircle;
		}
		.rail a,
		.rail button {
			border-radius: 22px;
			corner-shape: squircle;
		}
	}
</style>
