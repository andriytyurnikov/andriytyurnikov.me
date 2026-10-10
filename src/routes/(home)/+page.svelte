<script>
	import { asset, resolve } from '$app/paths';

	// Letter heights follow the site's angular model: rem tracks visual angle across device
	// tiers, and 1° ≈ 2.4rem (see breakpoints.root.rem.css). Headings are set at 4rem, as a
	// sign standard fixes its legend height, and step down only when their words would
	// overrun the column. The corner note reads the size actually set.
	const HEADING_MAX_REM = 4;
	const CAP_HEIGHT_EM = 0.7275; // Inter Tight: capHeight 1490 / unitsPerEm 2048
	const REM_PER_DEGREE = 2.4;

	/** @type {HTMLElement | undefined} */
	let heading = $state();
	let headingRem = $state(HEADING_MAX_REM);
	const capDegrees = $derived(((headingRem * CAP_HEIGHT_EM) / REM_PER_DEGREE).toFixed(1));

	$effect(() => {
		if (!heading) return;
		const el = heading;
		const measure = () => {
			const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
			headingRem = parseFloat(getComputedStyle(el).fontSize) / rem;
		};
		const observer = new ResizeObserver(measure);
		observer.observe(el);
		return () => observer.disconnect();
	});

	const reach = [
		{
			label: 'Andriy.Tyurnikov@gmail.com',
			href: 'mailto:Andriy.Tyurnikov@gmail.com',
			class: 'u-email'
		},
		{
			label: 'Telegram @AndriyTyurnikov',
			href: 'https://t.me/AndriyTyurnikov/',
			class: 'u-url',
			rel: 'me'
		}
	];

	const work = [
		{ label: 'Field of View Map', href: resolve('garage/fov-map') },
		{ label: 'Ergonomic Typography', href: resolve('garage/ergonomic-typography') },
		{ label: 'NoMoreTopHamburger', href: resolve('garage/no-more-top-hamburger') },
		{ label: 'Mobile-first Layouts', href: resolve('garage/mobile-first-layouts') },
		{ label: 'Glowing Ice', href: resolve('garage/glowing-ice') }
	];

	// Set widths in em (Inter Tight), turned into "font-size per unit of room" factors so
	// CSS can size each line to the width it has. The email is the longest row label.
	const fit = (/** @type {number} */ em) => (0.99 / em).toFixed(4);
	const FIT = {
		'--fit-reach': fit(4.361), // "Reach me", -0.02em
		'--fit-work': fit(8.713), // "The work — Garage", -0.02em
		'--fit-label': fit(13.347) // "Andriy.Tyurnikov@gmail.com", 650, -0.005em
	};
	const fitStyle = Object.entries(FIT)
		.map(([name, value]) => `${name}: ${value}`)
		.join('; ');

	const foot = [
		{ label: 'GitHub', href: 'https://github.com/andriytyurnikov', class: 'u-url', rel: 'me' },
		{
			label: 'LinkedIn',
			href: 'https://www.linkedin.com/in/andriy-tyurnikov-05672176/',
			class: 'u-url',
			rel: 'me'
		},
		{ label: 'About', href: resolve('about') },
		{ label: 'Friends', href: resolve('friends') }
	];
</script>

<svelte:head>
	<link
		rel="preload"
		href={asset('fonts/inter-tight-latin.woff2')}
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
</svelte:head>

{#snippet signArrow()}
	<svg class="sign-arrow" viewBox="0 0 100 100" aria-hidden="true">
		<path d="M13 42H63L37 16H57L91 50L57 84H37L63 58H13Z" />
	</svg>
{/snippet}

{#snippet rowArrow()}
	<svg class="row-arrow" viewBox="0 0 24 24" aria-hidden="true">
		<path d="M1 12H21.5M12.5 3L21.5 12L12.5 21" />
	</svg>
{/snippet}

{#snippet rows(items)}
	<ul class="rows">
		{#each items as item (item.href)}
			<li>
				<a class={['row', item.class]} href={item.href} rel={item.rel}>
					<span class="row-label">{item.label}</span>
					{@render rowArrow()}
				</a>
			</li>
		{/each}
	</ul>
{/snippet}

<div class="sign h-card" style="--heading-max: {HEADING_MAX_REM}rem; {fitStyle}">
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
		<section class="direction direction--reach" aria-labelledby="reach-me">
			<div class="tile tile--left" aria-hidden="true">{@render signArrow()}</div>
			<h2 id="reach-me" class="heading heading--reach" bind:this={heading}>Reach me</h2>
			{@render rows(reach)}
		</section>

		<section class="direction direction--work" aria-labelledby="the-work">
			<a class="tile" href={resolve('garage')} aria-label="Open the Garage">{@render signArrow()}</a
			>
			<h2 id="the-work" class="heading heading--work">The work — Garage</h2>
			{@render rows(work)}
		</section>
	</main>

	<footer class="foot">
		<ul class="foot-links">
			{#each foot as item (item.href)}
				<li><a class={item.class} href={item.href} rel={item.rel}>{item.label}</a></li>
			{/each}
		</ul>
		<p class="note">cap height ≈{capDegrees}° at your viewing distance</p>
	</footer>
</div>

<style>
	/* Inter Tight, self-hosted (SIL OFL, static/fonts/InterTight-OFL.txt): Google's latin subset, plus ≈. */
	@font-face {
		font-family: 'Inter Tight';
		font-weight: 500 700;
		font-display: swap;
		src: url('/fonts/inter-tight-latin.woff2') format('woff2');
		unicode-range:
			U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329,
			U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
	}

	@font-face {
		font-family: 'Inter Tight';
		font-weight: 500 700;
		font-display: swap;
		src: url('/fonts/inter-tight-approx.woff2') format('woff2');
		unicode-range: U+2248;
	}

	/*
	 * Until it arrives: Arial-metric faces scaled to 94.5%, at which every nowrap legend and
	 * label set in them is no wider than in Inter Tight, so a fallback frame can't overrun.
	 */
	@font-face {
		font-family: 'Inter Tight Fallback';
		font-weight: 400 599;
		src: local('Arial'), local('ArialMT'), local('Helvetica'), local('Liberation Sans');
		size-adjust: 94.5%;
	}

	@font-face {
		font-family: 'Inter Tight Fallback';
		font-weight: 600 900;
		src:
			local('Arial Bold'), local('Arial-BoldMT'), local('Helvetica Bold'), local('Helvetica-Bold'),
			local('Liberation Sans Bold'), local('LiberationSans-Bold');
		size-adjust: 94.5%;
	}

	/*
	 * A wayfinding sign: one enamel panel, white lettering in one grotesque, white arrow
	 * tiles and thin white rules. Nothing else. Every size is in rem, so the sign keeps its
	 * visual angle across device tiers; the rem itself is set per tier in home.css.
	 */
	.sign {
		--enamel: #080808;
		--paint: #f6f6f6;
		--rule: 0.125rem;
		--edge: 1.875rem;
		--gutter: 2rem;
		--row: 3.25rem;
		--tile-gap: 1rem;
		--step: 1.08;

		/*
		 * Height budget. At full spacing the panel stands 42.6rem. On a shorter screen the
		 * shortfall is taken back in order: the foot's bottom margin; the tiles, down to 6.5rem;
		 * the spacing between bands; row pitch, down to 2.5rem; and last the tiles again, down
		 * to 5rem. With all of it spent the panel stands 31rem, and below that the compact sign
		 * takes over. Each stage starts where the one before it ends.
		 */
		--need: 42.6rem;
		--tile-give-a: 2.75rem;
		--rows-give: 3.75rem;
		--tile-give-b: 1.5rem;
		--short: max(0rem, var(--need) - 100dvh);
		--give-foot: min(var(--short), 1.5625rem);
		--give-tile-a: clamp(0rem, var(--short) - 1.5625rem, var(--tile-give-a));
		--give-space: clamp(0rem, var(--short) - 1.5625rem - var(--tile-give-a), 2rem);
		--give-rows: clamp(0rem, var(--short) - 3.5625rem - var(--tile-give-a), var(--rows-give));
		--give-tile-b: clamp(
			0rem,
			var(--short) - 3.5625rem - var(--tile-give-a) - var(--rows-give),
			var(--tile-give-b)
		);
		--tile: calc(9.25rem - var(--give-tile-a) - var(--give-tile-b));
		--ease-out: cubic-bezier(0.16, 1, 0.3, 1);

		color-scheme: dark;
		display: grid;
		grid-template-rows: auto 1fr auto;
		min-height: 100dvh;
		/* Edge to edge, but past 80rem the lettering stays together in the middle of the panel. */
		padding-top: max(1.25rem, env(safe-area-inset-top));
		padding-inline: max(var(--edge), env(safe-area-inset-left), (100% - 80rem) / 2)
			max(var(--edge), env(safe-area-inset-right), (100% - 80rem) / 2);
		background: var(--enamel);
		color: var(--paint);
		font-family: 'Inter Tight', 'Inter Tight Fallback', sans-serif;
		font-weight: 650;
		line-height: 1;
		-webkit-font-smoothing: antialiased;
	}

	:global(html:has(.sign)) {
		background: #080808;
	}

	.sign ::selection {
		background: var(--paint);
		color: var(--enamel);
	}

	/* Trim every line box to cap height and baseline, so rules and gaps measure from ink. */
	.name,
	.offer,
	.heading,
	.row-label,
	.foot-links a,
	.note {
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

	/* Fewer destinations on this side: a more generous row pitch. */
	.direction--reach {
		--row: 3.5625rem;
	}

	.tile {
		display: grid;
		place-items: center;
		width: var(--tile);
		aspect-ratio: 1;
		background: var(--paint);
		color: var(--enamel);
	}

	/* --dir is the way an arrow points: -1 left, 1 right. */
	.sign-arrow {
		--dir: 1;
		width: 100%;
		height: 100%;
		fill: currentColor;
	}

	.tile--left .sign-arrow {
		--dir: -1;
		scale: -1 1;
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
		margin-top: calc(1.71875rem - var(--give-space) / 4);
		border-bottom: var(--rule) solid var(--paint);
	}

	.rows li {
		border-top: var(--rule) solid var(--paint);
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		height: calc(var(--row) - var(--give-rows) / 5 - var(--rule));
		/* Row labels share one size: the largest at which the email fits beside its arrow. */
		font-size: min(1.5rem, (var(--column) - 2.625rem) * var(--fit-label));
		font-weight: 650;
		letter-spacing: -0.005em;
		text-decoration: none;
		color: inherit;
	}

	.row-label {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.row-arrow {
		flex: none;
		width: 1.625rem;
		height: 1.625rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 3;
	}

	/* Foot strip */
	.foot {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: last baseline;
		gap: 1rem var(--gutter);
		padding: 1.4375rem 0 calc(2.8125rem - var(--give-foot) + env(safe-area-inset-bottom));
		border-top: var(--rule) solid var(--paint);
	}

	.foot-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.625rem;
		margin: 0;
	}

	.foot-links a {
		display: block;
		margin: -0.5rem;
		padding: 0.5rem;
		font-size: 0.9375rem;
		font-weight: 600;
		text-decoration: none;
		color: inherit;
	}

	.note {
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: -0.015em;
	}

	/*
	 * Compact sign, for portrait screens and phones held sideways: each tile stands beside
	 * its legend on the side it points, as on a directional sign, and the directions stack
	 * in portrait.
	 */
	/*
	 * The compact sign takes over where the panel can't fit even with its budget spent:
	 * 31rem, written out in each tier's px, since media queries don't read the tier rem.
	 * Its tiles don't give, and its rows keep a 2.75rem pitch: 44px under a thumb.
	 */
	@media (orientation: portrait),
		(max-height: 506px),
		(min-width: 507px) and (max-width: 1199px) and (max-height: 620px),
		(min-width: 1200px) and (max-width: 1536px) and (max-height: 744px),
		(min-width: 1537px) and (max-width: 2048px) and (max-height: 868px),
		(min-width: 2049px) and (max-height: 992px) {
		.sign {
			--need: 33rem;
			--tile-give-a: 0rem;
			--rows-give: 2.5rem;
			--tile-give-b: 0rem;
		}

		.directions {
			grid-template-rows: none;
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

	/* Phone-sized screens: a narrower margin. Touch: foot links get a full-height target. */
	@media (max-width: 506px), (max-height: 506px) {
		.sign {
			--edge: 1.25rem;
		}
	}

	@media (pointer: coarse) {
		.foot-links a {
			margin-block: -1.0625rem;
			padding-block: 1.0625rem;
		}
	}

	/*
	 * Hover and focus invert to a white panel, flush with the rules: the sign's one
	 * interactive state. Pointing at a destination also leans its direction's arrow the way
	 * it points (see the motion block below).
	 */
	.row,
	.foot-links a {
		transition:
			background-color 0.12s ease-out,
			color 0.12s ease-out;
	}

	.row:hover,
	.row:focus-visible,
	.foot-links a:hover,
	.foot-links a:focus-visible {
		background: var(--paint);
		color: var(--enamel);
		outline: none;
	}

	/* At rest the label and arrow sit on the rule's edges; on the white panel they step inside it. */
	.row:hover .row-label,
	.row:focus-visible .row-label {
		translate: 0.375rem 0;
	}

	.row:hover .row-arrow,
	.row:focus-visible .row-arrow {
		translate: -0.375rem 0;
	}

	a.tile:focus-visible {
		outline: var(--rule) solid var(--paint);
		outline-offset: 0.375rem;
	}

	/* Movement only for those who haven't asked for less; the inversions above stay. */
	@media (prefers-reduced-motion: no-preference) {
		/* Once, on arrival: both arrows push out from the middle of the sign, away from each other. */
		.sign-arrow {
			animation: push-out 0.9s 0.15s var(--ease-out) backwards;
		}

		@keyframes push-out {
			from {
				translate: calc(var(--dir) * -9%) 0;
			}
		}

		.sign-arrow,
		.row-label,
		.row-arrow {
			transition: translate 0.3s var(--ease-out);
		}

		a.tile:hover .sign-arrow,
		a.tile:focus-visible .sign-arrow,
		.direction:has(.row:hover, .row:focus-visible) .sign-arrow {
			translate: calc(var(--dir) * 7%) 0;
		}
	}
</style>
