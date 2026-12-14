/*
 * PAGE METADATA
 * =============
 *
 * One entry per route id, resolved in the root +layout.svelte.
 *
 * Keeping every title and description here — rather than in a <svelte:head>
 * per page — means the document head is rendered exactly once, so there is no
 * risk of two layouts emitting a competing <title> or duplicate og: tags.
 */

export const SITE_URL = 'https://andriytyurnikov.me';
export const SITE_NAME = 'Andriy Tyurnikov';
export const OG_IMAGE = '/images/og-sign.png';

/** Used for any route without its own entry below. */
export const DEFAULT_METADATA = {
	title: 'Andriy Tyurnikov — Web Developer',
	description:
		'Web developer in Kyiv, Ukraine. Experiments in typography, interfaces and ergonomic layouts for the web.'
};

/**
 * A route whose pages differ by their data (a dynamic route) takes a function of that data.
 * @typedef {{ title: string, description: string }} Metadata
 * @type {Record<string, Metadata | ((data: Record<string, any>) => Metadata | undefined)>}
 */
export const METADATA = {
	'/(home)': {
		title: 'Andriy Tyurnikov — Full-stack Product Developer in Kyiv, Ukraine',
		description:
			'Full-stack product developer in Kyiv, Ukraine. Write by email or Telegram, or look around my garage: unfinished research on sizing the web by visual angle.'
	},
	'/(home)/(navbar)/about': {
		title: 'About — Andriy Tyurnikov',
		description:
			'Web enthusiast, generalist, tweaker. Interested in the web, typography, interfaces and systems.'
	},
	'/(home)/(navbar)/friends': {
		title: 'Friends in Craft — Andriy Tyurnikov',
		description:
			'Developers and designers I work alongside, across radial UIs, AR/VR, Web3 and Ruby on Rails.'
	},
	'/(home)/(navbar)/garage': {
		title: 'My garage — Andriy Tyurnikov',
		description:
			'Experiments in a zoom-like UI flown through clouds, page transitions and field-of-view mapping, and ErgoUI, ergonomic UI for the real world.'
	},
	'/(home)/(navbar)/garage/ergonomic-typography': {
		title: 'Ergonomic Typography — Andriy Tyurnikov',
		description:
			'Sizing type by the angle it subtends at the eye rather than by pixels, so text stays comfortable at any viewing distance.'
	},
	'/(home)/(navbar)/garage/glowing-ice': {
		title: 'Glowing Ice — Page Transitions for SvelteKit, Chosen by Rules',
		description:
			'Glowing Ice plays a transition between the page you leave and the page you reach, picked by rules: nested layouts, scrolling pages, back and forward, and reduced motion.'
	},
	'/(home)/(navbar)/garage/glowing-ice/rules': {
		title: 'Glowing Ice — Rules, by Example',
		description:
			'One photo journal’s transition rules, tried live in a matcher and taken apart a condition at a time: routes, navigation type, direction, when(), order, in and out, and hooks.'
	},
	'/(home)/(navbar)/garage/glowing-ice/scope': {
		title: 'Glowing Ice — Scope: Nested Layouts, One Animation',
		description:
			'How nested Glowing Ice instances share the work: the deepest one whose layout holds both pages plays the navigation, mapped live on this site’s own four.'
	},
	'/(home)/(navbar)/garage/glowing-ice/scroll': {
		title: 'Glowing Ice — Scroll: Pages That Keep Their Place',
		description:
			'Why pages jump when the document scrolls during a transition, shown side by side, and how a stage of their own lets each page keep its place, back and forward included.'
	},
	'/(home)/(navbar)/garage/glowing-ice/demo': {
		title: 'Glowing Ice — Demo: Five Forms of Sea Ice',
		description:
			'From frazil to floe: each form grows out of its tile, slides to the next, and shrinks back on the way out, while a strip names the rule that played.'
	},
	'/(home)/(navbar)/garage/glowing-ice/demo/[stage]': {
		title: 'Glowing Ice — Demo: Sea Ice, Form by Form',
		description:
			'One form of new sea ice, from the Glowing Ice demo: step through them by link, arrow keys or the browser’s buttons, and see which rule plays each passage.'
	},
	'/(home)/(navbar)/garage/mobile-first-layouts': {
		title: 'Mobile-first Layouts — Andriy Tyurnikov',
		description:
			'Responsive layouts that start from hard constraints: distinct device categories and the limits of finger reach.'
	},
	'/(home)/(fullscreen)/garage/fov-map': {
		title: 'Field of View Map — Andriy Tyurnikov',
		description: 'Zoning and composition through a map of visual acuity across the field of view.'
	},
	'/(home)/(fullscreen)/garage/mobile-first-layouts/cover': {
		title: 'Cover Layout — Mobile-first Layouts',
		description: 'A full-viewport cover layout, mostly for landing pages.'
	},
	'/(home)/(fullscreen)/garage/mobile-first-layouts/long-side-thirds': {
		title: 'Long-side Thirds — Mobile-first Layouts',
		description: 'Splitting the long side of the viewport into thirds.'
	},
	'/(home)/(fullscreen)/garage/mobile-first-layouts/portrait-feed': {
		title: 'Portrait Feed — Mobile-first Layouts',
		description: 'A portrait-oriented feed layout, often image or video driven.'
	},
	'/(home)/(fullscreen)/garage/mobile-first-layouts/responsive-navbar': {
		title: 'Responsive NavBar — Mobile-first Layouts',
		description: 'A navigation bar that moves to the bottom of the screen within thumb reach.'
	},
	'/(playground)/3d': {
		title: '3D Point of View — Playground',
		description:
			'A Threlte scene whose camera field of view is matched to the angular size of the physical display.'
	},
	'/(playground)/colors': {
		title: 'Colour Scales — Playground',
		description: 'Perceptual colour scales: eigengrau, inferno, magma, plasma and viridis.'
	},
	'/(playground)/display-horizon': {
		title: 'Display Horizon — Playground',
		description: 'Where screens sit within the field of view.'
	},
	'/(playground)/fontscale.me': {
		title: 'Font Scale — Playground',
		description: 'A modular type scale explored at reading size.'
	},
	'/(playground)/skywalk': {
		title: 'Skywalk — Playground',
		description:
			'A zoom-like UI flown through clouds: each level of a cloud atlas is a step down from cloud to fog, and a HUD-style dialog grows out of the button that opens it.'
	},
	// An error page keeps its route id but has none of the route's data: no entry, the defaults.
	'/(playground)/skywalk/atlas': {
		title: 'Atlas — Skywalk',
		description:
			'The cloud atlas by height: high, middle and low clouds, the WMO’s three étages, and the ten genera in them.'
	},
	'/(playground)/skywalk/[etage]': ({ etage }) =>
		etage && {
			title: `${etage.name} — Skywalk`,
			description: etage.story
		},
	'/(playground)/skywalk/[etage]/[genus]': ({ genus }) =>
		genus && {
			title: `${genus.name} — Skywalk`,
			description: `${genus.look}. ${genus.story}`
		},
	'/(playground)/skywalk/[etage]/[genus]/[species]': ({ genus, species }) =>
		species && {
			title: `${genus.name} ${species.name} — Skywalk`,
			description: species.note
		},
	'/(playground)/skywalk/[etage]/[genus]/[species]/note': ({ genus, species }) =>
		species && {
			title: `${genus.name} ${species.name}: Field Note — Skywalk`,
			description: `${species.note} ${genus.story}`
		},
	'/(playground)/vt': {
		title: 'View Transitions — Playground',
		description: 'Experiments with the browser View Transitions API.'
	},
	'/(playground)/vt/container-transform': {
		title: 'Container Transform — View Transitions',
		description: 'A container transform built on the View Transitions API.'
	},
	'/(playground)/vt/fade-through': {
		title: 'Fade Through — View Transitions',
		description: 'A fade-through transition built on the View Transitions API.'
	},
	'/(playground)/zoned-layouts': {
		title: 'Zoned Layouts — Playground',
		description: 'Layouts divided into zones by how easily each part of the screen is reached.'
	}
};

/**
 * Resolve the metadata for a route id, falling back to the site defaults.
 * @param {string | null | undefined} routeId
 * @param {Record<string, any>} [data] the page's data, for routes whose entry is a function
 */
export function metadataFor(routeId, data = {}) {
	const entry = routeId ? METADATA[routeId] : undefined;
	return (typeof entry === 'function' ? entry(data) : entry) || DEFAULT_METADATA;
}
