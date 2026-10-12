<script>
	import { resolve } from '$app/paths';
	import { ROW_ARROW, SIGN_ARROW } from '#lib/sign/arrows.js';

	// Each line says what the experiment proves, in the words of its own description.
	const overview = {
		label: 'The Ergonomic Web',
		claim: 'Four pillars: field of view, device form factors, typography, handedness',
		href: resolve('ergonomic-web')
	};

	const departures = [
		{
			label: 'Glowing Ice',
			claim: 'Rule-driven page transitions for SvelteKit',
			href: resolve('garage/glowing-ice')
		},
		{
			label: 'Field of View Map',
			claim: 'Composition zoned by visual acuity',
			href: resolve('garage/fov-map')
		},
		{
			label: 'Ergonomic Typography',
			claim: 'Type sized by angle at the eye',
			href: resolve('garage/ergonomic-typography')
		},
		{
			label: 'Mobile-first Layouts',
			claim: 'Layouts from device categories and finger reach',
			href: resolve('garage/mobile-first-layouts')
		}
	];

	// The longest claim's set width at 1.25rem (500), so claims stay on one line.
	const claimLine = `--claim-line: ${(21.09 * 1.25).toFixed(3)}rem`;
</script>

<div class="garage ui-sign" style={claimLine}>
	<h1 class="visually-hidden">My garage</h1>

	<a class="departure" href={overview.href}>
		<span class="tile" aria-hidden="true">
			<svg class="sign-arrow" viewBox="0 0 100 100"><path d={SIGN_ARROW} /></svg>
		</span>
		<span class="departure-text">
			<h2 class="featured"><span class="featured-text">{overview.label}</span></h2>
			<p class="pillars"><span class="pillars-text">{overview.claim}</span></p>
		</span>
	</a>

	<ul class="rows">
		{#each departures as item (item.href)}
			<li>
				<a class="row" href={item.href}>
					<span class="row-title">{item.label}</span>
					<span class="row-claim">{item.claim}</span>
					<svg class="row-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d={ROW_ARROW} /></svg>
				</a>
			</li>
		{/each}
	</ul>
</div>

<style>
	/*
	 * The Garage as a platform departure board (DESIGN.md): one featured departure, the
	 * overview, then every experiment as a ruled destination row saying what it proves.
	 */
	.garage {
		--edge: 1.875rem;
		--tile-gap: 1.5rem;

		/*
		 * Height budget: the board stands 28.375rem to its closing rule plus air, under a
		 * top bar on laptops and up. On a shorter landscape screen it gives way in order,
		 * each stage starting where the previous one ends: (1) the tile, 8.75rem down to
		 * 7.25rem, where the featured text's own height takes over; (2) the space above and
		 * below the departure (up to 1.125rem); (3) row pitch, 3.75rem down to 3.25rem.
		 * Past that the page scrolls. Lettering never shrinks to fit.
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

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.featured-text,
	.pillars-text,
	.row-title,
	.row-claim {
		text-box: trim-both cap alphabetic;
	}

	/* Featured departure */
	.departure {
		display: grid;
		grid-template-columns: var(--tile) 1fr;
		column-gap: var(--tile-gap);
		align-items: start;
		color: inherit;
		text-decoration: none;
	}

	.tile {
		display: grid;
		place-items: center;
		width: var(--tile);
		aspect-ratio: 1;
		background: var(--paint);
		color: var(--enamel);
	}

	.sign-arrow {
		width: 100%;
		height: 100%;
		fill: currentColor;
	}

	.departure-text {
		display: grid;
		gap: 1.6875rem;
		padding-top: 0.875rem;
	}

	/*
	 * Type is set in fixed rem, never scaled to the width (the No Fluid Type Rule). The
	 * featured legend and the pillars are containers: each takes the largest fixed size at
	 * which its line fits its own room, read in the tier rem. Thresholds are the measured
	 * line × the size, with a hair to spare: "The Ergonomic Web" 8.924em, the pillars
	 * 31.583em.
	 */
	.featured,
	.pillars {
		container-type: inline-size;
	}

	.featured-text,
	.pillars-text {
		display: block;
		font-weight: 700;
	}

	.featured-text {
		font-size: 1.25rem;
		letter-spacing: -0.02em;
		white-space: nowrap;
	}

	@container (min-width: 13.6rem) {
		.featured-text {
			font-size: 1.5rem;
		}
	}

	@container (min-width: 15.85rem) {
		.featured-text {
			font-size: 1.75rem;
		}
	}

	@container (min-width: 18.1rem) {
		.featured-text {
			font-size: 2rem;
		}
	}

	@container (min-width: 22.6rem) {
		.featured-text {
			font-size: 2.5rem;
		}
	}

	@container (min-width: 27.1rem) {
		.featured-text {
			font-size: 3rem;
		}
	}

	@container (min-width: 31.6rem) {
		.featured-text {
			font-size: 3.5rem;
		}
	}

	@container (min-width: 36.1rem) {
		.featured-text {
			font-size: 4rem;
		}
	}

	@container (min-width: 40.6rem) {
		.featured-text {
			font-size: 4.5rem;
		}
	}

	@container (min-width: 45.1rem) {
		.featured-text {
			font-size: 5rem;
		}
	}

	/* One line while it fits; below 1.125rem it wraps at 1rem rather than shrinking. */
	.pillars-text {
		font-size: 1rem;
		letter-spacing: -0.01em;
		line-height: 1.3;
		text-wrap: balance;
	}

	@container (min-width: 35.95rem) {
		.pillars-text {
			font-size: 1.125rem;
		}
	}

	@container (min-width: 39.95rem) {
		.pillars-text {
			font-size: 1.25rem;
		}
	}

	@container (min-width: 47.9rem) {
		.pillars-text {
			font-size: 1.5rem;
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
	}

	/* Hover and focus: the sign's one state. Rows invert flush with the rules, their
	   contents stepping inside the white panel; the featured tile's arrow leans. */
	.row {
		transition:
			background-color 0.12s ease-out,
			color 0.12s ease-out;
	}

	.row:hover,
	.row:focus-visible {
		background: var(--paint);
		color: var(--enamel);
		outline: none;
	}

	.row:hover .row-title,
	.row:focus-visible .row-title {
		translate: 0.375rem 0;
	}

	.row:hover .row-arrow,
	.row:focus-visible .row-arrow {
		translate: -0.375rem 0;
	}

	/* Drawn inside the link's box, so the outline stays within the board's column. */
	.departure:focus-visible {
		outline: var(--rule) solid var(--paint);
		outline-offset: calc(-1 * var(--rule));
	}

	/* Under the laptop top bar the budget counts the bar's height too. */
	@media (orientation: landscape) and (min-width: 1200px) {
		.garage {
			--bar: 3.125rem;
		}
	}

	/* Too narrow for the longest title (17.22rem) beside a one-line claim: each row's
	   claim drops under its title. */
	@container (width < 47.5rem) {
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
		.sign-arrow {
			animation: push-out 0.9s 0.15s var(--ease-out) backwards;
		}

		@keyframes push-out {
			from {
				translate: -9% 0;
			}
		}

		.sign-arrow,
		.row-title,
		.row-arrow {
			transition: translate 0.3s var(--ease-out);
		}

		.departure:hover .sign-arrow,
		.departure:focus-visible .sign-arrow {
			translate: 7% 0;
		}
	}

	/* Portrait, narrow or short: the tile stands beside the legend at a phone's scale, the
	   pillars run the full width beneath, and each row's claim drops under its title. The
	   page scrolls as a phone page does; the height budget is off. */
	@media (orientation: portrait), (max-width: 506px), (max-height: 506px) {
		.garage {
			--short: 0rem;
			--edge: 1.25rem;
			--tile: clamp(3.5rem, 13cqi, 5rem);
			--tile-gap: 1rem;
			--row: 4.5rem;
			padding-top: 1.5rem;
		}

		.departure {
			align-items: center;
			row-gap: 1.25rem;
		}

		.departure-text {
			display: contents;
		}

		.pillars {
			grid-column: 1 / -1;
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
