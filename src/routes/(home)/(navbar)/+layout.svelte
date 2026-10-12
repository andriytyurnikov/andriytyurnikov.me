<script>
	import { asset, resolve } from '$app/paths';
	import { page } from '$app/state';
	import GlowingIce from '#lib/glowing-ice/GlowingIce.svelte';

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
	}
</style>
