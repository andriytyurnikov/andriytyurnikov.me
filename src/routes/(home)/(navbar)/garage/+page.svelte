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
			label: 'NoMoreTopHamburger',
			claim: 'Bottom navigation within thumb reach',
			href: resolve('garage/no-more-top-hamburger')
		},
		{
			label: 'Mobile-first Layouts',
			claim: 'Layouts from device categories and finger reach',
			href: resolve('garage/mobile-first-layouts')
		},
		{
			label: 'Glowing Ice',
			claim: 'Rule-driven page transitions for SvelteKit',
			href: resolve('garage/glowing-ice')
		}
	];

	// Set widths in em (Inter Tight), as "font-size per unit of room" factors for CSS.
	const fit = (/** @type {number} */ em) => (0.99 / em).toFixed(4);
	const fitStyle = [
		`--fit-featured: ${fit(8.924)}`, // "The Ergonomic Web", 700, -0.02em
		`--fit-pillars: ${fit(31.583)}`, // the four pillars, 700, -0.01em
		`--claim-line: ${(21.09 * 1.25).toFixed(3)}rem` // the longest claim at 1.25rem, 500
	].join('; ');
</script>

<div class="garage ui-sign" style={fitStyle}>
	<h1 class="visually-hidden">My garage</h1>

	<a class="departure" href={overview.href}>
		<span class="tile" aria-hidden="true">
			<svg class="sign-arrow" viewBox="0 0 100 100"><path d={SIGN_ARROW} /></svg>
		</span>
		<span class="departure-text">
			<h2 class="featured">{overview.label}</h2>
			<p class="pillars">{overview.claim}</p>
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
		 * Height budget: the board stands 32.125rem to its closing rule plus air, under a
		 * top bar on laptops and up. On a shorter landscape screen it gives way in order,
		 * each stage starting where the previous one ends: (1) the tile, 8.75rem down to
		 * 7.25rem, where the featured text's own height takes over; (2) the space above and
		 * below the departure (up to 1.125rem); (3) row pitch, 3.75rem down to 3.25rem.
		 * Past that the page scrolls. Lettering never shrinks to fit.
		 */
		--bar: 0rem;
		--need: calc(var(--bar) + 32.125rem);
		--short: max(0rem, var(--need) - 100dvh);
		--give-tile: min(var(--short), 1.5rem);
		--give-space: clamp(0rem, var(--short) - 1.5rem, 1.125rem);
		--give-rows: clamp(0rem, var(--short) - 2.625rem, 2.5rem);
		--tile: calc(8.75rem - var(--give-tile));
		--row: calc(3.75rem - var(--give-rows) / 5);

		container-type: inline-size;
		flex: 1;
		/* The left inset clears a landscape notch; on the right the rail already does. */
		padding: calc(2rem - var(--give-space) * 2 / 3) max(var(--edge), (100% - 80rem) / 2) 3rem
			max(var(--edge), env(safe-area-inset-left), (100% - 80rem) / 2);
		font-weight: 650;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.featured,
	.pillars,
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
		--room: calc(100cqi - var(--tile) - var(--tile-gap));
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

	.featured {
		font-size: min(5rem, var(--room) * var(--fit-featured));
		font-weight: 700;
		letter-spacing: -0.02em;
		white-space: nowrap;
	}

	/* One line while it fits; below 1rem it wraps rather than shrinks further. */
	.pillars {
		font-size: max(1rem, min(1.5rem, var(--room) * var(--fit-pillars)));
		font-weight: 700;
		letter-spacing: -0.01em;
		line-height: 1.3;
		text-wrap: balance;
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
			font-size: max(1rem, min(1.5rem, 100cqi * var(--fit-pillars)));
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
