<script>
	import { OUT_ARROW } from '#lib/sign/arrows.js';
	import { linkAttrs, opensTab, rowArrow } from '#lib/sign/links.js';

	// Each field is a line; its people are the destinations it reaches. Every link leaves the site.
	const fields = [
		{
			label: 'Radial and Zoom UIs',
			em: 9.1,
			people: [{ name: 'Juan Martin', href: 'https://github.com/tinchox5', em: 5.424 }]
		},
		{
			label: 'Mobile & AR/VR',
			em: 7.045,
			people: [{ name: 'Alexander Lonsky', href: 'https://github.com/ALexanderLonsky', em: 8.154 }]
		},
		{
			label: 'Web³ and DeFi',
			em: 6.582,
			people: [{ name: 'Magos Cryptos', href: 'https://magoscryptos.dev', em: 6.991 }]
		},
		{
			label: 'Ruby on Rails',
			em: 5.97,
			// Rubakas (https://rubakas.com), an alias, stays unlisted.
			people: [
				{ name: 'Eugene Naumov', href: 'https://verkligheten.github.io/', em: 7.456 },
				{ name: 'Vladyslav Davydenko', href: 'https://cupatea.github.io/', em: 9.759 },
				{ name: 'Markell Pohosov', href: 'https://vsnares.github.io/', em: 7.496 }
			]
		}
	];

	// Set widths in em (Inter Tight): each field's label at 700, each name at 650. The
	// widest badge label sizes the badge column; the crowded row's names set its steps (CSS).
	const badgeText = `--badge-text: ${Math.max(...fields.map((field) => field.em))}em`;
</script>

<div class="friends ui-sign" style={badgeText}>
	<div class="frame">
		<header class="head">
			<span class="tile" aria-hidden="true">
				<svg class="tile-arrow" viewBox="0 0 100 100"><path d={OUT_ARROW} /></svg>
			</span>
			<h1 class="title"><span class="title-text">Friends in Craft</span></h1>
		</header>

		<ul class="board">
			{#each fields as field (field.label)}
				<li class="row">
					<h2 class="badge">
						<svg class="badge-arrow" viewBox="12 12 76 76" aria-hidden="true"
							><path d={OUT_ARROW} /></svg
						>
						<span class="badge-label">{field.label}</span>
					</h2>
					<ul class="people" class:crowded={field.people.length > 1}>
						{#each field.people as person (person.href)}
							<li>
								<a class="person" href={person.href} {...linkAttrs(person.href)}>
									<span class="person-name">{person.name}</span>
									{#if opensTab(person.href)}<span class="sr-only">(opens in a new tab)</span>{/if}
									<svg class="person-arrow" viewBox="0 0 24 24" aria-hidden="true"
										><path d={rowArrow(person.href)} /></svg
									>
								</a>
							</li>
						{/each}
					</ul>
				</li>
			{/each}
		</ul>
	</div>
</div>

<style>
	/*
	 * Friends in Craft as an interchange's connections panel (DESIGN.md): each field is a
	 * line, shown as an inverted badge, and its people are the destinations it reaches.
	 */
	.friends {
		--edge: 1.875rem;
		--tile-gap: 1.5rem;
		--badge: 2.875rem;
		--badge-size: 1.5rem;
		--name-full: 1.5rem;
		--bar: 0rem;

		container-type: inline-size;
		flex: 1;
		/* The left inset clears a landscape notch; on the right the rail already does. Below
		   the board, the budget's air (but see room-below). */
		padding: 0 max(var(--edge), (100% - 80rem) / 2) 1.25rem
			max(var(--edge), env(safe-area-inset-left), (100% - 80rem) / 2);
		font-weight: 700;
	}

	/*
	 * Room below the board, 3rem, only while the page scrolls: a scroll timeline runs only
	 * while its scroller overflows, so a board that fits never scrolls for empty space.
	 * Where scroll timelines are missing, the room is the budget's air.
	 */
	@supports (animation-timeline: scroll()) {
		.friends {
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

	/*
	 * Height budget, kept on the frame so it can read the board's width: the board stands
	 * 29rem to its closing rule plus air, plus 3.125rem for each extra line a crowded row
	 * wraps to, under a top bar on laptops and up. On a shorter landscape screen it gives
	 * way in order, each stage starting where the previous one ends: (1) the tile, 8.75rem
	 * down to 7.25rem; (2) the space above the tile (up to 0.75rem); (3) the rows' padding,
	 * 4rem pitch down to 3.5rem. Past that the page scrolls. Lettering never shrinks to fit.
	 */
	.frame {
		--wrap: 0rem;
		--need: calc(var(--bar) + 29rem + var(--wrap));
		--short: max(0rem, var(--need) - 100dvh);
		--give-tile: min(var(--short), 1.5rem);
		--give-space: clamp(0rem, var(--short) - 1.5rem, 0.75rem);
		--give-rows: clamp(0rem, var(--short) - 2.25rem, 2rem);
		--tile: calc(8.75rem - var(--give-tile));
		--row-pad: calc(0.5rem - var(--give-rows) / 8);

		padding-top: calc(2rem - var(--give-space));
	}

	.title-text,
	.badge-label,
	.person-name {
		text-box: trim-both cap alphabetic;
	}

	/* Head: the ↗ tile beside the legend */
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

	.tile-arrow,
	.badge-arrow,
	.person-arrow {
		fill: none;
		stroke: currentColor;
		stroke-linejoin: miter;
	}

	.tile-arrow,
	.badge-arrow {
		stroke-width: 13;
	}

	.tile-arrow {
		width: 100%;
		height: 100%;
	}

	/*
	 * Type is set in fixed rem, never scaled to the width (the No Fluid Type Rule). The
	 * legend takes the largest fixed size at which "Friends in Craft" (6.692em) fits its
	 * room beside the tile: the title is the container, read in the tier rem, and each
	 * threshold is 6.692 × the size, with a hair to spare.
	 */
	.title {
		padding-top: 1.375rem;
		container-type: inline-size;
	}

	.title-text {
		display: block;
		font-size: 1.75rem;
		letter-spacing: -0.02em;
		white-space: nowrap;
	}

	@container (min-width: 13.6rem) {
		.title-text {
			font-size: 2rem;
		}
	}

	@container (min-width: 16.95rem) {
		.title-text {
			font-size: 2.5rem;
		}
	}

	@container (min-width: 20.35rem) {
		.title-text {
			font-size: 3rem;
		}
	}

	@container (min-width: 23.7rem) {
		.title-text {
			font-size: 3.5rem;
		}
	}

	@container (min-width: 27.1rem) {
		.title-text {
			font-size: 4rem;
		}
	}

	@container (min-width: 30.5rem) {
		.title-text {
			font-size: 4.5rem;
		}
	}

	@container (min-width: 33.85rem) {
		.title-text {
			font-size: 5rem;
		}
	}

	@container (min-width: 37.25rem) {
		.title-text {
			font-size: 5.5rem;
		}
	}

	/* The board: one ruled row per field, the badges sharing one column */
	.board {
		display: grid;
		grid-template-columns: max-content 1fr;
		column-gap: 1.625rem;
		margin-top: 0.875rem;
		border-top: var(--rule) solid var(--paint);
	}

	.row {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		/* A wrapped row keeps its badge beside the first line, as a line bullet. */
		align-items: start;
		padding-block: var(--row-pad);
		border-bottom: var(--rule) solid var(--paint);
	}

	.badge {
		display: flex;
		align-items: center;
		gap: 1.25rem;
		height: var(--badge);
		padding-inline: 0.625rem 0.875rem;
		background: var(--paint);
		color: var(--enamel);
		font-size: var(--badge-size);
		letter-spacing: -0.01em;
		white-space: nowrap;
	}

	.badge-arrow {
		flex: none;
		width: 1.25em;
		height: 1.25em;
	}

	.people {
		container-type: inline-size;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: 1.25rem;
		row-gap: 0.25rem;
	}

	/* Each name is a cell the height of its badge; hover and focus invert it, so the
	   name you point at becomes a badge too. The pad sits outside the letters. */
	.person {
		display: flex;
		align-items: center;
		gap: 0.875rem;
		height: var(--badge);
		margin-inline: -0.625rem;
		padding-inline: 0.625rem;
		color: inherit;
		font-size: var(--name-full);
		font-weight: 650;
		text-decoration: none;
		white-space: nowrap;
		transition:
			background-color 0.12s ease-out,
			color 0.12s ease-out;
	}

	.person-arrow {
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		stroke-width: 3.5;
	}

	/* Touch screens invert only while pressed, so a tapped name isn't left inverted. */
	.person:focus-visible,
	.person:active {
		background: var(--paint);
		color: var(--enamel);
		outline: none;
	}

	@media (hover: hover) {
		.person:hover {
			background: var(--paint);
			color: var(--enamel);
		}
	}

	.person:focus-visible {
		outline: var(--rule) solid var(--enamel);
		outline-offset: -0.25rem;
	}

	/*
	 * A crowded row condenses its names by whole eighths of a rem to share one line, as a
	 * sign-maker would to fit the panel, never below 1.125rem and never by scaling with the
	 * width. Each name carries 1.75rem of gap and arrow, and 1.25rem stands between names.
	 * The steps are Ruby on Rails's, the one crowded row (its names: 7.456, 9.759 and
	 * 7.496em at 650): one line at a size needs 24.711em × the size + 7.75rem, so 1.5rem
	 * from 45.2rem, down to 1.125rem from 35.85rem. Below that its first two names (17.215em
	 * + 4.75rem) share the first of two lines, 1.5rem from 30.85rem down to 1.125rem from
	 * 24.35rem; below that each name takes a line at full size. Recompute these if the row's
	 * names change.
	 */
	.crowded .person {
		gap: 0.625rem;
	}

	@container (width < 45.2rem) {
		.crowded .person {
			font-size: 1.375rem;
		}
	}

	@container (width < 42.1rem) {
		.crowded .person {
			font-size: 1.25rem;
		}
	}

	@container (width < 39rem) {
		.crowded .person {
			font-size: 1.125rem;
		}
	}

	@container (width < 35.85rem) {
		.crowded .person {
			font-size: 1.5rem;
		}
	}

	@container (width < 30.85rem) {
		.crowded .person {
			font-size: 1.375rem;
		}
	}

	@container (width < 28.7rem) {
		.crowded .person {
			font-size: 1.25rem;
		}
	}

	@container (width < 26.5rem) {
		.crowded .person {
			font-size: 1.125rem;
		}
	}

	@container (width < 24.35rem) {
		.crowded .person {
			font-size: var(--name-full);
		}
	}

	/* The board's width decides how many lines Ruby on Rails takes (the badge column is
	   19.9rem with its gap): the height budget counts each extra line. */
	@container (width < 56rem) {
		.frame {
			--wrap: 3.125rem;
		}
	}

	@container (width < 44.5rem) {
		.frame {
			--wrap: 6.25rem;
		}
	}

	/* Too narrow for the widest badge (18.3rem) beside a name: each badge stands above its
	   names. */
	@container (width < 37rem) {
		.board {
			grid-template-columns: 1fr;
		}

		.row {
			justify-items: start;
			row-gap: 0.5rem;
			padding-block: 0.75rem;
		}

		/* Names start on the board's edge, so their cells open only to the right, and the
		   name steps inside on hover and focus, as rows do. */
		.person {
			margin-inline: 0 -0.625rem;
			padding-inline: 0 0.625rem;
		}

		.person:focus-visible .person-name,
		.person:active .person-name {
			translate: 0.375rem 0;
		}

		@media (hover: hover) {
			.person:hover .person-name {
				translate: 0.375rem 0;
			}
		}

		/* The badges keep one shared width, the widest label's, so they still read as one
		   line's badges. */
		.badge {
			width: min(100%, var(--badge-text) + 1.25em + 1.25rem + 1.5rem);
		}
	}

	/* Under the laptop top bar the budget counts the bar's height too. */
	@media (orientation: landscape) and (min-width: 1200px) {
		.friends {
			--bar: 3.125rem;
		}
	}

	/* Portrait, narrow or short: the tile stands beside the legend at a phone's scale, names
	   get 44px cells and do not condense. The page scrolls as a phone page does; the height
	   budget is off. */
	@media (orientation: portrait), (max-width: 506px), (max-height: 506px) {
		.friends {
			--edge: 1.25rem;
			--tile-gap: 1rem;
			--badge: 2.75rem;
			--badge-size: 1.25rem;
			--name-full: 1.375rem;
		}

		/* A phone's names never condense: each keeps 1.375rem and wraps to its own line. */
		.crowded .person {
			font-size: var(--name-full);
		}

		.frame {
			--short: 0rem;
			--tile: clamp(3.5rem, 13cqi, 5rem);
			padding-top: 1.5rem;
		}

		.head {
			align-items: center;
		}

		.title {
			padding-top: 0;
		}

		.board {
			margin-top: 1.25rem;
		}
	}

	/* The arrows point out of the site: the tile's arrow arrives along its diagonal, and
	   pointing at a name leans it, and its field's badge arrow, the way they point. */
	@media (prefers-reduced-motion: no-preference) {
		.tile-arrow {
			animation: push-out 0.9s 0.15s var(--ease-out) backwards;
		}

		@keyframes push-out {
			from {
				translate: -9% 9%;
			}
		}

		.tile-arrow,
		.badge-arrow,
		.person-arrow {
			transition: translate 0.3s var(--ease-out);
		}

		/* Leaning on focus or press everywhere, on hover only where the device can hover,
		   as the names invert, so a tapped name doesn't leave its arrows leaning. */
		.friends:has(.person:focus-visible, .person:active) .tile-arrow {
			translate: 6% -6%;
		}

		.row:has(.person:focus-visible, .person:active) .badge-arrow,
		.person:focus-visible .person-arrow,
		.person:active .person-arrow {
			translate: 8% -8%;
		}

		@media (hover: hover) {
			.friends:has(.person:hover) .tile-arrow {
				translate: 6% -6%;
			}

			.row:has(.person:hover) .badge-arrow,
			.person:hover .person-arrow {
				translate: 8% -8%;
			}
		}
	}
</style>
