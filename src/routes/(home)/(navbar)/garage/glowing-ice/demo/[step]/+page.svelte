<script>
	/*
	 * The demo: five stages of sea ice on one dynamic route. The docs' rules slide a later
	 * step in from the right and an earlier one from the left (a `when` comparing the steps),
	 * by link or by the browser's back and forward; each step says which rule brought it.
	 */
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { MediaQuery } from 'svelte/reactivity';
	import { matchRule, passageOf, within } from '#lib/glowing-ice/rules.js';
	import docsRules, { DOCS, STEP } from '../../docsRules.js';
	import { STATIONS } from '../stations.js';

	/** @type {{ data: { step: number } }} */
	let { data } = $props();

	const station = $derived(STATIONS[data.step - 1]);
	const href = (/** @type {number} */ step) => resolve(`garage/glowing-ice/demo/${step}`);
	const reducedMotion = new MediaQuery('prefers-reduced-motion: reduce');

	/** @param {import('#lib/glowing-ice/rules.js').Passage['to']} target */
	function placeOf(target) {
		const id = target?.route.id;
		if (id === STEP) return STATIONS[Number(target?.params.step) - 1]?.name ?? 'a step';
		if (id === `${DOCS}/rules`) return 'Rules';
		if (id === DOCS) return 'Guide';
		return 'outside the docs';
	}

	/**
	 * How this page arrived: opened directly, brought in by the navbar shell's Glowing Ice
	 * (from outside the docs), or by one of the docs' rules.
	 * @type {{ kind: 'opened' } | { kind: 'shell', from: string } | { kind: 'rule', line: string, rule?: { name?: string, how?: string } }}
	 */
	let arrival = $state({ kind: 'opened' });

	afterNavigate((navigation) => {
		if (navigation.type === 'enter' || !navigation.from) {
			arrival = { kind: 'opened' };
			return;
		}
		const passage = passageOf(navigation);
		if (!within(passage.from?.route.id, DOCS)) {
			arrival = { kind: 'shell', from: passage.from?.url.pathname ?? '' };
			return;
		}
		arrival = {
			kind: 'rule',
			line: `${passage.type} · ${passage.direction} · ${placeOf(passage.from)} → ${placeOf(passage.to)}`,
			rule: matchRule(docsRules, passage)
		};
	});
</script>

{#snippet arrow(/** @type {'left' | 'right'} */ way)}
	<svg class="arrow arrow--{way}" viewBox="0 0 24 24" aria-hidden="true"
		><path d="M4 12H19M13 6L19 12L13 18" /></svg
	>
{/snippet}

<article class="gi-page demo">
	<div class="gi-measure">
		<!-- Each step shows another part of the ice. -->
		<div class="slab" style:--slab-x="{(data.step - 1) * 25}%">
			<p class="slab-count" aria-hidden="true">{data.step}</p>
			<h1 class="slab-name">{station.name}</h1>
			<p class="slab-note">{station.note}</p>
		</div>

		<nav class="steps" aria-label="Steps">
			<ol>
				{#each STATIONS as each, index (each.name)}
					<li>
						<a
							class="step"
							href={href(index + 1)}
							aria-current={index + 1 === data.step ? 'page' : undefined}>{each.name}</a
						>
					</li>
				{/each}
			</ol>
		</nav>

		<div class="moves">
			{#if data.step > 1}
				<a class="move" href={href(data.step - 1)}
					>{@render arrow('left')}<span>{STATIONS[data.step - 2].name}</span></a
				>
			{/if}
			{#if data.step < STATIONS.length}
				<a class="move move--next" href={href(data.step + 1)}
					><span>{STATIONS[data.step].name}</span>{@render arrow('right')}</a
				>
			{:else}
				<a class="move move--next" href={href(1)}
					><span>Start again</span>{@render arrow('right')}</a
				>
			{/if}
		</div>

		<section class="arrival" aria-labelledby="arrival-title">
			<h2 id="arrival-title">How this step arrived</h2>
			{#if arrival.kind === 'opened'}
				<p>
					You opened it directly, so nothing passed. Step along, or use the browser's back and
					forward buttons, and this says which rule played.
				</p>
			{:else if arrival.kind === 'shell'}
				<p>
					From outside the docs, so the navbar shell's own Glowing Ice brought it in, with its own
					rules. Inside the docs, theirs take over.
				</p>
			{:else}
				<p class="passage"><code>{arrival.line}</code></p>
				{#if arrival.rule}
					<p><strong>{arrival.rule.name}.</strong> {arrival.rule.how}</p>
				{:else}
					<p>No rule matched, so the page swapped at once.</p>
				{/if}
			{/if}
			{#if reducedMotion.current}
				<p class="still">
					Your system asks for less motion, so pages swap at once here. The rules still match.
				</p>
			{/if}
		</section>

		<p class="aside">
			The browser's buttons follow the same rules: whichever way through history, a lower step
			slides in from the left and a higher one from the right.
			<button class="back" type="button" onclick={() => history.back()}>Go back</button>
		</p>
	</div>
</article>

<style>
	.demo .gi-measure {
		max-width: 44rem;
	}

	/* The slab: the ice photo, washed from below where the name stands, its corner cut. */
	.slab {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: end;
		min-height: 13rem;
		/* The count stands in the top corner; the name never rises into it. */
		padding: 6.5rem 1.25rem 1.25rem;
		background:
			linear-gradient(
				to top,
				color-mix(in oklab, var(--gi-ground) 88%, transparent) 25%,
				color-mix(in oklab, var(--gi-ground) 10%, transparent)
			),
			url('/images/glowing-ice.webp') var(--slab-x) 50% / cover;
		clip-path: polygon(0 0, calc(100% - 1.5rem) 0, 100% 1.5rem, 100% 100%, 0 100%);
	}

	.slab-count {
		position: absolute;
		top: 1rem;
		right: 2rem;
		color: transparent;
		font-size: 5rem;
		font-stretch: 125%;
		font-variant-numeric: tabular-nums;
		font-weight: 800;
		line-height: 1;
		-webkit-text-stroke: 0.0625rem var(--gi-ink);
	}

	.slab-name {
		font-size: 2.5rem;
		font-stretch: 125%;
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1;
	}

	.slab-note {
		max-width: 30rem;
		margin-top: 0.625rem;
		font-size: 1rem;
		line-height: 1.5;
		text-wrap: pretty;
	}

	/* The five steps, each a link; the current one glows along its top. */
	.steps ol {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		border-bottom: 0.0625rem solid var(--gi-line);
	}

	.step {
		position: relative;
		display: grid;
		place-items: center;
		min-height: 2.75rem;
		padding-inline: 0.25rem;
		color: var(--gi-ink-2);
		font-size: 0.875rem;
		font-stretch: 100%;
		font-weight: 600;
		line-height: 1.1;
		text-align: center;
		text-decoration: none;
	}

	.step::before {
		position: absolute;
		inset-inline: 0;
		top: 0;
		height: 0.1875rem;
		background: var(--gi-line);
		content: '';
	}

	.step:hover {
		color: var(--gi-ink);
	}

	.step[aria-current] {
		color: var(--gi-ink);
	}

	.step[aria-current]::before {
		background: var(--gi-glow);
	}

	.step:focus-visible {
		outline-offset: -0.1875rem;
	}

	/* Previous and next, at thumb size; next always on the right. */
	.moves {
		display: flex;
		gap: 0.75rem;
		margin-top: 1.25rem;
	}

	.move {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		min-height: 3.25rem;
		padding-inline: 1rem 1.25rem;
		background: var(--gi-frost);
		color: var(--gi-ink);
		font-size: 1.0625rem;
		font-stretch: 112.5%;
		font-weight: 650;
		line-height: 1;
		text-decoration: none;
		clip-path: polygon(0 0, calc(100% - 0.625rem) 0, 100% 0.625rem, 100% 100%, 0 100%);
		transition: background-color 0.15s ease-out;
	}

	.move:hover {
		background: var(--gi-line);
	}

	.move:focus-visible {
		outline-offset: -0.3125rem;
	}

	.move--next {
		margin-left: auto;
		padding-inline: 1.25rem 1rem;
		background: var(--gi-deep);
		color: var(--gi-deep-ink);
	}

	.move--next:hover {
		background: #0c3d4b;
	}

	/* On the deep panel the glow is the ring with contrast. */
	.move--next:focus-visible {
		outline-color: var(--gi-glow);
	}

	.arrow {
		flex: none;
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.25;
		stroke-linecap: square;
	}

	.arrow--left {
		rotate: 180deg;
	}

	.arrival {
		margin-top: 2.25rem;
		padding: 1.25rem 1.25rem 1.375rem;
		border-top: 0.1875rem solid var(--gi-glow);
		background: var(--gi-frost);
	}

	.arrival h2 {
		margin-bottom: 0.625rem;
		font-size: 1.125rem;
		font-stretch: 112.5%;
		font-weight: 650;
		line-height: 1.2;
	}

	.arrival p {
		text-wrap: pretty;
	}

	.arrival p + p {
		margin-top: 0.5rem;
	}

	.passage code {
		font-family: var(--gi-mono);
		font-size: 0.8125rem;
		font-stretch: 87.5%;
	}

	.still {
		color: var(--gi-ink-2);
	}

	.aside {
		margin-top: 1.5rem;
		color: var(--gi-ink-2);
		text-wrap: pretty;
	}

	.back {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-left: 0.25rem;
		padding-inline: 0.875rem;
		border: 0.0625rem solid var(--gi-line);
		color: var(--gi-ink);
		font: inherit;
		font-stretch: 112.5%;
		font-weight: 650;
		cursor: pointer;
		transition: background-color 0.15s ease-out;
	}

	.back:hover {
		background: var(--gi-frost);
	}

	@container (min-width: 34rem) {
		.slab {
			min-height: 16rem;
			padding: 7.5rem 1.75rem 1.75rem;
		}

		.slab-count {
			font-size: 6rem;
		}

		.slab-name {
			font-size: 3.25rem;
		}
	}
</style>
