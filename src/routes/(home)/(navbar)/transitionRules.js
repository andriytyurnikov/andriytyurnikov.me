import { linear } from 'svelte/easing';
import { fade } from 'svelte/transition';

/*
 * Transitions between pages inside the navbar shell.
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
