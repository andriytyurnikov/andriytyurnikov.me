/*
 * Which navigate cue a SvelteKit navigation earns, if any.
 *
 * A client-side move between pages plays `navigate`, falling when the browser goes back.
 * Nothing plays for a navigation that unloads the document (another site, a full reload),
 * for a form submission (its button carries its own cue), or for a move that stays on the
 * same page, such as a link to the page already open: the page itself does not change.
 */

/**
 * @param {Pick<import('@sveltejs/kit').BeforeNavigate, 'type' | 'delta' | 'from' | 'to' | 'willUnload'>} navigation
 * @returns {{ direction: 'forward' | 'back' } | null}
 */
export function navigationCue({ type, delta, from, to, willUnload }) {
	if (willUnload || !to || type === 'enter' || type === 'leave' || type === 'form') return null;
	if (from && from.url.pathname === to.url.pathname && from.url.search === to.url.search) {
		return null;
	}
	return { direction: type === 'popstate' && (delta ?? 0) < 0 ? 'back' : 'forward' };
}
