<script>
	import { resolve } from '$app/paths';
	import { linkAttrs, opensTab, rowArrow } from '#lib/sign/links.js';
	import CopyCell from '#lib/sign/CopyCell.svelte';

	const stack = [
		'Heroku',
		'AWS',
		'Docker',
		'Rails',
		'Node.js',
		'SvelteKit',
		'Svelte',
		'React',
		'Bootstrap',
		'Tailwind',
		'Ruby',
		'JavaScript',
		'TypeScript',
		'MySQL',
		'PostgreSQL',
		'Redis',
		'ElasticSearch',
		'REST API',
		'GraphQL'
	];

	// The ways out, numbered as a station's exits. Ways to reach him are named by their medium;
	// the address itself is one copy away.
	const exits = [
		{
			label: 'Email',
			href: 'mailto:Andriy.Tyurnikov@gmail.com',
			copy: { text: 'Andriy.Tyurnikov@gmail.com', what: 'email address' }
		},
		{
			label: 'Telegram',
			href: 'https://t.me/AndriyTyurnikov/',
			copy: { text: 'https://t.me/AndriyTyurnikov/', what: 'Telegram link' }
		},
		{ label: 'My garage', href: resolve('garage') }
	];
</script>

<div class="about ui-sign">
	<h1 class="sr-only">About</h1>

	<p class="legend">Web enthusiast, generalist, tweaker.</p>
	<p class="interests">Interested in web, typography, interfaces, systems.</p>

	<section class="stack" aria-labelledby="stack-label">
		<h2 class="stack-label" id="stack-label">Stack</h2>
		<ul class="stack-list">
			{#each stack as item (item)}
				<li class="stack-item">{item}</li>
			{/each}
		</ul>
	</section>

	<nav class="exits" aria-label="Exits">
		<ol>
			{#each exits as exit, index (exit.href)}
				<li>
					<a class={['exit', exit.copy && 'exit--copy']} href={exit.href} {...linkAttrs(exit.href)}>
						<span class="exit-tile" aria-hidden="true"
							><span class="exit-figure">{index + 1}</span></span
						>
						<span class="exit-label">{exit.label}</span>
						{#if opensTab(exit.href)}<span class="sr-only">(opens in a new tab)</span>{/if}
						<svg class="exit-arrow" viewBox="0 0 24 24" aria-hidden="true"
							><path d={rowArrow(exit.href)} /></svg
						>
					</a>
					{#if exit.copy}<CopyCell {...exit.copy} />{/if}
				</li>
			{/each}
		</ol>
	</nav>
</div>

<style>
	/*
	 * About as a station exit board (DESIGN.md): the facts first, who he is, what interests
	 * him and the whole stack, then numbered ways out to work together.
	 */
	.about {
		--edge: 1.875rem;
		--exit-tile: 2.875rem;
		--exit-gap: 1.25rem;

		/*
		 * Height budget: the board stands 37.75rem to its closing rule plus air, under a top
		 * bar on laptops and up. On a shorter landscape screen it gives way in order, each
		 * stage starting where the previous one ends: (1) the space between the bands (up to
		 * 2.75rem); (2) the stack's pitch, 2.125rem down to 1.825rem; (3) the exits' pitch,
		 * 4rem down to 2.75rem, their tiles to 2.125rem; (4) the stack takes five columns
		 * instead of four. Past that the page scrolls. Lettering never shrinks to fit; an exit's
		 * figure is part of its tile and keeps its proportion to it.
		 */
		--bar: 0rem;
		--need: calc(var(--bar) + 37.75rem);
		--short: max(0rem, var(--need) - 100dvh);
		--give-space: min(var(--short), 2.75rem);
		--give-stack: clamp(0rem, var(--short) - 2.75rem, 1.5rem);
		--give-exits: clamp(0rem, var(--short) - 4.25rem, 3.75rem);
		/* Stage 4 narrows the columns by exactly what a fifth one needs (a step, not a slide). */
		--give-columns: max(0rem, min((100cqi + 2rem) / 20, (var(--short) - 8rem) * 1000));

		container-type: inline-size;
		flex: 1;
		/* The left inset clears a landscape notch; on the right the rail already does. Below
		   the board, the budget's air (but see room-below). */
		padding: calc(2.25rem - var(--give-space) * 0.3636) max(var(--edge), (100% - 80rem) / 2)
			1.125rem max(var(--edge), env(safe-area-inset-left), (100% - 80rem) / 2);
		font-weight: 700;
	}

	/*
	 * Room below the board, 3rem, only while the page scrolls: a scroll timeline runs only
	 * while its scroller overflows, so a board that fits never scrolls for empty space.
	 * Where scroll timelines are missing, the room is the budget's air.
	 */
	@supports (animation-timeline: scroll()) {
		.about {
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

	.legend,
	.interests,
	.stack-label,
	.stack-item,
	.exit-figure,
	.exit-label {
		text-box: trim-both cap alphabetic;
	}

	/*
	 * Type is set in fixed rem, never scaled to the width (DESIGN.md, the No Fluid Type
	 * Rule). The legend and the interests take the largest fixed size at which their line
	 * fits the board (the container, read in the tier rem), and below their smallest size
	 * they wrap, balanced. Thresholds are the measured line × the size, with a hair to
	 * spare: the legend 16.047em, the interests 23.051em.
	 */
	.legend {
		font-size: 2.25rem;
		letter-spacing: -0.02em;
		line-height: 1.05;
		text-wrap: balance;
	}

	.interests {
		margin-top: calc(1.6875rem - var(--give-space) * 0.2045);
		font-size: 1.25rem;
		letter-spacing: -0.01em;
		line-height: 1.2;
		text-wrap: balance;
	}

	@container (min-width: 34.95rem) {
		.interests {
			font-size: 1.5rem;
		}
	}

	@container (min-width: 40.55rem) {
		.legend {
			font-size: 2.5rem;
		}
	}

	@container (min-width: 40.8rem) {
		.interests {
			font-size: 1.75rem;
		}
	}

	@container (min-width: 46.6rem) {
		.interests {
			font-size: 2rem;
		}
	}

	@container (min-width: 48.65rem) {
		.legend {
			font-size: 3rem;
		}
	}

	@container (min-width: 56.75rem) {
		.legend {
			font-size: 3.5rem;
		}
	}

	@container (min-width: 64.85rem) {
		.legend {
			font-size: 4rem;
		}
	}

	/* Stack: the nineteen names in ruled columns, read down each column */
	.stack {
		margin-top: calc(1.875rem - var(--give-space) * 0.2273);
		padding-top: 0.8125rem;
		border-top: var(--rule) solid var(--paint);
	}

	.stack-label {
		font-size: 1.625rem;
	}

	/* Four columns at any width (five as the budget's last stage), two on a phone. */
	.stack-list {
		margin-top: 0.375rem;
		columns: calc((100cqi - 6rem) / 4 - 0.5rem - var(--give-columns));
		column-gap: 2rem;
	}

	@container (width < 30rem) {
		.stack-list {
			columns: calc((100cqi - 2rem) / 2 - 0.5rem);
		}
	}

	.stack-item {
		break-inside: avoid;
		padding: calc(0.6875rem - var(--give-stack) / 5) 0 0.5rem;
		border-bottom: var(--rule) solid var(--paint);
		font-size: 1.125rem;
		font-weight: 650;
	}

	/* Exits: numbered ruled rows. A way to reach him also carries a copy cell (CopyCell), a
	   square as tall as the row, just before its arrow. */
	.exits {
		--exit-give: calc(var(--give-exits) / 3);
		--exit-row: calc(var(--exit-tile) - var(--exit-give) + 1rem);
		--copy-size: var(--exit-row);
		--copy-end: calc(1.625rem + var(--exit-gap));

		margin-top: calc(1.6875rem - var(--give-space) * 0.2045);
		border-top: var(--rule) solid var(--paint);
	}

	.exits li {
		display: grid;
		border-bottom: var(--rule) solid var(--paint);
		transition:
			background-color 0.12s ease-out,
			color 0.12s ease-out;
	}

	.exit {
		grid-area: 1 / 1;
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		column-gap: var(--exit-gap);
		padding-block: calc(0.5rem - var(--exit-give) / 5);
		color: inherit;
		text-decoration: none;
	}

	.exit-tile {
		display: grid;
		place-items: center;
		--size: calc(var(--exit-tile) - var(--exit-give) * 3 / 5);

		width: var(--size);
		aspect-ratio: 1;
		background: var(--paint);
		color: var(--enamel);
		font-variant-numeric: tabular-nums;
		container-type: inline-size;
		translate: var(--inset, 0rem) 0;
	}

	/* The figure is set in fixed rem like all lettering, stepping with its tile as the
	   budget shrinks it: 2rem in a tile of 2.7rem or more (the comp's 2rem in 2.875rem),
	   1.75rem from 2.4rem, else 1.5rem. */
	.exit-figure {
		font-size: 1.5rem;
	}

	@container (min-width: 2.4rem) {
		.exit-figure {
			font-size: 1.75rem;
		}
	}

	@container (min-width: 2.7rem) {
		.exit-figure {
			font-size: 2rem;
		}
	}

	/*
	 * One fixed size for all three exits, 1.625rem, stepping down by eighths only on a board
	 * too narrow for the tightest, "Telegram" (4.316em) beside its tile, copy cell and arrow:
	 * 4.36 × the size + 12.125rem here, + 11.125rem in the phone layout below.
	 */
	.exit-label {
		font-size: 1.625rem;
		translate: var(--inset, 0rem) 0;
	}

	@container (max-width: 19.25rem) {
		.exit-label {
			font-size: 1.5rem;
		}
	}

	@container (max-width: 18.7rem) {
		.exit-label {
			font-size: 1.375rem;
		}
	}

	@container (max-width: 18.15rem) {
		.exit-label {
			font-size: 1.25rem;
		}
	}

	@container (max-width: 17.6rem) {
		.exit-label {
			font-size: 1.125rem;
		}
	}

	/* A label never runs under its row's copy cell. */
	.exit--copy .exit-label {
		margin-right: calc(var(--copy-size) + var(--exit-gap));
	}

	.exit-arrow {
		width: 1.625rem;
		height: 1.625rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 3;
		translate: calc(var(--inset, 0rem) * -1) 0;
	}

	/* Hover and focus: the sign's one state. The row inverts flush with the rules, whether its
	   link or its copy cell is pointed at or focused; the tile merges into the panel and its
	   numeral, the label and the arrow step inside it (--inset). Touch screens invert only
	   while pressed, so a tapped row isn't left inverted on returning. The copy cell is its
	   own component, so its states are matched globally here. */
	.exits li:has(:global(:focus-visible), :global(:active)) {
		--inset: 0.375rem;
		background: var(--paint);
		color: var(--enamel);
	}

	.exit:focus-visible {
		outline: none;
	}

	@media (hover: hover) {
		.exits li:hover {
			--inset: 0.375rem;
			background: var(--paint);
			color: var(--enamel);
		}
	}

	/* Under the laptop top bar the budget counts the bar's height too. */
	@media (orientation: landscape) and (min-width: 1200px) {
		.about {
			--bar: 3.125rem;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.exit-tile,
		.exit-label,
		.exit-arrow {
			transition: translate 0.3s var(--ease-out);
		}
	}

	/* Portrait, narrow or short: a phone's edge and 44px exit rows. The page scrolls as a
	   phone page does; the height budget is off. */
	@media (orientation: portrait), (max-width: 506px), (max-height: 506px) {
		.about {
			--short: 0rem;
			--edge: 1.25rem;
			--exit-tile: 2.75rem;
			--exit-gap: 1rem;
			padding-top: 1.5rem;
		}

		/* The phone layout's smaller tile and gaps leave each step 1rem more room. */
		@container (max-width: 19.25rem) {
			.exit-label {
				font-size: 1.625rem;
			}
		}

		@container (max-width: 18.25rem) {
			.exit-label {
				font-size: 1.5rem;
			}
		}

		@container (max-width: 17.7rem) {
			.exit-label {
				font-size: 1.375rem;
			}
		}

		@container (max-width: 17.15rem) {
			.exit-label {
				font-size: 1.25rem;
			}
		}

		@container (max-width: 16.6rem) {
			.exit-label {
				font-size: 1.125rem;
			}
		}
	}
</style>
