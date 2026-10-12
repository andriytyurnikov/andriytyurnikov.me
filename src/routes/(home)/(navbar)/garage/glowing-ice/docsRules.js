import { thaw } from './transitions.js';

/*
 * The Glowing Ice docs animate their own pages with these rules (the instance in this
 * folder's +layout.svelte). The demo nests a Glowing Ice of its own (demo/demoRules.js),
 * which plays every navigation inside the demo; these only bring it in and out.
 */

export const DOCS = '/(home)/(navbar)/garage/glowing-ice';

export default [
	{
		name: 'Thaw, going back',
		// The browser went back: the page thaws down into place, the old one freezes upward.
		direction: 'back',
		transition: { function: thaw, params: { y: -0.75 } }
	},
	{
		name: 'Thaw',
		// The fallback: the page thaws up into place, the old one freezes downward.
		transition: { function: thaw }
	}
];
