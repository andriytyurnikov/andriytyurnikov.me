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

	/** Exits whose address was just copied: their label reads "Copied" while the check shows;
	 * screen readers still hear the exit's name, and the copy from the cell's status line.
	 * @type {Record<string, boolean>} */
	let copied = $state({});

	// Set widths in em (Inter Tight), as "font-size per unit of room" factors for CSS.
	const fit = (/** @type {number} */ em) => (0.99 / em).toFixed(4);
	const fitStyle = [
		`--fit-legend: ${fit(16.047)}`, // "Web enthusiast, generalist, tweaker.", 700, -0.02em
		`--fit-interests: ${fit(23.051)}`, // "Interested in web, ...", 700, -0.01em
		`--fit-exit: ${fit(4.861)}`, // "My garage", the longest exit, 700
		`--fit-exit-copy: ${fit(4.316)}` // "Telegram", the longest with a copy cell, 700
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
					<a class={['exit', exit.copy && 'exit--copy']} href={exit.href} {...linkAttrs(exit.href)}>
						<span class="exit-tile" aria-hidden="true">{index + 1}</span>
						<span class="exit-label"
							>{#if copied[exit.href]}<span aria-hidden="true">Copied</span><span class="sr-only"
									>{exit.label}</span
								>{:else}{exit.label}{/if}</span
						>
						{#if opensTab(exit.href)}<span class="sr-only">(opens in a new tab)</span>{/if}
						<svg class="exit-arrow" viewBox="0 0 24 24" aria-hidden="true"
							><path d={rowArrow(exit.href)} /></svg
						>
					</a>
					{#if exit.copy}<CopyCell {...exit.copy} bind:copied={copied[exit.href]} />{/if}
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

	/* Exits: numbered ruled rows. A way to reach him also carries a copy cell (CopyCell), a
	   square as tall as the row, just before its arrow. */
	.exits {
		--exit-give: calc(var(--give-exits) / 3);
		--exit-row: calc(var(--exit-tile) - var(--exit-give) + 1rem);
		--fit-room: calc(100cqi - var(--exit-tile) - 2 * var(--exit-gap) - 1.625rem);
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
		/* The figure keeps the comp's proportion to its tile (2rem in 2.875rem) at every
		   budget stage. */
		--size: calc(var(--exit-tile) - var(--exit-give) * 3 / 5);

		width: var(--size);
		aspect-ratio: 1;
		background: var(--paint);
		color: var(--enamel);
		font-size: calc(var(--size) * 0.6957);
		font-variant-numeric: tabular-nums;
		translate: var(--inset, 0rem) 0;
	}

	/* One size for all three: the largest at which each fits its room, beside its arrow, or
	   beside its copy cell and arrow. */
	.exit-label {
		font-size: min(
			1.625rem,
			var(--fit-room) * var(--fit-exit),
			(var(--fit-room) - var(--copy-size) - var(--exit-gap)) * var(--fit-exit-copy)
		);
		translate: var(--inset, 0rem) 0;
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
	}
</style>
