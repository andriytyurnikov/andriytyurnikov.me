import { redirect } from '@sveltejs/kit';

// Glowing Ice left the Garage for a site of its own, its pages laid out as they were here.
// Links to the old addresses keep working (sveltejs/kit#18048 has three): each redirects to
// its page there, as /ergonomic-web does to ErgoUI.
const SITE = 'https://glowing-ice.github.io';

/** The pages the docs had here. Nothing links to them now, so the prerenderer is told. */
export const entries = () =>
	[
		'',
		'rules',
		'scope',
		'scroll',
		'demo',
		'demo/frazil',
		'demo/grease',
		'demo/nilas',
		'demo/pancake',
		'demo/floe'
	].map((page) => ({ page }));

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
	redirect(308, `${SITE}/${params.page}`, { external: [SITE] });
}
