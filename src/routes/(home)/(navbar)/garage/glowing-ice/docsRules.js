import { expoOut } from 'svelte/easing';
import { fly } from 'svelte/transition';
import { thaw } from './transitions.js';

/*
 * The Glowing Ice docs animate their own pages with these rules (the instance in this
 * folder's +layout.svelte). Each rule also carries a `name` and a `how`, which Glowing Ice
 * ignores and the demo prints, to show which rule brought a page in.
 */

export const DOCS = '/(home)/(navbar)/garage/glowing-ice';
export const STEP = `${DOCS}/demo/[step]`;

const WAYS = /** @type {const} */ (['link', 'goto', 'popstate']);

/** @param {import('#lib/glowing-ice/rules.js').Passage['to']} target */
const stepOf = (target) => Number(target?.params.step);

const GLIDE = { duration: 560, easing: expoOut, opacity: 0 };

export default [
	{
		name: 'Onward',
		how: 'A later step slides in from the right; the one before drifts off to the left.',
		withType: WAYS,
		fromRouteId: STEP,
		toRouteId: STEP,
		when: (/** @type {import('#lib/glowing-ice/rules.js').Passage} */ { from, to }) =>
			stepOf(to) > stepOf(from),
		intro: { function: fly, params: { ...GLIDE, x: '40%' } },
		outro: { function: fly, params: { ...GLIDE, x: '-20%' } }
	},
	{
		name: 'Backward',
		how: 'An earlier step slides in from the left; the one after drifts off to the right.',
		withType: WAYS,
		fromRouteId: STEP,
		toRouteId: STEP,
		when: (/** @type {import('#lib/glowing-ice/rules.js').Passage} */ { from, to }) =>
			stepOf(to) < stepOf(from),
		intro: { function: fly, params: { ...GLIDE, x: '-40%' } },
		outro: { function: fly, params: { ...GLIDE, x: '20%' } }
	},
	{
		name: 'Thaw, going back',
		how: 'The browser went back: the page thaws down into place, the old one freezes upward.',
		direction: 'back',
		transition: { function: thaw, params: { y: -0.75 } }
	},
	{
		name: 'Thaw',
		how: 'The fallback: the page thaws up into place, the old one freezes downward.',
		transition: { function: thaw }
	}
];
