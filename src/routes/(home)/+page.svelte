<script>
	import { asset, resolve } from '$app/paths';
	import { OUT_ARROW, SIGN_ARROW } from '#lib/sign/arrows.js';
	import { linkAttrs, opensTab, rowArrow } from '#lib/sign/links.js';

	// Letter heights follow the site's angular model: rem tracks visual angle across device
	// tiers, and 1° ≈ 2.4rem (see breakpoints.root.rem.css). Headings are set at 4rem, as a
	// sign standard fixes its legend height, and step down only when their words would
	// overrun the column.
	const HEADING_MAX_REM = 4;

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
		}
	];

	// Copy and copied, drawn in the row arrows' 24 box and weight.
	const COPY_GLYPH = 'M8.5 8.5H20.5V20.5H8.5Z M15.5 3.5H3.5V15.5';
	const COPIED_GLYPH = 'M3.5 12.5L9.5 18.5L20.5 6.5';

	/** The copied row's href, shown with a check for a moment, and what was said about it. */
	let copied = $state('');
	let status = $state('');
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let copiedTimer;

	/** @param {{ href: string, copy: { text: string, what: string } }} item */
	async function copy(item) {
		try {
			await navigator.clipboard.writeText(item.copy.text);
			copied = item.href;
			status = `Copied the ${item.copy.what}`;
		} catch {
			copied = '';
			status = `Couldn't copy the ${item.copy.what}`;
		}
		clearTimeout(copiedTimer);
		copiedTimer = setTimeout(() => {
			copied = '';
			status = '';
		}, 1600);
	}

	const work = [
		{ label: 'Field of View Map', href: resolve('garage/fov-map') },
		{ label: 'Ergonomic Typography', href: resolve('garage/ergonomic-typography') },
		{ label: 'NoMoreTopHamburger', href: resolve('garage/no-more-top-hamburger') },
		{ label: 'Mobile-first Layouts', href: resolve('garage/mobile-first-layouts') },
		{ label: 'Glowing Ice', href: resolve('garage/glowing-ice') }
	];

	// Set widths in em (Inter Tight), turned into "font-size per unit of room" factors so
	// CSS can size each line to the width it has.
	const fit = (/** @type {number} */ em) => (0.99 / em).toFixed(4);
	const FIT = {
		'--fit-reach': fit(4.361), // "Reach me", -0.02em
		'--fit-work': fit(4.681), // "My garage", -0.02em
		'--fit-work-label': fit(10.479), // "Ergonomic Typography", 650, -0.005em
		'--fit-reach-label': fit(4.224) // "Telegram", 650, -0.005em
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

<!-- The tile arrows: Reach me leaves the site (↗), the work stays on it (→). -->
{#snippet signArrow(/** @type {boolean} */ out)}
	<svg class={['sign-arrow', out && 'sign-arrow--out']} viewBox="0 0 100 100" aria-hidden="true">
		<path d={out ? OUT_ARROW : SIGN_ARROW} />
	</svg>
{/snippet}

<!-- Every link says where it goes (the Leaving Rule): → stays on the site, ↗ leaves it. -->
{#snippet newTab(/** @type {string} */ href)}
	{#if opensTab(href)}<span class="sr-only">(opens in a new tab)</span>{/if}
{/snippet}

{#snippet rows(items)}
	<ul class="rows">
		{#each items as item (item.href)}
			<li>
				<a class={['row', item.class]} href={item.href} {...linkAttrs(item.href, item.rel)}>
					<span class="row-label">{item.label}</span>
					{@render newTab(item.href)}
					<svg class="row-arrow" viewBox="0 0 24 24" aria-hidden="true">
						<path d={rowArrow(item.href)} />
					</svg>
				</a>
				{#if item.copy}
					<button
						class="copy"
						type="button"
						aria-label="Copy the {item.copy.what}"
						onclick={() => copy(item)}
					>
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<path d={copied === item.href ? COPIED_GLYPH : COPY_GLYPH} />
						</svg>
					</button>
				{/if}
			</li>
		{/each}
	</ul>
{/snippet}

<div class="sign ui-sign h-card" style="--heading-max: {HEADING_MAX_REM}rem; {fitStyle}">
	<header class="band">
		<h1 class="name p-name">Andriy Tyurnikov</h1>
		<p class="offer">
			<span class="p-job-title">Full-stack product developer</span>&nbsp;—
			<span class="place"
				><span class="p-locality">Kyiv</span>, <span class="p-country-name">Ukraine</span></span
			>
		</p>
	</header>

	<main class="directions">
		<section class="direction direction--reach" aria-labelledby="reach-me" {@attach arrowPlays}>
			<div class="tile" aria-hidden="true">{@render signArrow(true)}</div>
			<h2 id="reach-me" class="heading heading--reach">Reach me</h2>
			{@render rows(reach)}
			<p class="sr-only" role="status">{status}</p>
		</section>

		<section class="direction direction--work" aria-labelledby="my-garage" {@attach arrowPlays}>
			<a class="tile" href={resolve('garage')} aria-label="Open my garage"
				>{@render signArrow(false)}</a
			>
			<h2 id="my-garage" class="heading heading--work">My garage</h2>
			{@render rows(work)}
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
		 * Height budget. At full spacing the panel stands 39.4rem. On a shorter screen the
		 * shortfall is taken back in order: the panel's bottom margin; the tiles, down to
		 * 6.5rem; the spacing between bands; row pitch, down to 2.5rem; and last the tiles
		 * again, down to 5rem. With all of it spent the panel stands 28rem, and below that the
		 * compact sign takes over. Each stage starts where the one before it ends.
		 */
		--need: 39.4rem;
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
	.offer,
	.heading,
	.row-label {
		text-box: trim-both cap alphabetic;
	}

	/* Station band */
	.band {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: last baseline;
		gap: 0.5rem var(--gutter);
		padding-bottom: 0.875rem;
		border-bottom: var(--rule) solid var(--paint);
	}

	.name {
		font-size: 1.375rem;
		font-weight: 700;
		letter-spacing: -0.01em;
	}

	.offer {
		font-size: 1.125rem;
		font-weight: 600;
		line-height: 1.3;
	}

	/* On a narrow band the offer breaks after the dash, never inside the place. */
	.place {
		white-space: nowrap;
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

		margin-top: calc(1.71875rem - var(--give-space) / 4);
		border-bottom: var(--rule) solid var(--paint);
	}

	/* Each stop is one panel: its link fills it, and a copy cell, where there is one, lies
	   over the link just before the arrow. */
	.rows li {
		display: grid;
		border-top: var(--rule) solid var(--paint);
	}

	.row,
	.copy {
		grid-area: 1 / 1;
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		height: var(--row-height);
		/* Row labels share one size, the largest at which every label fits its room: a work
		   row's beside its arrow, a reach row's beside its copy cell and arrow. */
		font-size: min(
			1.5rem,
			(var(--column) - 2.625rem) * var(--fit-work-label),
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

	/* A label never runs under its row's copy cell. */
	.row:has(+ .copy) .row-label {
		margin-right: calc(var(--row-height) + var(--copy-gap));
	}

	/* The copy cell: a square as tall as the row, flush with its rules. */
	.copy {
		justify-self: end;
		display: grid;
		place-items: center;
		width: var(--row-height);
		height: var(--row-height);
		margin-right: calc(1.625rem + var(--copy-gap));
		color: inherit;
		cursor: pointer;
	}

	/* The glyph's stroke matches the row arrow's (0.2rem). */
	.copy svg {
		width: 1.5rem;
		height: 1.5rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 3.25;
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
	 * can't fit even with its budget spent: 28rem, written out in each tier's px, since
	 * media queries don't read the tier rem. Its tiles don't give, and its rows keep a
	 * 2.75rem pitch: 44px under a thumb.
	 */
	@media (orientation: portrait),
		(max-height: 506px),
		(min-width: 507px) and (max-width: 1199px) and (max-height: 560px),
		(min-width: 1200px) and (max-width: 1536px) and (max-height: 672px),
		(min-width: 1537px) and (max-width: 2048px) and (max-height: 784px),
		(min-width: 2049px) and (max-height: 896px) {
		.sign {
			--need: 29.5rem;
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

	/*
	 * Hover and focus invert to a white panel, flush with the rules: the sign's one
	 * interactive state. The whole stop inverts when its link or its copy cell is pointed
	 * at or focused; the copy cell itself then inverts back, an enamel square in the white
	 * panel. At rest the label and arrow sit on the rule's edges; on the white panel they
	 * step inside it (--inset). Pointing at a destination also replays its direction's
	 * arrow (arrowPlays, in the script). Touch screens invert only while pressed, so a
	 * tapped row isn't left inverted (a sticky hover) on returning from the page it opened.
	 */
	.rows li,
	.copy {
		transition:
			background-color 0.12s ease-out,
			color 0.12s ease-out;
	}

	.rows li:has(:focus-visible, :active) {
		--inset: 0.375rem;
		background: var(--paint);
		color: var(--enamel);
	}

	.copy:focus-visible,
	.copy:active {
		background: var(--enamel);
		color: var(--paint);
	}

	.row:focus-visible,
	.copy:focus-visible {
		outline: none;
	}

	@media (hover: hover) {
		.rows li:hover {
			--inset: 0.375rem;
			background: var(--paint);
			color: var(--enamel);
		}

		.copy:hover {
			background: var(--enamel);
			color: var(--paint);
		}
	}

	a.tile:focus-visible {
		outline: var(--rule) solid var(--paint);
		outline-offset: 0.375rem;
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
