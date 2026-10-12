import { linear } from 'svelte/easing';
import { fade } from 'svelte/transition';

/*
 * Transitions between pages inside the navbar shell. The Glowing Ice docs animate their own
 * pages (garage/glowing-ice/docsRules.js); these rules only bring them in and out.
 * Back and forward ('popstate') replay the same passage.
 */
const WAYS = /** @type {const} */ (['link', 'popstate']);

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
		toRouteId: '/(home)/(navbar)/garage/glowing-ice',
		intro: { function: fade, params: { duration: 250 } }
	},
	{
		withType: WAYS,
		fromRouteId: '/(home)/(navbar)/garage/glowing-ice',
		intro: { function: fade, params: { duration: 250 } }
	},
	{
		withType: WAYS,
		transition: {
			function: fade,
			params: { duration: 250, easing: linear }
		}
	}
];
