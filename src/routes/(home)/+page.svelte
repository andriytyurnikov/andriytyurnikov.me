<script>
	import { asset, resolve } from '$app/paths';
	import { OUT_ARROW, SIGN_ARROW } from '#lib/sign/arrows.js';
	import { linkAttrs, opensTab, rowArrow } from '#lib/sign/links.js';
	import CopyCell from '#lib/sign/CopyCell.svelte';

	// Letter heights follow the site's angular model: rem tracks visual angle across device
	// tiers, and 1° ≈ 2.4rem (see breakpoints.root.rem.css). Headings are set at 4rem, as a
	// sign standard fixes its legend height, and step down only when their words would
	// overrun the column.
	const HEADING_MAX_REM = 4;

	// The stack as facts, the names About uses (PRODUCT.md: the work sought is full-stack).
	const STACK = ['Rails', 'Node.js', 'SvelteKit', 'PostgreSQL'];

	// Each way to reach him is named by its medium; the address itself is one copy away.
	const reach = [
		{
			label: 'Email',
			href: 'mailto:Andriy.Tyurnikov@gmail.com',
			copy: { text: 'Andriy.Tyurnikov@gmail.com', what: 'email address' },
			class: 'u-email'
		},
		{
			label: 'Telegram',
			href: 'https://t.me/AndriyTyurnikov/',
			copy: { text: 'https://t.me/AndriyTyurnikov/', what: 'Telegram link' },
			class: 'u-url',
			rel: 'me'
		},
		{
			label: 'GitHub',
			href: 'https://github.com/andriytyurnikov',
			copy: { text: 'https://github.com/andriytyurnikov', what: 'GitHub link' },
			class: 'u-url',
			rel: 'me'
		},
		{
			label: 'LinkedIn',
			href: 'https://www.linkedin.com/in/andriy-tyurnikov-05672176/',
			copy: {
				text: 'https://www.linkedin.com/in/andriy-tyurnikov-05672176/',
				what: 'LinkedIn link'
			},
			class: 'u-url',
			rel: 'me'
		},
		{
			label: 'Twitter/X',
			href: 'https://x.com/AndriyTyurnikov',
			copy: { text: 'https://x.com/AndriyTyurnikov', what: 'Twitter/X link' },
			class: 'u-url',
			rel: 'me'
		}
	];

	/** Rows whose address was just copied: their label reads "Copied" while the check shows.
	 * @type {Record<string, boolean>} */
	let copied = $state({});

	// The Garage is one destination here, as a sign names a concourse, not its gates: what
	// is inside is listed at the Garage itself.
	const garage = [{ label: 'Research, in progress', href: resolve('garage') }];

	// Set widths in em (Inter Tight), turned into "font-size per unit of room" factors so
	// CSS can size each line to the width it has.
	const fit = (/** @type {number} */ em) => (0.99 / em).toFixed(4);
	const FIT = {
		'--fit-reach': fit(4.361), // "Reach me", -0.02em
		'--fit-work': fit(4.681), // "My garage", -0.02em
		'--fit-garage-label': fit(9.715), // "Research, in progress", 650, -0.005em
		'--fit-reach-label': fit(4.224), // "Telegram", 650, -0.005em
		'--fit-offer': fit(27.838) // name, gap and offer on one line, the dash's zone included
	};
	const fitStyle = Object.entries(FIT)
		.map(([name, value]) => `${name}: ${value}`)
		.join('; ');

	const EASE_IN = 'cubic-bezier(0.5, 0, 0.75, 0)';
	const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)'; // --ease-out

	/**
	 * Pointing at a link in a direction, or reaching one from the keyboard, sends its tile
	 * arrow on, only ever forward: it leaves through the tile's far edge (--exit, set in CSS)
	 * and arrives again from behind (--enter) to rest. Nothing interrupts it. A link reached
	 * while it plays (or while the arrival itself still runs) queues one more play, however
	 * many links that was.
	 * @param {HTMLElement} direction
	 */
	function arrowPlays(direction) {
		const arrow = /** @type {SVGSVGElement} */ (direction.querySelector('.sign-arrow'));
		const still = matchMedia('(prefers-reduced-motion: reduce)');
		let again = false;

		const play = () => {
			if (still.matches) return;
			if (arrow.getAnimations().some((animation) => animation.playState === 'running')) {
				again = true;
				return;
			}
			const style = getComputedStyle(arrow);
			const run = arrow.animate(
				[
					{ translate: '0 0', easing: EASE_IN },
					{ translate: style.getPropertyValue('--exit'), offset: 0.25 },
					{ translate: style.getPropertyValue('--enter'), offset: 0.25, easing: EASE_OUT },
					{ translate: '0 0' }
				],
				1200
			);
			run.onfinish = next;
		};

		const next = () => {
			if (!again) return;
			again = false;
			play();
		};

		const linkOf = (/** @type {EventTarget | null} */ node) =>
			node instanceof Element && direction.contains(node) ? node.closest('a') : null;

		/** @param {PointerEvent} event Only entering a link counts, not moving inside one. */
		const over = (event) => {
			const link = linkOf(event.target);
			if (link && link !== linkOf(event.relatedTarget)) play();
		};
		/** @param {FocusEvent} event */
		const focus = (event) => {
			if (linkOf(event.target)?.matches(':focus-visible')) play();
		};

		arrow.addEventListener('animationend', next); // the arrival, a CSS animation
		direction.addEventListener('pointerover', over);
		direction.addEventListener('focusin', focus);
		return () => {
			arrow.removeEventListener('animationend', next);
			direction.removeEventListener('pointerover', over);
			direction.removeEventListener('focusin', focus);
		};
	}
</script>

<svelte:head>
	<!-- The browser's own bar takes the panel's enamel. -->
	<meta name="theme-color" content="#080808" />
	<link
		rel="preload"
		href={asset('fonts/inter-tight-latin.woff2')}
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
</svelte:head>

<!-- The tile arrows: Reach me leaves the site (↗), My garage stays on it (→). -->
{#snippet signArrow(/** @type {boolean} */ out)}
	<svg class={['sign-arrow', out && 'sign-arrow--out']} viewBox="0 0 100 100" aria-hidden="true">
		<path d={out ? OUT_ARROW : SIGN_ARROW} />
	</svg>
{/snippet}

<!-- Each tile is a larger pointer target for its direction's first row (Email; the Garage).
     The row is the named link, so the keyboard and screen readers skip the tile. -->
{#snippet tile(/** @type {string} */ href, /** @type {boolean} */ out)}
	<a class="tile" {href} {...linkAttrs(href)} tabindex="-1" aria-hidden="true"
		>{@render signArrow(out)}</a
	>
{/snippet}

<!-- Every link says where it goes (the Leaving Rule): → stays on the site, ↗ leaves it. -->
{#snippet newTab(/** @type {string} */ href)}
	{#if opensTab(href)}<span class="sr-only">(opens in a new tab)</span>{/if}
{/snippet}

<!-- Just after a copy a row reads "Copied"; the link keeps its name for screen readers, which
     hear the copy from the cell's status line. -->
{#snippet label(/** @type {string} */ name, /** @type {boolean | undefined} */ done)}
	{#if done}<span aria-hidden="true">Copied</span><span class="sr-only">{name}</span
		>{:else}{name}{/if}
{/snippet}

{#snippet rows(items)}
	<ul class="rows">
		{#each items as item (item.href)}
			<li>
				<a
					class={['row', item.class, item.copy && 'row--copy']}
					href={item.href}
					{...linkAttrs(item.href, item.rel)}
				>
					<span class="row-label">{@render label(item.label, copied[item.href])}</span>
					{@render newTab(item.href)}
					<svg class="row-arrow" viewBox="0 0 24 24" aria-hidden="true">
						<path d={rowArrow(item.href)} />
					</svg>
				</a>
				{#if item.copy}<CopyCell {...item.copy} bind:copied={copied[item.href]} />{/if}
			</li>
		{/each}
	</ul>
{/snippet}

<div class="sign ui-sign h-card" style="--heading-max: {HEADING_MAX_REM}rem; {fitStyle}">
	<!-- Who, what and where in one line at the name's size, then the stack as facts. Short of
	     room the offer drops under the name, then splits at its dash; a run's part that starts
	     a line drops its separator. -->
	<header class="band">
		<div class="offer">
			<h1 class="name p-name">Andriy Tyurnikov</h1>
			<div class="run run--offer">
				<p class="parts">
					<span class="part p-job-title">Full-stack product developer</span>
					<span class="part part--dash"
						><span class="p-locality">Kyiv</span>, <span class="p-country-name">Ukraine</span></span
					>
				</p>
			</div>
		</div>
		<div class="run run--facts">
			<ul class="parts" aria-label="Stack">
				{#each STACK as item (item)}<li class="part part--dot">{item}</li>{/each}
			</ul>
		</div>
	</header>

	<main class="directions">
		<section class="direction direction--reach" aria-labelledby="reach-me" {@attach arrowPlays}>
			{@render tile(reach[0].href, true)}
			<h2 id="reach-me" class="heading heading--reach">Reach me</h2>
			{@render rows(reach)}
		</section>

		<section class="direction direction--work" aria-labelledby="my-garage" {@attach arrowPlays}>
			{@render tile(garage[0].href, false)}
			<h2 id="my-garage" class="heading heading--work">My garage</h2>
			{@render rows(garage)}
		</section>
	</main>
</div>

<style>
	/*
	 * A wayfinding sign: one enamel panel, white lettering in one grotesque, white arrow
	 * tiles and thin white rules. Nothing else. Every size is in rem, so the sign keeps its
	 * visual angle across device tiers; the rem itself is set per tier in home.css, and the
	 * sign's paints, face and rule come from .ui-sign there.
	 */
	.sign {
		--edge: 1.875rem;
		--gutter: 2rem;
		--row: 3.25rem;
		--tile-gap: 1rem;
		--step: 1.08;

		/*
		 * Height budget. At full spacing the panel stands 41rem. On a shorter screen the
		 * shortfall is taken back in order: the panel's bottom margin; the tiles, down to
		 * 6.5rem; the spacing between bands; row pitch, down to 2.5rem; and last the tiles
		 * again, down to 5rem. With all of it spent the panel stands 29.5rem, and below that
		 * the compact sign takes over. Each stage starts where the one before it ends.
		 */
		--need: 41rem;
		--tile-give-a: 2.75rem;
		--rows-give: 3.75rem;
		--tile-give-b: 1.5rem;
		--short: max(0rem, var(--need) - 100dvh);
		--give-bottom: min(var(--short), 1.5625rem);
		--give-tile-a: clamp(0rem, var(--short) - 1.5625rem, var(--tile-give-a));
		--give-space: clamp(0rem, var(--short) - 1.5625rem - var(--tile-give-a), 2rem);
		--give-rows: clamp(0rem, var(--short) - 3.5625rem - var(--tile-give-a), var(--rows-give));
		--give-tile-b: clamp(
			0rem,
			var(--short) - 3.5625rem - var(--tile-give-a) - var(--rows-give),
			var(--tile-give-b)
		);
		--tile: calc(9.25rem - var(--give-tile-a) - var(--give-tile-b));

		display: grid;
		grid-template-rows: auto 1fr;
		min-height: 100dvh;
		/* Edge to edge, but past 80rem the lettering stays together in the middle of the panel. */
		padding-top: max(1.25rem, env(safe-area-inset-top));
		padding-bottom: calc(1.875rem - var(--give-bottom) + env(safe-area-inset-bottom));
		padding-inline: max(var(--edge), env(safe-area-inset-left), (100% - 80rem) / 2)
			max(var(--edge), env(safe-area-inset-right), (100% - 80rem) / 2);
		font-weight: 650;
	}

	/* Trim every line box to cap height and baseline, so rules and gaps measure from ink. */
	.name,
	.part,
	.heading,
	.row-label {
		text-box: trim-both cap alphabetic;
	}

	/* Station band: the offer run, then the facts run, a rule beneath. */
	.band {
		display: grid;
		row-gap: 0.75rem;
		container-type: inline-size;
		padding-bottom: 0.875rem;
		border-bottom: var(--rule) solid var(--paint);
	}

	/*
	 * A run of parts that wraps between parts. Every part keeps a leading zone (--zone) for
	 * its separator; the parts are pulled one zone to the left and the run clips that strip,
	 * so a part that starts a line, first or wrapped, never shows its separator.
	 */
	.run {
		overflow-x: clip;
	}

	.parts {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		row-gap: 0.5rem;
		margin-left: calc(var(--zone) * -1);
	}

	.parts > * {
		padding-left: var(--zone);
	}

	.part--dash::before,
	.part--dot::before {
		display: inline-block;
		width: var(--zone);
		margin-left: calc(var(--zone) * -1);
		text-align: center;
	}

	.part--dash::before {
		content: '—' / '';
	}

	.part--dot::before {
		content: '·' / '';
	}

	/* The name, then the offer at its size and lighter: role and place, kept together until
	   the offer alone is too wide for a line. Its zone holds a spaced em dash. */
	.offer {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.5rem 0.5em;
		font-size: 1.375rem;
		font-weight: 500;
	}

	.name {
		font-weight: 700;
		letter-spacing: -0.01em;
	}

	.run--offer {
		--zone: 1.45em;
		min-width: 0;
	}

	/* The facts, a step down, between spaced middle dots. */
	.run--facts {
		--zone: 0.75em;
		font-size: 1.125rem;
		font-weight: 500;
	}

	/* Two directions. On the panel they share tile, heading and row tracks, so rows start level. */
	.directions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		grid-template-rows: auto auto 1fr;
		column-gap: var(--gutter);
		padding: calc(2rem - var(--give-space) / 2) 0 calc(1rem - var(--give-space) / 4);
		container-type: inline-size;
	}

	.direction {
		display: grid;
		grid-row: span 3;
		grid-template-rows: subgrid;
		align-items: start;
		min-width: 0;
		--column: calc((100cqi - var(--gutter)) / 2);
		--heading-room: var(--column);
		--work-size: min(var(--heading-max), var(--heading-room) * var(--fit-work));
	}

	/* The tile clips its arrow, so a replayed arrow can leave through one edge and return
	   through the other. */
	.tile {
		display: grid;
		place-items: center;
		width: var(--tile);
		aspect-ratio: 1;
		overflow: hidden;
		background: var(--paint);
		color: var(--enamel);
	}

	/* Each arrow arrives from behind (--push), the way it points. A replay sends it out
	   through the far edge (--exit) and back in from behind (--enter). */
	.sign-arrow {
		--push: -9% 0;
		--exit: 100% 0;
		--enter: -100% 0;
		width: 100%;
		height: 100%;
		fill: currentColor;
	}

	/* Reach me leaves the site, so its tile carries the heavy up-right arrow (the Leaving Rule). */
	.sign-arrow--out {
		--push: -9% 9%;
		--exit: 100% -100%;
		--enter: -100% 100%;
		fill: none;
		stroke: currentColor;
		stroke-width: 13;
		stroke-linejoin: miter;
	}

	/* The heading track keeps a 4rem legend's cap height, so rows hold their line whatever size the legends step to. */
	.heading {
		min-height: calc(var(--heading-max) * 0.7275);
		margin-top: 1rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		white-space: nowrap;
	}

	/* Two legends on one panel differ by at most one size step. */
	.heading--work {
		font-size: var(--work-size);
	}

	.heading--reach {
		font-size: min(
			var(--heading-max),
			var(--heading-room) * var(--fit-reach),
			var(--work-size) * var(--step)
		);
	}

	/* Destination rows */
	.rows {
		--row-height: calc(var(--row) - var(--give-rows) / 5 - var(--rule));
		--copy-gap: 1rem;
		--copy-size: var(--row-height);
		--copy-end: calc(1.625rem + var(--copy-gap));

		margin-top: calc(1.71875rem - var(--give-space) / 4);
		border-bottom: var(--rule) solid var(--paint);
	}

	/* Each stop is one panel: its link fills it, and a copy cell, where there is one, lies
	   over the link just before the arrow. */
	.rows li {
		display: grid;
		border-top: var(--rule) solid var(--paint);
	}

	.row {
		grid-area: 1 / 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		height: var(--row-height);
		/* Row labels share one size, the largest at which every label fits its room: the
		   Garage row's beside its arrow, a reach row's beside its copy cell and arrow. */
		font-size: min(
			1.5rem,
			(var(--column) - 2.625rem) * var(--fit-garage-label),
			(var(--column) - 2.625rem - var(--row-height) - var(--copy-gap)) * var(--fit-reach-label)
		);
		font-weight: 650;
		letter-spacing: -0.005em;
		text-decoration: none;
		color: inherit;
	}

	.row-label {
		min-width: 0;
		overflow-wrap: anywhere;
		translate: var(--inset, 0rem) 0;
	}

	/* A label never runs under its row's copy cell (CopyCell, a square as tall as the row). */
	.row--copy .row-label {
		margin-right: calc(var(--copy-size) + var(--copy-gap));
	}

	.row-arrow {
		flex: none;
		width: 1.625rem;
		height: 1.625rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 3;
		translate: calc(var(--inset, 0rem) * -1) 0;
	}

	/*
	 * Compact sign, for portrait screens and phones held sideways: each tile stands beside
	 * its legend, Reach me's before it and the Garage's on the side it points, as on a
	 * directional sign, and the directions stack in portrait. It takes over where the panel
	 * can't fit even with its budget spent: 29.5rem, written out in each tier's px, since
	 * media queries don't read the tier rem. Its tiles don't give, and its rows keep a
	 * 2.75rem pitch: 44px under a thumb.
	 */
	@media (orientation: portrait),
		(max-height: 506px),
		(min-width: 507px) and (max-width: 1199px) and (max-height: 590px),
		(min-width: 1200px) and (max-width: 1536px) and (max-height: 708px),
		(min-width: 1537px) and (max-width: 2048px) and (max-height: 826px),
		(min-width: 2049px) and (max-height: 944px) {
		.sign {
			--need: 31.1rem;
			--tile-give-a: 0rem;
			--rows-give: 2.5rem;
			--tile-give-b: 0rem;
		}

		/* Spare height stays below the sign, never between its directions. */
		.directions {
			grid-template-rows: none;
			align-content: start;
			row-gap: 2.75rem;
		}

		.direction {
			grid-row: auto;
			grid-template-rows: none;
			grid-template-columns: auto 1fr;
			column-gap: var(--tile-gap);
			align-items: center;
			align-content: start;
			--tile: clamp(3.5rem, var(--column) * 0.13, 5rem);
			--heading-room: calc(var(--column) - var(--tile) - var(--tile-gap));
		}

		.direction--work {
			grid-template-columns: 1fr auto;
		}

		.direction--work .tile {
			grid-area: 1 / 2;
		}

		.direction--work .heading {
			grid-area: 1 / 1;
		}

		.heading {
			min-height: 0;
			margin-top: 0;
		}

		.rows {
			grid-column: 1 / -1;
			margin-top: calc(1.5rem - var(--give-space) / 4);
		}
	}

	/* Portrait scrolls as a phone page does; its spacing never gives way. */
	@media (orientation: portrait) {
		.sign {
			--need: 0rem;
		}

		.directions {
			grid-template-columns: 1fr;
		}

		.direction {
			--column: 100cqi;
		}
	}

	/* Phone-sized screens: a narrower margin. */
	@media (max-width: 506px), (max-height: 506px) {
		.sign {
			--edge: 1.25rem;
		}
	}

	/* A phone held sideways has no height left for the facts once its rows are at 44px,
	   so the band keeps only the offer there, on one line, set no larger than fits;
	   turned upright, the phone shows the facts and lets the offer wrap. */
	@media (orientation: landscape) and (max-height: 506px) {
		.sign {
			--need: 29.5rem;
		}

		.offer {
			font-size: min(1.375rem, 100cqi * var(--fit-offer));
		}

		.run--facts {
			display: none;
		}
	}

	/*
	 * Hover and focus invert to a white panel, flush with the rules: the sign's one
	 * interactive state. The whole stop inverts when its link or its copy cell is pointed
	 * at or focused; the copy cell itself then inverts back, an enamel square in the white
	 * panel. Pointing at a tile inverts its direction's first row, the place it also leads. At rest the label and arrow sit on the rule's edges; on the white panel they
	 * step inside it (--inset). Pointing at a destination also replays its direction's
	 * arrow (arrowPlays, in the script). Touch screens invert only while pressed, so a
	 * tapped row isn't left inverted (a sticky hover) on returning from the page it opened.
	 */
	.rows li {
		transition:
			background-color 0.12s ease-out,
			color 0.12s ease-out;
	}

	/* The copy cell is its own component, so its states are matched globally here. */
	.rows li:has(:global(:focus-visible), :global(:active)),
	.tile:active ~ .rows li:first-child {
		--inset: 0.375rem;
		background: var(--paint);
		color: var(--enamel);
	}

	.row:focus-visible {
		outline: none;
	}

	@media (hover: hover) {
		.rows li:hover,
		.tile:hover ~ .rows li:first-child {
			--inset: 0.375rem;
			background: var(--paint);
			color: var(--enamel);
		}
	}

	/* Movement only for those who haven't asked for less; the inversions above stay. */
	@media (prefers-reduced-motion: no-preference) {
		/* Once, on arrival: each arrow pushes out the way it points. Pointing at a link sends
		   it on again from the script (arrowPlays), which reads --exit and --enter from here. */
		.sign-arrow {
			animation: push-out 0.9s 0.15s var(--ease-out) backwards;
		}

		@keyframes push-out {
			from {
				translate: var(--push);
			}
		}

		.row-label,
		.row-arrow {
			transition: translate 0.3s var(--ease-out);
		}
	}
</style>
