<script>
	import { resolve } from '$app/paths';
	import Code from './Code.svelte';
	import { BACK, CUSTOM, LAYOUT, NESTED, RULES, WHEN } from './samples.js';
</script>

{#snippet arrow()}
	<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"
		><path d="M4 12H19M13 6L19 12L13 18" /></svg
	>
{/snippet}

<div class="guide">
	<header class="hero">
		<div class="gi-measure">
			<h1 class="hero-title">Glowing Ice</h1>
			<p class="gi-lead hero-lead">
				Page transitions for SvelteKit, chosen by rules. The page you leave and the page you reach
				share the screen for one transition, and your rules say which one plays.
			</p>
			<p class="actions">
				<a class="action action--deep" href={resolve('garage/glowing-ice/demo/1')}
					>See it move{@render arrow()}</a
				>
				<a class="action" href={resolve('garage/glowing-ice/rules')}
					>Rules and props{@render arrow()}</a
				>
			</p>
		</div>
	</header>

	<article class="gi-page">
		<div class="gi-measure gi-prose">
			<h2>Wrap a layout</h2>
			<p>
				Put <code>GlowingIce</code> around a layout's children. Whenever a navigation changes the page
				under that layout, the old page and the new one pass on a shared stage.
			</p>
			<Code file="src/routes/+layout.svelte" code={LAYOUT} />
			<p>
				Then list your rules. A rule names the navigations it is for and the transition to play.
				They are tried in order and the first that matches wins; a rule with no conditions matches
				anything, so it goes last, as a fallback. A navigation no rule matches swaps the page at
				once.
			</p>
			<Code file="src/routes/transitionRules.js" code={RULES} />
			<p>
				Every field a rule can have is on <a href={resolve('garage/glowing-ice/rules')}
					>Rules and props</a
				>.
			</p>

			<h2>Nest it in deeper layouts</h2>
			<p>
				A layout further down can run its own Glowing Ice with its own rules. Give it
				<code>scope</code>, the route id of the layout it sits in, and the instances above leave
				every navigation inside that layout to it: one navigation is animated once, by the deepest
				Glowing Ice whose layout stays on screen. Everything the layout draws around its children
				stays put.
			</p>
			<Code file="src/routes/docs/+layout.svelte" code={NESTED} />
			<p>
				These docs are built this way. The site's navbar shell has a Glowing Ice of its own, and
				this layout nests another, so the bar with Guide, Rules and Demo holds still while the pages
				under it thaw in.
			</p>
			<p>
				With <code>scroll</code>, each page scrolls on its own stage: the page you leave keeps its
				place while it goes, and the page you reach starts at its top.
			</p>

			<h2>Back and forward</h2>
			<p>
				The browser's back and forward buttons are <code>'popstate'</code> navigations, and a rule
				can ask for one by <code>direction</code>: <code>'back'</code> for the back button,
				<code>'forward'</code> for everything else. A pair of rules plays a passage one way going forward
				and the other way coming back.
			</p>
			<Code code={BACK} />
			<p>
				When route ids are not enough, a rule can test the navigation itself with <code>when</code>.
				It gets where the navigation leaves and where it arrives, params and URLs included, so one
				dynamic route can still tell its pages apart. The demo's steps share one route, and slide
				left or right by comparing their numbers:
			</p>
			<Code code={WHEN} />

			<h2>Bring your own transition</h2>
			<p>
				A rule plays any Svelte transition: <code>fade</code>, <code>fly</code>, <code>scale</code>,
				<code>blur</code>, <code>slide</code>, or one of your own. These pages thaw in with this
				one:
			</p>
			<Code file="transitions.js" code={CUSTOM} />

			<h2>Accessibility</h2>
			<ul>
				<li>
					When the visitor asks for less motion (<code>prefers-reduced-motion: reduce</code>), pages
					swap at once. The rules' hooks still run.
				</li>
				<li>
					The page on its way out is inert while it goes, so it can't be clicked or focused by
					mistake.
				</li>
				<li>
					Focus and announcements stay SvelteKit's: after a navigation, focus returns to the top of
					the document and the new title is announced.
				</li>
			</ul>

			<h2>Status</h2>
			<p>
				Research, in progress. Glowing Ice is not on npm yet: it is two files,
				<code>GlowingIce.svelte</code> and <code>rules.js</code>, written for SvelteKit 3 and Svelte
				5. It does not use the View Transitions API yet.
			</p>
		</div>
	</article>
</div>

<style>
	/* The hero: the ice itself, washed with the ground so the ink stays clear, its lower
	   corner cut like the panels. */
	.hero {
		container-type: inline-size;
		padding: 3rem var(--gi-edge) 2.75rem;
		background:
			linear-gradient(
				color-mix(in oklab, var(--gi-ground) 72%, transparent),
				color-mix(in oklab, var(--gi-ground) 30%, transparent)
			),
			url('/images/glowing-ice.webp') center / cover;
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 2rem), calc(100% - 2rem) 100%, 0 100%);
	}

	.hero-title {
		font-size: 2.75rem;
		font-stretch: 125%;
		font-weight: 700;
		letter-spacing: -0.025em;
		line-height: 1;
	}

	.hero-lead {
		max-width: 34rem;
		color: var(--gi-ink);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		align-items: center;
		margin-top: 1.75rem;
	}

	.action {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 3rem;
		color: var(--gi-ink);
		font-size: 1rem;
		font-stretch: 112.5%;
		font-weight: 650;
		line-height: 1;
		text-decoration: none;
	}

	.action--deep {
		padding-inline: 1.25rem 1.125rem;
		background: var(--gi-deep);
		color: var(--gi-deep-ink);
		clip-path: polygon(0 0, calc(100% - 0.625rem) 0, 100% 0.625rem, 100% 100%, 0 100%);
		transition: background-color 0.15s ease-out;
	}

	.action--deep:hover {
		background: #0c3d4b;
	}

	.action--deep:focus-visible {
		outline-offset: -0.3125rem;
		outline-color: var(--gi-glow);
		/* On the deep panel the glow is the ring with contrast. */
	}

	.arrow {
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.25;
		stroke-linecap: square;
		transition: translate 0.2s cubic-bezier(0.16, 1, 0.3, 1);
	}

	.action:hover .arrow {
		translate: 0.1875rem 0;
	}

	.gi-page {
		padding-top: 0.75rem;
	}

	@container (min-width: 34rem) {
		.hero-title {
			font-size: 3.75rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.arrow {
			transition: none;
		}
	}
</style>
