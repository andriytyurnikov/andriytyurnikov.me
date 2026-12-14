import { linear } from 'svelte/easing';
import { blur, fade, fly, scale } from 'svelte/transition';

/*
 * Transitions between the site's halves: the home page, the navbar shell and the fullscreen
 * pages. Navigations inside the shell belong to its own Glowing Ice ((navbar)/transitionRules.js).
 * Back and forward ('popstate') replay the same passage.
 */
const WAYS = /** @type {const} */ (['link', 'popstate']);

export default [
	{
		withType: WAYS,
		toRouteId: '/(home)',
		intro: {
			function: fly,
			params: { duration: 450, easing: linear, y: '-100%', opacity: 1 }
		},
		onintrostart: (/** @type {Event} */ e) => {
			/** @type {HTMLElement} */ (e.target).style.zIndex = '100';
		},
		outro: {
			function: fade,
			params: { duration: 450, easing: linear, opacity: 1 }
		},
		onoutrostart: (/** @type {Event} */ e) => {
			/** @type {HTMLElement} */ (e.target).style.zIndex = '10';
		}
	},
	{
		withType: WAYS,
		fromRouteId: '/(home)',
		toRouteId: '/(home)/(navbar)/garage',
		outro: {
			function: fly,
			params: { duration: 450, easing: linear, y: '-100%', opacity: 1 }
		},
		onoutrostart: (/** @type {Event} */ e) => {
			/** @type {HTMLElement} */ (e.target).style.zIndex = '100';
		},
		intro: {
			function: fade,
			params: { duration: 450, easing: linear }
		}
	},
	{
		withType: WAYS,
		fromRouteId: '/(home)/(navbar)/garage',
		toRouteId: '/(home)/(fullscreen)/garage/fov-map',
		transition: {
			function: blur,
			params: { duration: 450, easing: linear, amount: '16px' }
		}
	},
	{
		withType: WAYS,
		fromRouteId: '/(home)/(fullscreen)/garage/fov-map',
		toRouteId: '/(home)/(navbar)/garage',
		transition: {
			function: blur,
			params: { duration: 450, easing: linear, amount: '16px' }
		}
	},
	{
		withType: WAYS,
		fromRouteId: '/(home)/(navbar)/garage/mobile-first-layouts',
		toRouteId: '/(home)/(fullscreen)/garage/mobile-first-layouts/cover',
		intro: {
			function: scale,
			params: { duration: 450, easing: linear }
		},
		outro: {
			function: fade,
			params: { delay: 400, duration: 50, easing: linear }
		}
	},
	{
		withType: WAYS,
		toRouteId: '/(home)/(navbar)/garage/mobile-first-layouts',
		fromRouteId: '/(home)/(fullscreen)/garage/mobile-first-layouts/cover',
		outro: {
			function: scale,
			params: { duration: 450, easing: linear }
		},
		intro: {
			function: fade,
			params: { duration: 450, easing: linear }
		}
	}
];
