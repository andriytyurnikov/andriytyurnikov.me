import { linear } from 'svelte/easing';
import { fade } from 'svelte/transition';
import { within } from '#lib/glowing-ice/rules.js';

/*
 * Transitions between pages inside the navbar shell. The Glowing Ice docs animate their own
 * pages (garage/glowing-ice/docsRules.js); these rules only bring them in and out.
 * Back and forward ('popstate') replay the same passage.
 */
const WAYS = /** @type {const} */ (['link', 'popstate']);
const DOCS = '/(home)/(navbar)/garage/glowing-ice';

export default [
	{
		withType: WAYS,
		toRouteId: '/(home)/(navbar)/friends',
		intro: {
			function: fade,
			params: { duration: 250, easing: linear }
		}
	},
	{
		withType: WAYS,
		fromRouteId: '/(home)/(navbar)/friends',
		toRouteId: '/(home)/(navbar)/garage',
		intro: {
			function: fade,
			params: { duration: 250, easing: linear }
		}
	},
	{
		withType: WAYS,
		toRouteId: '/(home)/(navbar)/about',
		intro: {
			function: fade,
			params: { duration: 250, easing: linear }
		}
	},
	{
		withType: WAYS,
		when: (/** @type {import('#lib/glowing-ice/rules.js').Passage} */ { from, to }) =>
			within(to?.route.id, DOCS) || within(from?.route.id, DOCS),
		intro: { function: fade, params: { duration: 250 } }
	},
	// Everything else, as above: the arriving page fades in and the leaving one goes at once,
	// so a sign page never shows through an article in its older look.
	{
		withType: WAYS,
		intro: {
			function: fade,
			params: { duration: 250, easing: linear }
		}
	}
];
