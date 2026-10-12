<script>
	import Code from '../Code.svelte';
	import { HOOKS } from '../samples.js';

	const RULE_FIELDS = [
		{
			name: 'withType',
			type: 'NavigationType | NavigationType[]',
			about: "How the navigation started: 'link', 'goto', 'popstate' (back or forward) or 'form'."
		},
		{
			name: 'direction',
			type: "'forward' | 'back'",
			about: "'back' for the browser's back button, 'forward' for everything else."
		},
		{
			name: 'fromRouteId',
			type: 'string | string[]',
			about:
				"Route ids it leaves, written as page.route.id writes them: '/blog/[slug]', '/(app)/settings'."
		},
		{ name: 'toRouteId', type: 'string | string[]', about: 'Route ids it arrives at.' },
		{
			name: 'when',
			type: '(passage) => boolean',
			about: 'Any other test, asked last. It gets the passage described below.'
		},
		{
			name: 'transition',
			type: '{ function, params? }',
			about:
				'A Svelte transition and its parameters, played both ways: the new page in, the old out.'
		},
		{
			name: 'intro',
			type: '{ function, params? }',
			about: "The new page's way in, instead of transition."
		},
		{
			name: 'outro',
			type: '{ function, params? }',
			about: "The old page's way out, instead of transition."
		},
		{
			name: 'onintrostart, onintroend',
			type: '(event) => void',
			about: 'Called as the new page starts and finishes coming in.'
		},
		{
			name: 'onoutrostart, onoutroend',
			type: '(event) => void',
			about: 'Called as the old page starts and finishes going out.'
		}
	];

	const PASSAGE_FIELDS = [
		{ name: 'type', type: 'NavigationType', about: 'As in withType.' },
		{ name: 'direction', type: "'forward' | 'back'", about: 'As in direction.' },
		{
			name: 'delta',
			type: 'number | undefined',
			about: 'For popstate: history entries moved; -1 is one back.'
		},
		{
			name: 'from, to',
			type: 'NavigationTarget | null',
			about: "SvelteKit's own: url, params and route.id. from is null for the first page."
		}
	];

	const PROPS = [
		{
			name: 'rules',
			type: 'Rule[]',
			about: 'The rules, in order. Without any, pages swap at once.'
		},
		{
			name: 'scope',
			type: 'string',
			about:
				'For a nested instance: the route id of the layout it sits in. The instances above leave navigations inside it to this one.'
		},
		{
			name: 'scroll',
			type: 'boolean',
			about:
				'Each page scrolls on its own stage: the old page keeps its place while it goes, the new one starts at its top. Use it where the layout, not the document, scrolls.'
		},
		{ name: 'debug', type: 'boolean', about: 'Logs each navigation and the rule it matched.' },
		{ name: 'children', type: 'Snippet', about: "The layout's children." }
	];
</script>

{#snippet fields(/** @type {{ name: string, type: string, about: string }[]} */ list)}
	<dl class="fields">
		{#each list as field (field.name)}
			<div class="field">
				<dt>
					<code class="field-name">{field.name}</code>
					<code class="field-type">{field.type}</code>
				</dt>
				<dd>{field.about}</dd>
			</div>
		{/each}
	</dl>
{/snippet}

<article class="gi-page">
	<div class="gi-measure gi-prose">
		<h1 class="gi-title">Rules and props</h1>
		<p class="gi-lead">
			What a rule can say, what it is matched against, and the few props a Glowing Ice takes.
		</p>

		<h2>How a page change is played</h2>
		<ol>
			<li>
				A navigation changes the URL's path under the layout. A change of search or hash alone
				leaves the page where it is.
			</li>
			<li>
				If a deeper Glowing Ice's <code>scope</code> holds both the page it leaves and the page it reaches,
				the navigation is that one's to play.
			</li>
			<li>
				Otherwise the rules are tried in order. The first whose conditions all hold plays; a
				condition a rule leaves out holds for anything.
			</li>
			<li>
				If none matches, the page swaps at once. Under <code>prefers-reduced-motion: reduce</code>
				it always does, though the matched rule's hooks still run.
			</li>
		</ol>

		<h2>Rule</h2>
		<p>
			Every field is optional. Fields Glowing Ice doesn't know are left alone, so a rule can carry a
			name of your own: the demo's rules carry one, to say which rule brought each step in.
		</p>
		{@render fields(RULE_FIELDS)}

		<h2>The passage</h2>
		<p>What <code>when</code> receives: the navigation, with its direction worked out.</p>
		{@render fields(PASSAGE_FIELDS)}

		<h2>Hooks</h2>
		<p>
			A hook gets the transition event; its <code>target</code> is the stage the page stands on. Arriving
			pages stand above leaving ones; a hook can restack them for the passage, as the site's home page
			does when it drops in from above.
		</p>
		<Code code={HOOKS} />

		<h2>Props</h2>
		{@render fields(PROPS)}
	</div>
</article>

<style>
	/* A ruled list: name and type on one line (the type drops beneath when the column is
	   narrow), what it does below. */
	.fields {
		margin-block: 1.25rem 0.5rem;
		border-top: 0.0625rem solid var(--gi-line);
	}

	.field {
		padding-block: 0.875rem 1rem;
		border-bottom: 0.0625rem solid var(--gi-line);
	}

	dt {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		align-items: baseline;
	}

	code {
		font-family: var(--gi-mono);
		font-stretch: 87.5%;
	}

	.field-name {
		font-size: 0.9375rem;
		font-weight: 600;
	}

	.field-type {
		color: var(--gi-link);
		font-size: 0.8125rem;
	}

	dd {
		margin-top: 0.375rem;
		color: var(--gi-ink-2);
		text-wrap: pretty;
	}
</style>
