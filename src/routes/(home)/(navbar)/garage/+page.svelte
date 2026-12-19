<script>
	import { resolve } from '$app/paths';
	import { linkAttrs, opensTab, rowArrow } from '#lib/sign/links.js';
	import { GARAGE } from '#lib/sign/pictograms.js';

	// Each line says what the experiment proves, in the words of its own description.
	// Glowing Ice heads the board (user, 2026-12-17), then Skywalk, which lives in the
	// playground, at /skywalk. Glowing Ice, ErgoUI and cuelume-svelte are published elsewhere,
	// so their rows leave the site and end in ↗ (the Leaving Rule).
	// Mobile-first Layouts and Field of View Map left it: reachable by URL only, so
	// vite.config.js prerenders them.
	const departures = [
		{
			label: 'Glowing Ice',
			claim: 'Rule-driven page transitions for SvelteKit',
			href: 'https://glowing-ice.github.io/'
		},
		{
			label: 'Skywalk Experiment',
			claim: 'A zoom-like UI flown through clouds',
			href: resolve('skywalk')
		},
		// ErgoUI overtakes Ergonomic Typography, the type calculator, and consolidates it; the
		// calculator is hidden, reachable by URL only.
		{
			label: 'ErgoUI',
			claim: 'Ergonomic UI for the real world',
			href: 'https://ergoui.github.io/'
		},
		{
			label: 'cuelume-svelte',
			claim: 'Interaction sounds for SvelteKit',
			href: 'https://github.com/andriytyurnikov/cuelume-svelte'
		}
	];

	// The longest claim's set width at 1.25rem (500), so claims stay on one line: Glowing Ice's, 17.89em.
	const claimLine = `--claim-line: ${(17.89 * 1.25).toFixed(3)}rem`;
</script>

<div class="garage ui-sign" style={claimLine}>
	<header class="head">
		<span class="tile" aria-hidden="true">
			<svg class="pictogram" viewBox="0 0 100 100"><path d={GARAGE} /></svg>
		</span>
		<h1 class="title"><span class="title-text">My garage</span></h1>
	</header>

	<ul class="rows">
		{#each departures as item (item.href)}
			<li>
				<a class="row" href={item.href} {...linkAttrs(item.href)}>
					<span class="row-title">{item.label}</span>
					<span class="row-claim">{item.claim}</span>
					{#if opensTab(item.href)}<span class="sr-only">(opens in a new tab)</span>{/if}
					<svg class="row-arrow" viewBox="0 0 24 24" aria-hidden="true">
						<path d={rowArrow(item.href)} />
					</svg>
				</a>
			</li>
		{/each}
	</ul>
</div>

<style>
	/*
	 * The Garage as a platform departure board (DESIGN.md): the platform's name beside its
	 * pictogram, then every experiment as a ruled destination row saying what it proves.
	 */
	.garage {
		--edge: 1.875rem;
		--tile-gap: 1.5rem;

		/*
		 * Height budget: the board stands 28.375rem to its closing rule plus air, under a
		 * top bar on laptops and up. On a shorter landscape screen it gives way in order,
		 * each stage starting where the previous one ends: (1) the tile, 8.75rem down to
		 * 7.25rem; (2) the space above and below the head (up to 1.125rem); (3) row pitch,
		 * 3.75rem down to 3.25rem. Past that the page scrolls. Lettering never shrinks to fit.
		 */
		--bar: 0rem;
		--need: calc(var(--bar) + 28.375rem);
		--short: max(0rem, var(--need) - 100dvh);
		--give-tile: min(var(--short), 1.5rem);
		--give-space: clamp(0rem, var(--short) - 1.5rem, 1.125rem);
		--give-rows: clamp(0rem, var(--short) - 2.625rem, 2rem);
		--tile: calc(8.75rem - var(--give-tile));
		--row: calc(3.75rem - var(--give-rows) / 4);

		container-type: inline-size;
		flex: 1;
		/* The left inset clears a landscape notch; on the right the rail already does. Below
		   the board, the budget's air (but see room-below). */
		padding: calc(2rem - var(--give-space) * 2 / 3) max(var(--edge), (100% - 80rem) / 2) 1.125rem
			max(var(--edge), env(safe-area-inset-left), (100% - 80rem) / 2);
		font-weight: 650;
	}

	/*
	 * Room below the board, 3rem, only while the page scrolls: a scroll timeline runs only
	 * while its scroller overflows, so a board that fits never scrolls for empty space.
	 * Where scroll timelines are missing, the room is the budget's air.
	 */
	@supports (animation-timeline: scroll()) {
		.garage {
			padding-bottom: 0;
			animation: room-below linear both;
			animation-timeline: scroll(nearest);
		}
	}

	@keyframes room-below {
		from,
		to {
			padding-bottom: 3rem;
		}
	}

	.title-text,
	.row-title,
	.row-claim {
		text-box: trim-both cap alphabetic;
	}

	/* Head: the garage pictogram's tile beside the platform's name, where Friends stands its
	   ↗ tile. You are here, so the tile shows the place, not a way to it, and holds still. */
	.head {
		display: grid;
		grid-template-columns: var(--tile) 1fr;
		column-gap: var(--tile-gap);
		align-items: start;
	}

	.tile {
		display: grid;
		place-items: center;
		width: var(--tile);
		aspect-ratio: 1;
		background: var(--paint);
		color: var(--enamel);
	}

	.pictogram {
		width: 100%;
		height: 100%;
		fill: currentColor;
	}

	/*
	 * Type is set in fixed rem, never scaled to the width (the No Fluid Type Rule). The
	 * legend takes the largest fixed size at which "My garage" (4.681em) fits its room
	 * beside the tile: the title is the container, read in the tier rem, and each threshold
	 * is 4.681 × the size, with a hair to spare. Its floor, 1.75rem, stays above the row
	 * titles' size on the narrowest phone.
	 */
	.title {
		padding-top: 1.375rem;
		container-type: inline-size;
	}

	.title-text {
		display: block;
		font-size: 1.75rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		white-space: nowrap;
	}

	@container (min-width: 9.55rem) {
		.title-text {
			font-size: 2rem;
		}
	}

	@container (min-width: 11.9rem) {
		.title-text {
			font-size: 2.5rem;
		}
	}

	@container (min-width: 14.3rem) {
		.title-text {
			font-size: 3rem;
		}
	}

	@container (min-width: 16.65rem) {
		.title-text {
			font-size: 3.5rem;
		}
	}

	@container (min-width: 19.05rem) {
		.title-text {
			font-size: 4rem;
		}
	}

	@container (min-width: 21.45rem) {
		.title-text {
			font-size: 4.5rem;
		}
	}

	@container (min-width: 23.8rem) {
		.title-text {
			font-size: 5rem;
		}
	}

	@container (min-width: 26.2rem) {
		.title-text {
			font-size: 5.5rem;
		}
	}

	/* Departures */
	.rows {
		margin-top: calc(1.375rem - var(--give-space) / 3);
		border-bottom: var(--rule) solid var(--paint);
	}

	.rows li {
		border-top: var(--rule) solid var(--paint);
	}

	/* The claim column starts at 21.25rem while every claim fits on one line; on a
	   narrower board the title column gives way first, down to the longest title. */
	.row {
		display: grid;
		grid-template-columns: min(21.25rem, 100cqi - var(--claim-line) - 3.625rem) 1fr auto;
		align-items: center;
		column-gap: 1rem;
		min-height: calc(var(--row) - var(--rule));
		color: inherit;
		text-decoration: none;
	}

	.row-title {
		font-size: 1.625rem;
		font-weight: 700;
		letter-spacing: -0.005em;
		translate: var(--inset, 0rem) 0;
	}

	.row-claim {
		font-size: 1.25rem;
		font-weight: 500;
		line-height: 1.3;
		text-wrap: pretty;
	}

	.row-arrow {
		width: 1.625rem;
		height: 1.625rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 3;
		translate: calc(var(--inset, 0rem) * -1) 0;
	}

	/* Hover and focus: the sign's one state. Rows invert flush with the rules, the title
	   and the arrow stepping inside the white panel (--inset). Touch screens invert only
	   while pressed, so a tapped row isn't left inverted on returning. */
	.row {
		transition:
			background-color 0.12s ease-out,
			color 0.12s ease-out;
	}

	.row:focus-visible,
	.row:active {
		--inset: 0.375rem;
		background: var(--paint);
		color: var(--enamel);
		outline: none;
	}

	@media (hover: hover) {
		.row:hover {
			--inset: 0.375rem;
			background: var(--paint);
			color: var(--enamel);
		}
	}

	/* Under the laptop top bar the budget counts the bar's height too. */
	@media (orientation: landscape) and (min-width: 1200px) {
		.garage {
			--bar: 3.125rem;
		}
	}

	/* Too narrow for the longest title ("Mobile-first Layouts", 14.86rem) beside a one-line
	   claim: each row's claim drops under its title. */
	@container (width < 45.25rem) {
		.row {
			grid-template-columns: 1fr auto;
			grid-template-areas: 'title arrow' 'claim arrow';
			row-gap: 0.625rem;
			padding-block: 1rem;
		}

		.row-title {
			grid-area: title;
		}

		.row-claim {
			grid-area: claim;
		}

		.row-arrow {
			grid-area: arrow;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.row-title,
		.row-arrow {
			transition: translate 0.3s var(--ease-out);
		}
	}

	/* Portrait, narrow or short: the tile stands beside the legend at a phone's scale and
	   each row's claim drops under its title. The page scrolls as a phone page does; the
	   height budget is off. */
	@media (orientation: portrait), (max-width: 506px), (max-height: 506px) {
		.garage {
			--short: 0rem;
			--edge: 1.25rem;
			--tile: clamp(3.5rem, 13cqi, 5rem);
			--tile-gap: 1rem;
			--row: 4.5rem;
			padding-top: 1.5rem;
		}

		.head {
			align-items: center;
		}

		.title {
			padding-top: 0;
		}

		.row {
			grid-template-columns: 1fr auto;
			grid-template-areas: 'title arrow' 'claim arrow';
			row-gap: 0.625rem;
			padding-block: 1rem;
		}

		.row-title {
			grid-area: title;
			font-size: 1.375rem;
		}

		.row-claim {
			grid-area: claim;
			font-size: 1rem;
		}

		.row-arrow {
			grid-area: arrow;
		}
	}
</style>
