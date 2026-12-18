<!--
	Skywalk: a proof of concept for a zoom-like UI, and an experiment in how a HUD-inspired dialog
	opens and closes. Designed in Claude Design.

	Each depth is a route: the atlas, a genus, a species, its field note. This layout stays on
	screen across them: one full-bleed WebGL sky, the stage where the page's frosted panel floats,
	depth rails at the bottom. A navigation is a zoom: the panel left behind grows past the camera
	around the spot that was picked while the next emerges from it, and the camera dives and steers
	on the incoming panel's own clock. Single look by choice: the scene is mrdoob's sky, so the glass
	UI stays light in both themes.

	Sound (cuelume): air for the zoom, a whoosh rising deeper and falling back up, stronger for a
	jump of levels and softer on the tour; the HUD dialog in cuelume's dry mech material. The rail's
	speaker mutes it, the same setting as the site's navbar.
-->
<script>
	import { afterNavigate, goto, onNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Cuelume from '#lib/cuelume/Cuelume.svelte';
	import { navigationCue } from '#lib/cuelume/navigation.js';
	import { sound } from '#lib/cuelume/sound.svelte.js';
	import { dragSteps, wheelSteps } from '#lib/steps/steps.js';
	import { ZoomNavigation } from '#lib/zoom/navigation.svelte.js';
	import { zoomIn, zoomOut } from '#lib/zoom/zoom.js';

	import { findGenus, generaOf, pathOf, slugOf } from './atlas.js';
	import { TUNING } from './blob.js';
	import { FOV, LEVELS } from './clouds.js';
	import { setSkywalk } from './context.js';
	import { LAB_DEFAULTS } from './lab.js';
	import CloudSky from './CloudSky.svelte';
	import LogDialog from './LogDialog.svelte';
	import Spotlight from './Spotlight.svelte';

	let { children } = $props();

	// The tour crosses to the atlas, dives to the field note and comes back, holding each stop 2.6 s.
	const TOUR = [1, 2, 3, 4, 5, 4, 3, 2, 1, 0];
	const TOUR_HOLD = 2600;
	// How far the camera turns toward the picked spot, in world units per screen width.
	const CAM_STEER = 120;

	// ---------- where we are ----------
	// The stops on the way down, in order. The front page and the atlas share the top depth, side
	// by side: between them the camera turns; everywhere else it zooms.
	const STOPS = [
		{ id: '/(playground)/skywalk', depth: 0, label: 'Skywalk' },
		{ id: '/(playground)/skywalk/atlas', depth: 0, label: 'Atlas' },
		{ id: '/(playground)/skywalk/[etage]', depth: 1 },
		{ id: '/(playground)/skywalk/[etage]/[genus]', depth: 2 },
		{ id: '/(playground)/skywalk/[etage]/[genus]/[species]', depth: 3 },
		{ id: '/(playground)/skywalk/[etage]/[genus]/[species]/note', depth: 4 }
	];
	const LAST = STOPS.length - 1;
	/** @param {string | null} id */
	const stopOf = (id) => STOPS.findIndex((s) => s.id === id);
	/** @param {string | null} id */
	const depthOf = (id) => STOPS[stopOf(id)]?.depth ?? -1;

	// The trail the rails, keys and wheel dive along: the current étage, genus and species, or the
	// last ones visited (low clouds, cumulus, humilis to begin with); a genus outside the étage in
	// view gives way to the étage's first.
	let last = $state({ etage: 'low', genus: 'cumulus', species: 'humilis' });
	const trailEtage = $derived(page.params.etage ?? last.etage);
	const trailGenus = $derived(
		page.params.genus ??
			(findGenus(last.genus)?.etage === trailEtage
				? last.genus
				: slugOf(generaOf(trailEtage)[0] ?? findGenus(last.genus)))
	);
	const trailSpecies = $derived(
		page.params.species ??
			(trailGenus === last.genus
				? last.species
				: (findGenus(trailGenus)?.species[0].name ?? last.species))
	);
	/** @param {number} i stop */
	const hrefAt = (i) => {
		const at = Math.max(0, Math.min(LAST, i));
		const genus = findGenus(trailGenus);
		if (!genus || at < 2) return at ? resolve('skywalk/atlas') : resolve('skywalk');
		return [
			resolve(`skywalk/${genus.etage}`),
			resolve(pathOf(genus)),
			resolve(pathOf(genus, trailSpecies)),
			resolve(pathOf(genus, trailSpecies, true))
		][at - 2];
	};

	// ---------- the zoom ----------
	/** Where the camera steers at the depth the sky is heading for: toward where each level was picked. */
	const view = { cam: [0, 0] };
	const camOff = LEVELS.map(() => [0, 0]);
	const zoom = new ZoomNavigation({
		levelOf: depthOf,
		fov: FOV,
		sideOf: stopOf,
		// The camera turns toward the picked spot; the sky eases it there with the depth.
		onmove: (move) => {
			travel = move;
			if (move.dir > 0) {
				const W = innerWidth || 1;
				const H = innerHeight || 1;
				const dx = ((move.origin.x - move.centre.x) / W) * CAM_STEER;
				const dy = ((move.origin.y - move.centre.y) / H) * CAM_STEER * 0.4;
				for (let k = move.from + 1; k <= move.to; k++) {
					const first = k === move.from + 1;
					camOff[k] = [camOff[k - 1][0] + (first ? dx : 0), camOff[k - 1][1] - (first ? dy : 0)];
				}
			}
			view.cam = camOff[move.to].slice();
		},
		// Landed: go on touring, or bring focus to the level's title.
		onland: (level) => {
			travel = null;
			if (tour) scheduleTour();
			else document.getElementById(`sw-title-${level}`)?.focus({ preventScroll: true });
		}
	});
	const depth = $derived(zoom.level);
	const stop = $derived(Math.max(0, zoom.side));

	// ---------- the lab ----------
	// The experiment's choices (lab.js) and the Spring spotlight's tuning (blob.js), switched live
	// in DialKit's panels, for visitors too. LabDials brings the panels in after the page has
	// loaded; until then, the defaults.
	/**
	 * DialKit's live values, once LabDials has loaded.
	 * @type {{ lab: object, spring: object } | undefined}
	 */
	let dials = $state.raw();
	/** @param {object} values */
	const plain = (values) => JSON.parse(JSON.stringify(values));
	// Plain copies, not DialKit's live proxies: the blob reads its tuning every millisecond it steps.
	/** @type {import('./lab.js').Lab} */
	const lab = $derived(dials ? plain(dials.lab) : LAB_DEFAULTS);
	/** @type {import('./blob.js').Tuning} */
	const tune = $derived(dials ? plain(dials.spring) : TUNING);
	const cancelStyle = $derived(lab.cancel);
	const spotlight = $derived(lab.spotlight);
	const hudLook = $derived(lab.hud);
	const dialogLook = $derived(lab.dialog);

	// ---------- the spotlights ----------
	// Each rail's "you are here" is a thing of its own (Spotlight.svelte), moving with the zoom.
	/** The move the spotlight travels on; null once landed, so a resize never animates it. */
	let travel = $state.raw(/** @type {import('#lib/zoom/zoom.js').Move | null} */ (null));
	// Whether each rail's spotlight has measured its stops: until then the rail lights its own.
	let inkLit = $state(false);
	let hudLit = $state(false);
	const names = STOPS.map((s) => LEVELS[s.depth]);

	onNavigate(() => {
		if (!tourDriven && tour) setTour(false);
		tourDriven = false;
	});

	afterNavigate(() => {
		last = {
			etage: findGenus(trailGenus)?.etage ?? trailEtage,
			genus: trailGenus,
			species: trailSpecies
		};
	});

	/** @param {number} d stops, +1 on (across to the atlas, then deeper) or -1 back */
	const step = (d) => {
		const target = Math.max(0, Math.min(LAST, stop + d));
		if (target !== stop) goto(hrefAt(target));
	};

	/**
	 * The zoom's whoosh: rising on (deeper, or across to the atlas), falling back, stronger for a
	 * jump of levels, softer when the tour moves. Anything that is not a zoom or a pan keeps
	 * cuelume's own cue.
	 * @param {import('@sveltejs/kit').BeforeNavigate} nav
	 * @returns {import('cuelume').PlayOptions | null}
	 */
	const zoomCue = (nav) => {
		const cue = navigationCue(nav);
		if (!cue) return null;
		const from = stopOf(nav.from?.route.id ?? null);
		const to = stopOf(nav.to?.route.id ?? null);
		if (from < 0 || to < 0 || from === to) return cue;
		const levels = Math.abs(STOPS[to].depth - STOPS[from].depth);
		const emphasis = tourDriven ? 'subtle' : levels > 1 ? 'strong' : 'normal';
		return { direction: to > from ? 'forward' : 'back', emphasis };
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
			// A step to the stop already in view is skipped, as before.
			let target = TOUR[tourStep % TOUR.length];
			for (let i = 0; target === stop && i < TOUR.length; i++) {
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
	// Scrolling and dragging go a level per gesture step, once the zoom under way has landed.
	const wheel = wheelSteps({ onstep: step, off: () => logOpen, busy: () => zoom.moving });
	const drag = dragSteps({ onstep: step, busy: () => zoom.moving });
	/** @param {KeyboardEvent} e */
	const onKey = (e) => {
		if (e.altKey || e.ctrlKey || e.metaKey || logOpen) return;
		if (e.key === 'ArrowDown' || e.key === 'PageDown') {
			e.preventDefault();
			step(1);
		} else if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Escape') {
			e.preventDefault();
			step(-1);
		} else if (e.key >= '1' && e.key <= String(STOPS.length)) goto(hrefAt(Number(e.key) - 1));
	};
	// ---------- sightings (kept for this visit only) ----------
	/** @type {{ genus: string, species: string, where: string, when: string, notes: string }[]} */
	const sightings = $state([]);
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
<div class="skywalk" data-sveltekit-preload-code="eager" data-dialog={dialogLook} {@attach wheel}>
	<CloudSky
		renderer={lab.sky}
		{depth}
		side={stop}
		move={zoom.move}
		{view}
		onerror={(m) => (error = m)}
		{@attach drag}
	/>

	<main class="stage" {@attach zoom.stage}>
		{#key page.url.pathname}
			<section
				class="panel frost ui-squircle"
				class:narrow={depth === 3}
				class:read={depth === 4}
				aria-labelledby="sw-title-{depth}"
				in:zoomIn={zoom.move}
				out:zoomOut={zoom.move}
				onintroend={zoom.landed}
			>
				{@render children()}
			</section>
		{/key}
	</main>

	<div class="rails">
		<!-- Lab-only: the same stops on HUD glass, to compare with the frosted rail under it. -->
		<nav class="rail hud-rail ui-squircle" class:lit={hudLit} aria-label="Depth, HUD">
			<Spotlight
				at={stop}
				{names}
				{travel}
				mode={spotlight}
				look={hudLook}
				{tune}
				bind:placed={hudLit}
			/>
			{#each STOPS as s, i (s.id)}
				<a class="lv ui-squircle" href={hrefAt(i)} aria-current={stop === i ? 'page' : undefined}>
					<span>{LEVELS[s.depth]}</span>{#if s.label}<span class="sr-only">: {s.label}</span>{/if}
				</a>
			{/each}
		</nav>
		<nav class="rail frost ui-squircle" class:lit={inkLit} aria-label="Depth">
			<Spotlight at={stop} {names} {travel} mode={spotlight} {tune} bind:placed={inkLit} />
			{#each STOPS as s, i (s.id)}
				<a class="lv ui-squircle" href={hrefAt(i)} aria-current={stop === i ? 'page' : undefined}>
					<span>{LEVELS[s.depth]}</span>{#if s.label}<span class="sr-only">: {s.label}</span>{/if}
				</a>
			{/each}
			<span class="sep" aria-hidden="true"></span>
			<button
				type="button"
				class="tour ui-squircle"
				aria-pressed={tour}
				aria-label={tour ? 'Pause tour' : 'Play tour'}
				title={tour ? 'Pause tour' : 'Play tour'}
				data-cuelume-toggle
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
			<!-- The site's one sound setting. Its state is the speaker's waves or slash, not the
			     inversion a pressed rail button takes, which here means "you are here"; switched
			     by <html data-sound="off">, set before the first paint, so it never flashes. -->
			<button
				type="button"
				class="sound ui-squircle"
				aria-pressed={sound.enabled}
				aria-label="Sound"
				title="Sound"
				onclick={() => sound.toggle()}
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
						<path d="M11 5 6 9H3v6h3l5 4z"></path>
						<path class="sound-on" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"></path>
						<path class="sound-off" d="m16 9 6 6M22 9l-6 6"></path>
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

	<p class="sr-only" aria-live="polite">{status}</p>
</div>

<Cuelume navigate={zoomCue} />

<!-- The lab's panels, loaded once the page is up, so DialKit never holds up its first view. -->
{#await import('./LabDials.svelte') then { default: LabDials }}
	<LabDials bind:dials />
{/await}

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
		--frost-hi: rgba(255, 255, 255, 0.21);
		--frost-lo: rgba(232, 241, 251, 0.1);
		--frost-edge: rgba(255, 255, 255, 0.24);
		--frost-glint: rgba(255, 255, 255, 0.35);
		--hud: #3cff64;
		--hud-glow: rgba(60, 255, 100, 0.45);
		--hud-line: rgba(60, 255, 100, 0.35);
		--hud-fill: rgba(60, 255, 100, 0.14);
		--hud-panel: rgba(4, 16, 10, 0.39);
		/* The dialog's panel over its scrim, as one pane: HUD glass where no scrim dims the sky. */
		--hud-glass: rgba(3, 13, 8, 0.7);
		--hud-scrim: rgba(2, 10, 6, 0.5);
		--hud-glow-soft: rgba(60, 255, 100, 0.18);
		--hud-faint: rgba(60, 255, 100, 0.45);
		/* Neutral glass in the HUD, for fields at rest in the quiet dialog. */
		--hud-calm: rgba(228, 236, 232, 0.92);
		--hud-calm-faint: rgba(228, 236, 232, 0.5);
		--hud-calm-line: rgba(228, 236, 232, 0.22);
		--hud-calm-fill: rgba(228, 236, 232, 0.06);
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
		box-shadow: inset 0 1px 0 var(--frost-glint);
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
		bottom: calc(164px + env(safe-area-inset-bottom, 0px));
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
		--round: 24px;
		--squircle: 48px;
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
		/* Left-aligned, so the HUD rail's stops stand right over the frosted rail's. */
		align-items: flex-start;
		gap: 10px;
	}
	.rail {
		position: relative;
		max-width: 100%;
		box-sizing: border-box;
		display: flex;
		gap: 4px;
		padding: 4px;
		--round: 14px;
		--squircle: 26px;
	}
	.rail a,
	.rail button {
		height: 44px;
		border: 0;
		--round: 10px;
		--squircle: 22px;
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
	/* Until the spotlight is placed (before hydration, or without JavaScript) the stop lights itself. */
	.rail.frost:not(.lit) a[aria-current='page'],
	.rail button[aria-pressed='true'] {
		background: var(--ink);
		color: var(--on-ink);
	}
	/* HUD glass, as the dialog's: a dark green pane over a lighter blur, a thin green edge, the names
	   a little dimmer than the ones the spotlight lights. It does not clip, so the spotlight's glow
	   blooms past it. */
	.rail.hud-rail {
		border: 0.5px solid var(--hud-line);
		background: var(--hud-glass);
		color-scheme: dark;
		-webkit-backdrop-filter: blur(16px);
		backdrop-filter: blur(16px);
	}
	/* The names are labels, so they are lit as the dialog's labels are (--hud at 85%), not dimmed as
	   its placeholders are: 4.9:1 on this glass over the brightest sky, where 45% read at 2.5:1. */
	.rail.hud-rail a {
		color: color-mix(in srgb, var(--hud) 85%, transparent);
	}
	.rail.hud-rail:not(.lit) a[aria-current='page'] {
		color: var(--hud);
		text-shadow: 0 0 6px var(--hud-glow);
		box-shadow:
			inset 0 0 0 1px var(--hud),
			0 0 12px var(--hud-glow);
	}
	.rail a:focus-visible,
	.rail button:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}
	.rail.hud-rail a:focus-visible {
		outline-color: var(--hud);
	}
	.rail .sep {
		flex: none;
		width: 1px;
		margin: 8px 2px;
		background: var(--rule);
	}
	.rail .tour,
	.rail .sound {
		flex: none;
		width: 44px;
	}
	.rail button.sound[aria-pressed='true'] {
		background: transparent;
		color: var(--ink);
	}
	.sound-off,
	:global(html[data-sound='off']) .sound-on {
		display: none;
	}
	:global(html[data-sound='off']) .sound-off {
		display: inline;
	}
	.rail .ic {
		display: flex;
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
	}
	@media (max-width: 420px) {
		.rail .lv {
			min-width: 0;
			padding: 0 8px;
			font-size: 13px;
		}
	}
</style>
