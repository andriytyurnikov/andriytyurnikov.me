import { afterNavigate } from '$app/navigation';
import { SITE_URL } from '#lib/seo/metadata.js';

const ENDPOINT = 'https://andriytyurnikov.goatcounter.com/count';

// A version that never changes, so the browser can hold it to its hash. Newer ones, with theirs:
// https://www.goatcounter.com/help/countjs-versions
const SCRIPT = {
	src: 'https://gc.zgo.at/count.v5.js',
	integrity: 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ',
	crossOrigin: 'anonymous',
	async: true
};

/**
 * Counts page views with GoatCounter, which sets no cookies. Call it once, as the root layout is
 * made. Only the site itself is counted: not dev, a local preview or one of Vercel's.
 *
 * Paths carry the host, andriytyurnikov.me/garage, so another site can share the same account.
 *
 * The script counts the page it loads on. Later pages come without a load, so each is counted as it
 * arrives, unless it is the page already open (a link to it, or to a place on it). They carry no
 * referrer: the browser still has the first page's, which would be credited again each time.
 */
export function countPageViews() {
	afterNavigate(({ type, from, to }) => {
		if (location.origin !== SITE_URL) return;
		if (type === 'enter') {
			// Read by the script once it is here, and asked for the path of every page it counts.
			/** @type {any} */ (window).goatcounter = {
				path: (/** @type {string} */ path) => location.host + path
			};
			const script = Object.assign(document.createElement('script'), SCRIPT);
			script.dataset.goatcounter = ENDPOINT;
			document.head.append(script);
		} else if (from?.url.pathname !== to?.url.pathname) {
			// Not there if it is blocked, or still on its way: then it counts this page itself.
			/** @type {any} */ (window).goatcounter?.count?.({ referrer: '' });
		}
	});
}
