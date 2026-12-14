<script>
	import { asset, resolve } from '$app/paths';
	import { page } from '$app/state';
	import GlowingIce from '#lib/glowing-ice/GlowingIce.svelte';
	import { sound } from '#lib/cuelume/sound.svelte.js';

	let { children } = $props();

	import transitionRules from './transitionRules';

	const destinations = [
		{ label: 'Home', href: resolve('/'), route: null },
		{ label: 'My garage', href: resolve('garage'), route: '/(home)/(navbar)/garage' },
		{ label: 'Friends', href: resolve('friends'), route: '/(home)/(navbar)/friends' },
		{ label: 'About', href: resolve('about'), route: '/(home)/(navbar)/about' }
	];

	/** The page itself is "page"; an article inside a section marks the section "true". */
	const current = (/** @type {string | null} */ route) => {
		const id = page.route.id;
		if (!route || !id) return undefined;
		if (id === route) return 'page';
		return id.startsWith(`${route}/`) ? 'true' : undefined;
	};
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

<div class="ui-shell shell">
	<!-- The bar keeps the shell's ergonomic placement: bottom in portrait (thumb reach), a
	     right rail on landscape handhelds, a top strip on laptops and larger. -->
	<nav class="ui-shell-navbar-slot ui-sign signbar" aria-label="Site">
		<ul class="signbar-list">
			{#each destinations as item (item.href)}
				<li>
					<a class="signbar-item" href={item.href} aria-current={current(item.route)}>
						{item.label}
					</a>
				</li>
			{/each}
			<!-- Not a destination but the site's one setting: interaction sounds, on until muted.
			     The label stays "Sound"; its state is a word after it (aria-pressed for screen
			     readers), never inversion, which already means "pointed at" and "you are here". -->
			<li class="signbar-setting">
				<button
					class="signbar-item sound"
					type="button"
					aria-pressed={sound.enabled}
					onclick={() => sound.toggle()}
				>
					<!-- one run of text, so it wraps like "My garage" and never splits into grid rows -->
					<span>
						Sound <span class="sound-state" aria-hidden="true">
							<span class="sound-on">on</span><span class="sound-off">off</span>
						</span>
					</span>
				</button>
			</li>
		</ul>
	</nav>

	<main class="ui-shell-main bg-black text-slate-200 flex flex-col flex-1">
		<!-- Pages inside the shell swap here, each on a stage that scrolls itself, so the
		     shell and its bar stay put. -->
		<GlowingIce rules={transitionRules} scope="/(home)/(navbar)" scroll>
			{@render children()}
		</GlowingIce>
	</main>
</div>

<style>
	/*
	 * The navbar in the sign world (DESIGN.md): Sign Paint labels on enamel behind a thin
	 * rule, the current destination as an inverted white cell. Placement comes from the
	 * shared ui-shell; the bar's own size is set here per placement.
	 */
	.shell {
		--ui-navbar-size: calc(4rem + env(safe-area-inset-bottom));
	}

	.signbar {
		padding-bottom: env(safe-area-inset-bottom);
	}

	.signbar-list {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 1fr;
		height: 4rem;
		margin-inline: 1.25rem;
		border-top: var(--rule) solid var(--paint);
	}

	/* A label too long for its cell ("My garage" on a narrow phone, or in the rail) breaks
	   onto two centred lines rather than touching the cell's edges. */
	.signbar-item {
		display: grid;
		place-items: center;
		height: 100%;
		padding-inline: 0.375rem;
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.1;
		text-align: center;
		text-wrap: balance;
		color: inherit;
		text-decoration: none;
		transition:
			background-color 0.12s ease-out,
			color 0.12s ease-out;
	}

	/* Touch screens invert only while pressed, so a tapped cell isn't left inverted. */
	.signbar-item[aria-current],
	.signbar-item:focus-visible,
	.signbar-item:active {
		background: var(--paint);
		color: var(--enamel);
		outline: none;
	}

	@media (hover: hover) {
		.signbar-item:hover {
			background: var(--paint);
			color: var(--enamel);
		}
	}

	/* Focus also inverts, and adds an enamel ring inside the cell: it stays visible on the
	   current cell and never reads as a second current page. */
	.signbar-item:focus-visible {
		outline: var(--rule) solid var(--enamel);
		outline-offset: -0.25rem;
	}

	/* The Sound cell: the state word after the label, at 500 so the label leads, on its own
	   line where cells are narrow (the bottom bar, the rail). <html data-sound="off"> (set
	   before the first paint by app.html) shows "off" instead of "on". */
	.sound {
		width: 100%;
	}

	.sound-state {
		font-weight: 500;
	}

	.sound-off,
	:global(html[data-sound='off']) .sound-on {
		display: none;
	}

	:global(html[data-sound='off']) .sound-off {
		display: inline;
	}

	/* The narrowest phones (under 360px wide) can't fit five cells at 1rem: the bar steps to
	   the rail's 0.875rem, the sign's floor. */
	@media (max-width: 359px) {
		.signbar-item {
			font-size: 0.875rem;
		}
	}

	/* Landscape handhelds: a rail on the right, destinations stacked from the bottom up. */
	@media (orientation: landscape) and (max-width: 1199px) {
		.shell {
			--ui-navbar-size: calc(4.5rem + env(safe-area-inset-right));
		}

		.signbar {
			padding-bottom: 0;
			padding-right: env(safe-area-inset-right);
		}

		.signbar-list {
			grid-auto-flow: row;
			align-content: end;
			width: 4.5rem;
			height: 100%;
			margin: 0;
			padding-block: 1.25rem;
			border-top: 0;
			border-left: var(--rule) solid var(--paint);
		}

		.signbar-item {
			height: 3.5rem;
			font-size: 0.875rem;
		}
	}

	/* Laptops and larger: a strip along the top, labels at reading size, the current one a
	   white cell standing on the rule. */
	@media (orientation: landscape) and (min-width: 1200px) {
		.shell {
			--ui-navbar-size: 3.125rem;
		}

		.signbar {
			padding: 0;
		}

		.signbar-list {
			display: flex;
			align-items: end;
			gap: 0.5rem;
			height: 3.125rem;
			margin-inline: max(1.875rem, (100% - 80rem) / 2);
			border-top: 0;
			border-bottom: var(--rule) solid var(--paint);
		}

		.signbar-item {
			height: 2.25rem;
			padding-inline: 0.75rem;
			font-size: 1.25rem;
			white-space: nowrap;
		}

		/* The first label's letters, not its cell, start on the page edge. */
		li:first-child .signbar-item {
			margin-left: -0.75rem;
		}

		/* The setting stands apart at the strip's far end, its letters ending on the page
		   edge, the speaker beside the label. */
		.signbar-setting {
			margin-left: auto;
		}

		.signbar-setting .signbar-item {
			width: auto;
			margin-right: -0.75rem;
		}
	}
</style>
