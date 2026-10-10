<script>
	import { resolve } from '$app/paths';
	import { linkAttrs, opensTab, rowArrow } from '#lib/sign/links.js';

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

	// The ways out, numbered as a station's exits.
	const exits = [
		{ label: 'Andriy.Tyurnikov@gmail.com', href: 'mailto:Andriy.Tyurnikov@gmail.com' },
		{ label: 'Telegram @AndriyTyurnikov', href: 'https://t.me/AndriyTyurnikov/' },
		{ label: 'The Garage', href: resolve('garage') }
	];

	// Set widths in em (Inter Tight), as "font-size per unit of room" factors for CSS.
	const fit = (/** @type {number} */ em) => (0.99 / em).toFixed(4);
	const fitStyle = [
		`--fit-legend: ${fit(16.047)}`, // "Web enthusiast, generalist, tweaker.", 700, -0.02em
		`--fit-interests: ${fit(23.051)}`, // "Interested in web, ...", 700, -0.01em
		`--fit-exit: ${fit(13.701)}` // the longest exit, the email address, 700
	].join('; ');
</script>

<div class="about ui-sign" style={fitStyle}>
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
					<a class="exit" href={exit.href} {...linkAttrs(exit.href)}>
						<span class="exit-tile" aria-hidden="true">{index + 1}</span>
						<!-- A break before "@" lets the address wrap on the narrowest phones. -->
						<span class="exit-label"
							>{#each exit.label.split('@') as part, i (i)}{#if i}<wbr />@{/if}{part}{/each}</span
						>
						{#if opensTab(exit.href)}<span class="sr-only">(opens in a new tab)</span>{/if}
						<svg class="exit-arrow" viewBox="0 0 24 24" aria-hidden="true"
							><path d={rowArrow(exit.href)} /></svg
						>
					</a>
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
		/* The left inset clears a landscape notch; on the right the rail already does. */
		padding: calc(2.25rem - var(--give-space) * 0.3636) max(var(--edge), (100% - 80rem) / 2) 3rem
			max(var(--edge), env(safe-area-inset-left), (100% - 80rem) / 2);
		font-weight: 700;
	}

	.legend,
	.interests,
	.stack-label,
	.stack-item,
	.exit-tile,
	.exit-label {
		text-box: trim-both cap alphabetic;
	}

	/* The legend fills the board's width up to 4rem; below 2.25rem it wraps instead. */
	.legend {
		font-size: max(2.25rem, min(4rem, 100cqi * var(--fit-legend)));
		letter-spacing: -0.02em;
		line-height: 1.05;
		text-wrap: balance;
	}

	.interests {
		margin-top: calc(1.6875rem - var(--give-space) * 0.2045);
		font-size: max(1.25rem, min(2rem, 100cqi * var(--fit-interests)));
		letter-spacing: -0.01em;
		line-height: 1.2;
		text-wrap: balance;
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

	/* Exits: numbered ruled rows */
	.exits {
		--exit-give: calc(var(--give-exits) / 3);
		--fit-room: calc(100cqi - var(--exit-tile) - 2 * var(--exit-gap) - 1.625rem);

		margin-top: calc(1.6875rem - var(--give-space) * 0.2045);
		border-top: var(--rule) solid var(--paint);
	}

	.exits li {
		border-bottom: var(--rule) solid var(--paint);
	}

	.exit {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		column-gap: var(--exit-gap);
		padding-block: calc(0.5rem - var(--exit-give) / 5);
		color: inherit;
		text-decoration: none;
		transition:
			background-color 0.12s ease-out,
			color 0.12s ease-out;
	}

	.exit-tile {
		display: grid;
		place-items: center;
		/* The figure keeps the comp's proportion to its tile (2rem in 2.875rem) at every
		   budget stage. */
		--size: calc(var(--exit-tile) - var(--exit-give) * 3 / 5);

		width: var(--size);
		aspect-ratio: 1;
		background: var(--paint);
		color: var(--enamel);
		font-size: calc(var(--size) * 0.6957);
		font-variant-numeric: tabular-nums;
	}

	/* One size for all three, set by the longest (the email address), never below 0.9375rem;
	   narrower than that, the address wraps before its "@". */
	.exit-label {
		font-size: max(0.9375rem, min(1.625rem, var(--fit-room) * var(--fit-exit)));
		line-height: 1.15;
		overflow-wrap: break-word;
	}

	.exit-arrow {
		width: 1.625rem;
		height: 1.625rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 3;
	}

	/* Hover and focus: the sign's one state. The row inverts flush with the rules; the tile
	   merges into the panel and its numeral, the label and the arrow step inside it. */
	.exit:hover,
	.exit:focus-visible {
		background: var(--paint);
		color: var(--enamel);
		outline: none;
	}

	.exit:hover .exit-tile,
	.exit:focus-visible .exit-tile,
	.exit:hover .exit-label,
	.exit:focus-visible .exit-label {
		translate: 0.375rem 0;
	}

	.exit:hover .exit-arrow,
	.exit:focus-visible .exit-arrow {
		translate: -0.375rem 0;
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
	}
</style>
