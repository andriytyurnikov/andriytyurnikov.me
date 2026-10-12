/* Code samples for the Glowing Ice docs, kept out of the pages so they read as written. */

export const LAYOUT = `<script>
	import GlowingIce from '$lib/glowing-ice/GlowingIce.svelte';
	import rules from './transitionRules.js';

	let { children } = $props();
</script>

<GlowingIce {rules}>
	{@render children()}
</GlowingIce>`;

export const RULES = `import { fade, fly } from 'svelte/transition';

export default [
	// Tried in order: the first rule that matches wins.
	{
		toRouteId: '/blog/[slug]',
		intro: { function: fly, params: { y: 24, duration: 300 } }
	},
	// No conditions, so it matches anything: a fallback, last.
	{ transition: { function: fade, params: { duration: 200 } } }
];`;

export const NESTED = `<!-- src/routes/docs/+layout.svelte -->
<GlowingIce rules={docsRules} scope="/docs" scroll>
	{@render children()}
</GlowingIce>`;

export const BACK = `import { fly } from 'svelte/transition';

export default [
	// The browser's back button: the page comes from the left.
	{ direction: 'back', transition: { function: fly, params: { x: -40 } } },
	// Links, goto and the forward button: from the right.
	{ transition: { function: fly, params: { x: 40 } } }
];`;

export const WHEN = `{
	fromRouteId: '/photos/[id]',
	toRouteId: '/photos/[id]',
	when: ({ from, to }) => Number(to.params.id) > Number(from.params.id),
	intro: { function: fly, params: { x: '100%' } }
}`;

export const HOOKS = `{
	toRouteId: '/',
	intro: { function: fly, params: { y: '-100%', opacity: 1 } },
	// Stack the arriving home page above the page it covers.
	onintrostart: (event) => (event.target.style.zIndex = '100')
}`;

export const CUSTOM = `import { expoOut } from 'svelte/easing';

export function thaw(node, { duration = 420, y = 0.75, amount = 6 } = {}) {
	return {
		duration,
		easing: expoOut,
		css: (t, u) =>
			\`opacity: \${t}; transform: translateY(\${u * y}rem); filter: blur(\${u * amount}px)\`
	};
}`;
