<script>
	import { resolve } from '$app/paths';
	import Code from './Code.svelte';
	import Fields from './Fields.svelte';
	import { BACK, CUSTOM, LAYOUT, NESTED, RULES } from './samples.js';

	const PROPS = [
		{
			name: 'rules',
			type: 'Rule[]',
			about: 'The rules, in order. Without any, pages swap at once.'
		},
		{
			name: 'scope',
			type: 'string',
			about: "For an instance in a deeper layout: that layout's route id.",
			href: resolve('garage/glowing-ice/scope')
		},
		{
			name: 'scroll',
			type: 'boolean',
			about: 'Each page scrolls on its own stage, and back and forward return to where it was.',
			href: resolve('garage/glowing-ice/scroll')
		},
		{
			name: 'debug',
			type: 'boolean',
			about: 'Logs each navigation, its route ids and the rule it matched.'
		},
		{ name: 'children', type: 'Snippet', about: "The layout's children." }
	];
</script>

{#snippet arrow()}
	<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true">
		<path d="M4 12H19M13 6L19 12L13 18" />
	</svg>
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
				<a class="action action--deep" href={resolve('garage/glowing-ice/demo')}>
					See it move{@render arrow()}
				</a>
				<a class="action" href={resolve('garage/glowing-ice/rules')}>
					Rules, by example{@render arrow()}
				</a>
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
				<a href={resolve('garage/glowing-ice/rules')}>Rules</a> takes one app's rules apart, a condition
				at a time, with a matcher to try them on.
			</p>

			<h2>Nested layouts</h2>
			<p>
				A layout further down can run its own Glowing Ice with its own rules. Give it
				<code>scope</code>, the route id of its layout, and the instances above leave every
				navigation inside that layout to it, so the layout's own chrome stays put while its pages
				pass.
			</p>
			<Code file="src/routes/docs/+layout.svelte" code={NESTED} />
			<p>
				This site nests four, down to the demo. <a href={resolve('garage/glowing-ice/scope')}>
					Scope
				</a> maps them, and shows which one plays which navigation.
			</p>

			<h2>Pages that scroll</h2>
			<p>
				While two pages pass, they share the screen; when the document scrolls, they share its
				scroll too, and the page you leave jumps. With <code>scroll</code>, each page scrolls on a
				stage of its own: the old one leaves from where you were, the new one starts at its top, and
				back and forward return each to where it was.
				<a href={resolve('garage/glowing-ice/scroll')}>Scroll</a> shows the difference side by side.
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
				A swipe back or forward on a phone or a trackpad is often animated by the browser itself,
				which slides the pages for you. Glowing Ice doesn't play the move a second time: after such
				a swipe the page swaps at once, as it does for less motion, and the rules' hooks still run.
			</p>
			<p>
				When route ids are not enough, a rule can test the navigation itself with <code>when</code>:
				the demo's five forms of ice share one route, and slide left or right by comparing their
				order.
			</p>

			<h2 id="your-own">Bring your own transition</h2>
			<p>
				A rule plays any Svelte transition: <code>fade</code>, <code>fly</code>, <code>scale</code>,
				<code>blur</code>, <code>slide</code>, or one of your own. These pages thaw in with this
				one:
			</p>
			<Code file="transitions.js" code={CUSTOM} />
			<p>
				A transition may also return a function, which Svelte calls a moment later, once both pages
				are on the stage. The demo's forms of ice grow out of their tiles that way: the function
				finds the tile in the page being left, and starts from it.
			</p>
			<p>
				Measure what is on screen, not only where it is. A tile scrolled off the field, or a plate
				the page was read past, is still in the layout, but there is nothing to see there to grow
				from. The demo's transition grows from a tile while any of it is in sight, and lands on what
				shows of it; the plate needs half, as what is in sight of it is what shrinks. Otherwise it
				thaws. Asked to with <code>reveal: true</code>, it scrolls the page coming in to its end
				first; never the page going out, which is on screen.
			</p>
			<p>
				Then match what is drawn, not only the boxes. A plate that runs the length of a long page is
				mostly out of sight, so it is what is in sight of it that shrinks onto the tile. And a
				picture that covers its box is framed by that box: a tall plate shows its drawing larger
				than a wide tile shows the same one. The demo's transition reframes the plate's picture as
				the tile's at the small end, in <code>tick</code>, which Svelte calls from the same
				animation as <code>css</code>, so the drawing lands where the tile's is and doesn't jump. It
				also holds the tile still till the page has landed. A transition measures once, and a hover
				can move the tile after that: going back, the field returns under a pointer that rested
				where the tile is, and the tile's zoom would play under the shrinking page.
			</p>

			<h2>Props</h2>
			<Fields fields={PROPS} />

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
