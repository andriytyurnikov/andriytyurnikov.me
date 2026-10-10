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

	// Set widths in em (Inter Tight), as "font-size per unit of room" factors for CSS. Each
	// name's `em` is its width at 650. A row of several names fits them to one line, or
	// failing that its first half to the first of two lines.
	const fit = (/** @type {number} */ em) => (0.99 / em).toFixed(4);
	const fitStyle = [
		`--fit-title: ${fit(6.692)}`, // "Friends in Craft", 700, -0.02em
		`--badge-text: ${Math.max(...fields.map((field) => field.em))}em` // widest badge label, 700
	].join('; ');
	const width = (/** @type {{ em: number }[]} */ people) =>
		people.reduce((sum, person) => sum + person.em, 0);
	const lineStyle = (/** @type {{ em: number }[]} */ people) => {
		const half = Math.ceil(people.length / 2);
		return [
			`--names: ${people.length}`,
			`--fit-line: ${fit(width(people))}`,
			`--half: ${half}`,
			`--fit-half: ${fit(width(people.slice(0, half)))}`
		].join('; ');
	};
</script>

<div class="friends ui-sign" style={fitStyle}>
	<div class="frame">
		<header class="head">
			<span class="tile" aria-hidden="true">
				<svg class="tile-arrow" viewBox="0 0 100 100"><path d={OUT_ARROW} /></svg>
			</span>
			<h1 class="title">Friends in Craft</h1>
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
					<ul
						class="people"
						class:crowded={field.people.length > 1}
						style={lineStyle(field.people)}
					>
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
		--name-min: 1.125rem;
		--bar: 0rem;

		container-type: inline-size;
		flex: 1;
		/* The left inset clears a landscape notch; on the right the rail already does. */
		padding: 0 max(var(--edge), (100% - 80rem) / 2) 3rem
			max(var(--edge), env(safe-area-inset-left), (100% - 80rem) / 2);
		font-weight: 700;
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

	.title,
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

	.title {
		padding-top: 1.375rem;
		font-size: min(5.5rem, var(--room) * var(--fit-title));
		letter-spacing: -0.02em;
		white-space: nowrap;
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

	.person:hover,
	.person:focus-visible {
		background: var(--paint);
		color: var(--enamel);
		outline: none;
	}

	.person:focus-visible {
		outline: var(--rule) solid var(--enamel);
		outline-offset: -0.25rem;
	}

	/*
	 * A crowded row condenses its names to share one line, as a sign-maker would to fit the
	 * panel, but never below --name-min. Each name carries 1.75rem of gap and arrow, and
	 * 1.25rem stands between names. Ruby on Rails needs 36rem for one line at 1.125rem;
	 * below that it fits its first half to the first of two lines, and below 24.5rem (two
	 * names at 1.125rem) each name takes a line at full size.
	 */
	.crowded .person {
		gap: 0.625rem;
		font-size: clamp(
			var(--name-min),
			(100cqi - var(--names) * 1.75rem - (var(--names) - 1) * 1.25rem) * var(--fit-line),
			var(--name-full)
		);
	}

	@container (width < 36rem) {
		.crowded .person {
			font-size: clamp(
				var(--name-min),
				(100cqi - var(--half) * 1.75rem - (var(--half) - 1) * 1.25rem) * var(--fit-half),
				var(--name-full)
			);
		}
	}

	@container (width < 24.5rem) {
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

		.person:hover .person-name,
		.person:focus-visible .person-name {
			translate: 0.375rem 0;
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
			--name-min: 1.375rem;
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

		.friends:has(.person:hover, .person:focus-visible) .tile-arrow {
			translate: 6% -6%;
		}

		.row:has(.person:hover, .person:focus-visible) .badge-arrow,
		.person:hover .person-arrow,
		.person:focus-visible .person-arrow {
			translate: 8% -8%;
		}
	}
</style>
