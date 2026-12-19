<!--
	A rail's spotlight: "you are here" as a thing of its own, laid over the stops with their names
	inside it, so the names it passes turn as it goes, as if it slid under them. It moves when the
	zoom moves and starts with it; a page that just appears, a resize or reduced motion puts it in
	place at once.

	Lab modes:
	  still    it jumps, as the rail's highlight did;
	  glide    both ends on the zoom's quart, landing with the page;
	  stretch  the end ahead on the quart, the end behind on a rest-to-rest smootherstep, so it
	           reaches out and draws itself in, landing with the page;
	  spring   a soft body on springs (blob.js), by Disney's rules of animation: it winds up,
	           stretches, overshoots, lands squashed and wobbles to rest, a little after the page.

	Looks:
	  ink      the frosted rail's: an ink squircle, the names white inside it;
	  outline  the HUD rail's: a glowing green edge, the names lit inside it;
	  fill     the HUD rail's: a lit green squircle glowing, the names dark inside it.

	Its two ends are registered lengths: a CSS mode eases each on a curve of its own, the spring sets
	them every frame, and the names inside follow the left one exactly.

	Put it first in a rail whose stops are its a.lv links: it covers the rail's padding box and
	measures the stops itself. placed says when it has, so the rail can stop lighting the current
	stop on its own, which it does before hydration, or without JavaScript.

	tune is the spring's tuning (blob.js), live from DialKit's panel in dev; without it, the blob's
	own defaults.
-->
<script>
	import { untrack } from 'svelte';
	import { quartOut } from 'svelte/easing';

	import { Blob, TUNING } from './blob.js';

	/**
	 * @typedef {{ x: number, y: number, w: number, h: number }} Box a stop, in the rail's padding box
	 * @typedef {'still' | 'glide' | 'stretch' | 'spring'} Mode
	 * @typedef {'ink' | 'outline' | 'fill'} Look
	 */

	/**
	 * @type {{
	 *   at: number,
	 *   names: string[],
	 *   travel: import('#lib/zoom/zoom.js').Move | null,
	 *   mode: Mode,
	 *   look?: Look,
	 *   tune?: import('./blob.js').Tuning,
	 *   placed?: boolean
	 * }}
	 */
	let {
		at,
		names,
		travel,
		mode,
		look = 'ink',
		tune = TUNING,
		placed = $bindable(false)
	} = $props();

	/** @type {Box[]} */
	let spots = $state.raw([]);
	const spot = $derived(spots[at]);

	/**
	 * Attachment for the layer, which fills the rail's padding box: where each stop is.
	 * @param {HTMLElement} layer
	 */
	const measure = (layer) => {
		const links = [...(layer.parentElement?.querySelectorAll('a.lv') ?? [])];
		const ro = new ResizeObserver(() => {
			const o = layer.getBoundingClientRect();
			spots = links.map((a) => {
				const r = a.getBoundingClientRect();
				return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
			});
			placed = spots.length > 0;
		});
		for (const el of [layer, ...links]) ro.observe(el);
		return () => ro.disconnect();
	};

	// ---------- the CSS modes ----------
	/** @param {(t: number) => number} ease as a CSS linear() easing */
	const linearOf = (ease, n = 24) =>
		'linear(' + Array.from({ length: n + 1 }, (_, i) => +ease(i / n).toFixed(4)).join(', ') + ')';
	const QUART = linearOf(quartOut);
	const SMOOTHER = linearOf((x) => x * x * x * (x * (x * 6 - 15) + 10));
	// The press, as the rail's buttons take it.
	const PRESS = 'scale 120ms cubic-bezier(0.3, 0.7, 0.4, 1)';
	const transition = $derived.by(() => {
		if (mode === 'still' || mode === 'spring' || !travel || travel.reduce) return PRESS;
		const lead = `${travel.duration}ms ${QUART}`;
		const tail = mode === 'stretch' ? `${travel.duration}ms ${SMOOTHER}` : lead;
		const [left, right] = (travel.dir || travel.side || 0) > 0 ? [tail, lead] : [lead, tail];
		return `--sw-spot-left ${left}, --sw-spot-right ${right}, ${PRESS}`;
	});

	// ---------- the spring ----------
	const blob = new Blob();
	// Read every step, so a turn of a dial takes effect mid-move.
	$effect.pre(() => {
		blob.tune = tune;
	});
	/** The blob as drawn: its ends, and its height as a share of a stop's. */
	let drawn = $state.raw({ left: 0, right: 0, height: 1 });
	let frame = 0;
	let then = 0;
	const draw = () => (drawn = { left: blob.left, right: blob.right, height: blob.height });
	/** One frame loop on the frame's timestamp, the clock the zoom and the sky run on too. */
	const tick = (/** @type {number} */ now) => {
		const moving = blob.advance(then ? Math.min(now - then, 50) : 0);
		then = now;
		draw();
		frame = moving ? requestAnimationFrame(tick) : 0;
	};

	// A new stop sends the blob there on the move under way, or places it there.
	$effect(() => {
		const to = spot;
		if (!to || mode !== 'spring') return;
		untrack(() => {
			const end = spots[spots.length - 1];
			blob.walls = [spots[0].x - 2, end.x + end.w + 2];
			if (travel && !travel.reduce) {
				blob.go(to.x, to.x + to.w, travel.dir || travel.side || 0);
				if (!frame) {
					then = 0;
					frame = requestAnimationFrame(tick);
				}
			} else {
				cancelAnimationFrame(frame);
				frame = 0;
				blob.place(to.x, to.x + to.w);
				draw();
			}
		});
	});
	$effect(() => () => cancelAnimationFrame(frame));

	const box = $derived.by(() => {
		if (!spot) return null;
		if (mode !== 'spring') return { left: spot.x, right: spot.x + spot.w, inset: 0 };
		// The names take the inset back, to stay on the stop's line. In quarters of a pixel the two
		// cancel exactly; any finer and the engines' rounding makes the names jump a pixel.
		const inset = Math.round(spot.h * (1 - drawn.height) * 2) / 4;
		return { left: drawn.left, right: drawn.right, inset };
	});
</script>

<div class="spot-layer" aria-hidden="true" {@attach measure}>
	{#if box}
		<span
			class="spot ui-squircle"
			data-look={look}
			style:top="{spot.y + box.inset}px"
			style:height="{spot.h - 2 * box.inset}px"
			style:--sw-spot-left="{box.left}px"
			style:--sw-spot-right="{box.right}px"
			style:transition
		>
			<span class="spot-names" style:top="{-box.inset}px" style:height="{spot.h}px">
				{#each names as name, i (i)}
					<span style:left="{spots[i].x}px" style:width="{spots[i].w}px">{name}</span>
				{/each}
			</span>
		</span>
	{/if}
</div>

<style>
	@property --sw-spot-left {
		syntax: '<length>';
		inherits: true;
		initial-value: 0px;
	}
	@property --sw-spot-right {
		syntax: '<length>';
		inherits: true;
		initial-value: 0px;
	}
	.spot-layer {
		position: absolute;
		inset: 0;
		z-index: 1;
		pointer-events: none;
	}
	.spot {
		position: absolute;
		left: var(--sw-spot-left);
		width: calc(var(--sw-spot-right) - var(--sw-spot-left));
		overflow: hidden;
		--round: 10px;
		--squircle: 22px;
	}
	:global(.rail:has(a[aria-current='page']:active)) .spot {
		scale: 0.94;
	}
	.spot-names {
		position: absolute;
		left: calc(-1 * var(--sw-spot-left));
	}
	.spot-names span {
		position: absolute;
		top: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font: 400 13px/1 var(--font-ui);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		white-space: nowrap;
	}

	/* Looks by attribute, not class: Tailwind would read a class named outline as its utility. */
	[data-look='ink'] {
		background: var(--ink);
	}
	[data-look='ink'] .spot-names span {
		color: var(--on-ink);
	}
	/* A line of light, glowing both ways: the dialog's halo (a tight bright one, a wider one, a soft
	   bloom) mirrored inside, so the light falls off alike on either side of the edge. The edge is an
	   inset shadow rather than a border, so the names inside keep their place. */
	[data-look='outline'] {
		box-shadow:
			inset 0 0 0 1px var(--hud),
			inset 0 0 3px var(--hud),
			inset 0 0 12px var(--hud-glow),
			inset 0 0 28px var(--hud-glow-soft),
			0 0 3px var(--hud),
			0 0 12px var(--hud-glow),
			0 0 28px var(--hud-glow-soft);
	}
	/* The names it lights burn as neon does, a pale core in a saturated halo, a clear step above the
	   rail's names, which are --hud at 85%. */
	[data-look='outline'] .spot-names span {
		color: var(--hud-nest-lit);
		text-shadow:
			0 0 2px var(--hud),
			0 0 8px var(--hud-glow);
	}
	/* Lit as a HUD button's nest is when pressed, glowing as the button does. */
	[data-look='fill'] {
		background: var(--hud-nest-lit);
		box-shadow:
			0 0 4px var(--hud),
			0 0 16px var(--hud-glow),
			0 0 36px var(--hud-glow-soft);
	}
	[data-look='fill'] .spot-names span {
		color: var(--hud-key-solid);
	}
</style>
