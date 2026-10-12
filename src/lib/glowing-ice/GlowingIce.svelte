<script>
	/*
	 * Glowing Ice: page transitions for SvelteKit, chosen by rules.
	 *
	 * Put it around a layout's children. When a navigation changes the page under that
	 * layout, the old page and the new one share the stage for the length of a transition,
	 * and the first rule matching the navigation (rules.js) says which transition plays.
	 *
	 * Nesting: a Glowing Ice inside a deeper layout passes its layout's route id as `scope`.
	 * The instances above it then leave navigations inside that layout to it, so one
	 * navigation is animated once, by the deepest instance whose layout stays on screen.
	 *
	 * Scrolling: with `scroll`, each page scrolls on its own stage, so neither jumps while they
	 * pass, and back and forward return a page to where it was scrolled.
	 *
	 * Under `prefers-reduced-motion: reduce` pages swap at once; the rules' hooks still run.
	 */
	import { getContext, setContext } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { matchRule, passageOf, within } from './rules.js';

	/**
	 * @typedef {import('./rules.js').Rule} Rule
	 * @typedef {import('./rules.js').Passage} Passage
	 * @typedef {import('./rules.js').TransitionSpec} TransitionSpec
	 */

	/**
	 * @type {{
	 *   children: import('svelte').Snippet,
	 *   rules?: Rule[],
	 *   scope?: string,
	 *   scroll?: boolean,
	 *   debug?: boolean
	 * }}
	 */
	let { children, rules = [], scope, scroll = false, debug = false } = $props();

	/**
	 * A page on the stage: the rule it arrived by, and, once a newer page replaces it, the
	 * rule it leaves by (the newer page's). Also its stage, and, when it arrives by back or
	 * forward, how far down to scroll that.
	 * @typedef {{ id: number, path: string, rule?: Rule, leaving?: Rule, node?: HTMLElement, restore?: number }} Entry
	 */

	const SCOPES = Symbol.for('glowing-ice.scopes');
	const reducedMotion = new MediaQuery('prefers-reduced-motion: reduce');

	// Tell the Glowing Ice above which layout this one animates inside, and collect the same
	// from the ones below.
	/** @type {string[] | undefined} */
	const above = getContext(SCOPES);
	/** @type {string[]} */
	const below = [];
	setContext(SCOPES, below);

	$effect(() => {
		if (!above || !scope) return;
		const claim = scope;
		above.push(claim);
		return () => {
			above.splice(above.indexOf(claim), 1);
		};
	});

	/** @type {Entry} */
	let entry = { id: 0, path: page.url.pathname };

	/** What the coming page change will be, decided before it lands. */
	/** @type {{ path: string, swap: boolean, rule?: Rule, restore?: number } | null} */
	let pending = null;

	/** With `scroll`: how far down each page was when it was left, by URL. */
	/** @type {Map<string, number>} */
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- a record, never read reactively
	const scrolled = new Map();
	const placeOf = (/** @type {URL} */ url) => url.pathname + url.search;

	onNavigate((navigation) => {
		const { from, to } = navigation;
		if (!to || to.url.pathname === from?.url.pathname) return;

		if (scroll && from && entry.node) scrolled.set(placeOf(from.url), entry.node.scrollTop);
		const restore = navigation.type === 'popstate' ? scrolled.get(placeOf(to.url)) : undefined;

		// A deeper Glowing Ice whose layout holds both ends animates this one itself.
		const deeper = below.some(
			(claim) => within(from?.route.id, claim) && within(to.route.id, claim)
		);
		const passage = passageOf(navigation);
		const rule = deeper ? undefined : matchRule(rules, passage);
		pending = { path: to.url.pathname, swap: !deeper, rule, restore };

		if (debug) {
			const route = `${from?.route.id ?? '(none)'} → ${to.route.id}`;
			console.log(
				`[glowing-ice ${scope ?? '/'}]`,
				passage.type,
				passage.direction,
				route,
				deeper ? 'left to a deeper instance' : (rule ?? 'no rule')
			);
		}
	});

	// The page change itself: a new entry swaps the stage, unless a deeper instance has it.
	const current = $derived.by(() => {
		const path = page.url.pathname;
		if (path === entry.path) return entry;

		const next = pending?.path === path ? pending : null;
		pending = null;
		if (next && !next.swap) {
			entry.path = path;
			return entry;
		}

		entry.leaving = next?.rule;
		entry = { id: entry.id + 1, path, rule: next?.rule, restore: next?.restore };
		return entry;
	});

	/**
	 * Keeps each page's stage, and on back or forward scrolls it to where the page was left.
	 * @param {Entry} stage
	 * @returns {import('svelte/attachments').Attachment<HTMLElement>}
	 */
	function stand(stage) {
		return (node) => {
			stage.node = node;
			if (scroll && stage.restore) node.scrollTop = stage.restore;
		};
	}

	/**
	 * Plays a rule's transition, or nothing (at once) without one or under reduced motion.
	 * @param {Element} node
	 * @param {TransitionSpec | undefined} spec
	 * @param {{ direction: 'in' | 'out' | 'both' }} options
	 */
	function play(node, spec, options) {
		if (!spec?.function || reducedMotion.current) return { duration: 0 };
		return spec.function(node, spec.params ?? {}, options);
	}

	// The arriving page stands above the leaving one, unless a rule's hooks restack them.
	/** @param {HTMLElement} node @param {Entry} arriving @param {{ direction: 'in' | 'out' | 'both' }} options */
	function arrive(node, arriving, options) {
		node.style.zIndex = '1';
		return play(node, arriving.rule?.intro ?? arriving.rule?.transition, options);
	}

	/** @param {HTMLElement} node @param {Entry} leaving @param {{ direction: 'in' | 'out' | 'both' }} options */
	function leave(node, leaving, options) {
		node.style.zIndex = '0';
		return play(node, leaving.leaving?.outro ?? leaving.leaving?.transition, options);
	}
</script>

<div class="glowing-ice">
	<!-- One item at a time, keyed by entry: each page keeps its own entry while it leaves. -->
	{#each [current] as stage (stage.id)}
		<div
			class={['glowing-ice-stage', scroll && 'glowing-ice-stage--scroll']}
			{@attach stand(stage)}
			in:arrive={stage}
			out:leave={stage}
			onintrostart={(event) => stage.rule?.onintrostart?.(event)}
			onintroend={(event) => stage.rule?.onintroend?.(event)}
			onoutrostart={(event) => stage.leaving?.onoutrostart?.(event)}
			onoutroend={(event) => stage.leaving?.onoutroend?.(event)}
		>
			{@render children()}
		</div>
	{/each}
</div>

<style>
	.glowing-ice {
		position: relative;
		display: flex;
		flex: 1;
		flex-direction: column;
		justify-content: stretch;
		min-width: 100%;
		min-height: 100%;
		height: 100%;
	}

	/* Pages share the stage while they pass, so each fills it. */
	.glowing-ice-stage {
		position: absolute;
		inset: 0;
		display: flex;
		flex: 1;
		flex-direction: column;
		justify-content: stretch;
		min-width: 100%;
		min-height: 100%;
	}

	/* With `scroll`, each page scrolls on its own stage: the leaving page keeps its place
	   while it goes, and the arriving page starts at its top. */
	.glowing-ice-stage--scroll {
		overflow: auto;
	}
</style>
