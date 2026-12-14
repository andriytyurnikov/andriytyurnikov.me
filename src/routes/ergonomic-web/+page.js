import { redirect } from '@sveltejs/kit';

// The Ergonomic Web left the Garage; ErgoUI, published elsewhere, consolidates it. The
// prerenderer records this redirect, and adapter-vercel serves it as a real 308 for
// /ergonomic-web and /ergonomic-web/ (other hosts get a meta-refresh page instead). Kit 3
// allows an external target only by permission: here, ErgoUI's origin alone.
export function load() {
	redirect(308, 'https://ergoui.github.io/', { external: ['https://ergoui.github.io'] });
}
