/*
 * ZOOM NAVIGATION
 * ===============
 *
 * Levels as routes. A layout holds the stage, each level is a page under it, and every navigation
 * between levels is a zoom (zoom.js): deeper, into the link that was clicked; up, back toward the
 * spot the level was first opened from, so a round trip retraces itself. Back and forward, deep
 * links and keys are ordinary navigations, and zoom like any other. A level may hold several pages
 * side by side (sideOf): between them there is no zoom, the camera swerves across from one to the
 * next (passCamera in zoom.js), at the zoom's pace. When the
 * browser has animated a move itself (a swipe back or forward, which slides the pages for you), the
 * page just appears, rather than moving twice.
 *
 *   const zoom = new ZoomNavigation({ levelOf: (routeId) => LEVELS[routeId] ?? -1 });
 *
 *   <main {@attach zoom.stage}>
 *     {#key page.url.pathname}
 *       <section in:zoomIn={zoom.move} out:zoomOut={zoom.move} onintroend={zoom.landed}>
 *         {@render children()}
 *       </section>
 *     {/key}
 *   </main>
 *
 * Make it while the layout initialises: it registers SvelteKit's navigation callbacks. A move takes
 * the same time however many levels it crosses, half of it under prefers-reduced-motion, where the
 * pages only cross-fade. The pages zoom in CSS alone; a scene that moves with them (a sky, a camera)
 * learns of each move from onmove and runs it in its own frame loop, on the frame's timestamp, which
 * is the clock the pages' animations run on too. They start on the same frame, so they stay as one.
 */
import { afterNavigate, onNavigate } from '$app/navigation';
import { page } from '$app/state';
import { on } from 'svelte/events';
import { MediaQuery } from 'svelte/reactivity';

import { originOf } from './zoom.js';

/**
 * @typedef {import('./zoom.js').Point} Point
 * @typedef {import('./zoom.js').Move} Move
 */

/** @param {Element} el */
const centreOf = (el) => {
	const r = el.getBoundingClientRect();
	return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

export class ZoomNavigation {
	/** The move under way, for zoomIn and zoomOut; null when a page just appears. */
	move = $state.raw(/** @type {Move | null} */ (null));

	#levelOf;
	#sideOf;
	#onland;
	#reduce = new MediaQuery('prefers-reduced-motion: reduce');
	/** @type {HTMLElement | undefined} */
	#stage;
	/** @type {Point | null} */
	#picked = null;
	/** @type {(Point | null | undefined)[]} */
	#opened = [];
	#moving = false;
	/** Whether the browser animated the history move under way itself. */
	#swiped = false;

	/**
	 * @param {object} options
	 * @param {(routeId: string | null) => number} options.levelOf a route's level, -1 outside the zoom
	 * @param {(routeId: string | null) => number} [options.sideOf] where a route sits among the
	 *   pages of its level, left to right (all at 0 without it)
	 * @param {number} [options.fov] degrees a pass's camera sees from the top of the window to the
	 *   bottom (30); a scene drawn behind the pages should see as much
	 * @param {number} [options.duration] ms a move takes (600)
	 * @param {number} [options.passDuration] ms a pass between pages at one level takes (duration)
	 * @param {(move: Move, nav: import('@sveltejs/kit').OnNavigate) => void} [options.onmove] a move
	 *   begins, before the pages swap
	 * @param {(level: number) => void} [options.onland] a page has landed, after its move or at once
	 */
	constructor({
		levelOf,
		sideOf = () => 0,
		fov = 30,
		duration = 600,
		passDuration = duration,
		onmove,
		onland
	}) {
		this.#levelOf = levelOf;
		this.#sideOf = sideOf;
		this.#onland = onland;

		// Heard before SvelteKit's own listener, which starts the navigation.
		$effect(() =>
			on(
				window,
				'popstate',
				(e) => {
					this.#swiped =
						/** @type {{ hasUAVisualTransition?: boolean }} */ (e).hasUAVisualTransition === true;
				},
				{ capture: true }
			)
		);

		onNavigate((nav) => {
			const swiped = this.#swiped && nav.type === 'popstate';
			this.#swiped = false;
			const fromId = nav.from?.route.id ?? null;
			const toId = nav.to?.route.id ?? null;
			const from = levelOf(fromId);
			const to = levelOf(toId);
			const picked = this.#picked;
			this.#picked = null;
			const side = from === to ? Math.sign(sideOf(toId) - sideOf(fromId)) : 0;
			if (swiped || from < 0 || to < 0 || (from === to && !side) || !this.#stage) {
				this.move = null;
				return;
			}
			const centre = centreOf(this.#stage);
			const reduce = this.#reduce.current;
			const ms = (from === to ? passDuration : duration) / (reduce ? 2 : 1);
			/** @type {Move} */
			const move =
				from === to
					? {
							dir: 0,
							side: side > 0 ? 1 : -1,
							span: innerWidth,
							width: this.#stage.firstElementChild?.getBoundingClientRect().width || innerWidth,
							focal: innerHeight / 2 / Math.tan((fov * Math.PI) / 360),
							from,
							to,
							steps: 0,
							origin: centre,
							centre,
							duration: ms,
							reduce
						}
					: {
							dir: to > from ? 1 : -1,
							from,
							to,
							steps: Math.abs(to - from),
							origin: originOf(from, to, picked, centre, this.#opened),
							centre,
							duration: ms,
							reduce
						};
			onmove?.(move, nav);
			this.#moving = true;
			this.move = move;
		});

		afterNavigate(() => {
			if (!this.move) this.landed();
		});
	}

	/** The level on screen. */
	get level() {
		return Math.max(0, this.#levelOf(page.route.id));
	}

	/** Where the page on screen sits among the pages of its level. */
	get side() {
		return this.#sideOf(page.route.id);
	}

	/** Whether a move is under way, so gestures can wait for it. */
	get moving() {
		return this.#moving;
	}

	/**
	 * Attachment for the stage: the pages zoom around its centre, and a click on a link inside it
	 * picks the spot the next level zooms out of.
	 * @param {HTMLElement} node
	 */
	stage = (node) => {
		this.#stage = node;
		/** @param {MouseEvent} e */
		const pick = (e) => {
			const link = /** @type {Element} */ (e.target).closest?.('a[href]');
			if (link) this.#picked = centreOf(link);
		};
		node.addEventListener('click', pick, { capture: true });
		return () => {
			node.removeEventListener('click', pick, { capture: true });
			if (this.#stage === node) this.#stage = undefined;
		};
	};

	/** For the incoming page's onintroend: the move is over. */
	landed = () => {
		this.#moving = false;
		this.#onland?.(this.level);
	};
}
