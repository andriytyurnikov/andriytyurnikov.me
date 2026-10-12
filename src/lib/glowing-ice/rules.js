/*
 * Glowing Ice rules: which transition a navigation plays.
 *
 * A rule names the navigations it is for (by type, direction, the route ids it leaves and
 * reaches, or any test of its own) and the transition to play. The first rule that matches
 * wins; a field a rule leaves out matches anything, so a rule with no conditions at all is
 * a fallback, and belongs last.
 */

/**
 * @typedef {import('@sveltejs/kit').NavigationType} NavigationType
 * @typedef {import('@sveltejs/kit').NavigationTarget} NavigationTarget
 * @typedef {'forward' | 'back'} Direction
 */

/**
 * What a rule is matched against: the navigation, with its direction worked out.
 * @typedef {object} Passage
 * @property {NavigationType} type How it started: 'link', 'goto', 'popstate' (back or forward), 'form'.
 * @property {Direction} direction 'back' for a browser back (a popstate with a negative delta), else 'forward'.
 * @property {number} [delta] For a popstate, how many history entries it moved (-1 is one back).
 * @property {NavigationTarget | null} from Where it leaves: `url`, `params` and `route.id`.
 * @property {NavigationTarget | null} to Where it arrives.
 */

/**
 * A Svelte transition (fade, fly, scale, blur, slide, or your own) and its parameters.
 * @typedef {object} TransitionSpec
 * @property {(node: Element, params: any, options: { direction: 'in' | 'out' | 'both' }) => any} function
 * @property {Record<string, any>} [params]
 */

/**
 * @typedef {object} Rule
 * @property {NavigationType | NavigationType[]} [withType] Navigation types it is for.
 * @property {Direction} [direction] 'forward' or 'back'.
 * @property {string | string[]} [fromRouteId] Route ids it leaves, as in `page.route.id`.
 * @property {string | string[]} [toRouteId] Route ids it reaches.
 * @property {(passage: Passage) => boolean} [when] Any other test: params, URLs, the time of day.
 * @property {TransitionSpec} [transition] Plays both ways: the new page in, the old page out.
 * @property {TransitionSpec} [intro] The new page's way in (overrides `transition`).
 * @property {TransitionSpec} [outro] The old page's way out (overrides `transition`).
 * @property {(event: Event) => void} [onintrostart] Called as the new page starts coming in.
 * @property {(event: Event) => void} [onintroend]
 * @property {(event: Event) => void} [onoutrostart] Called as the old page starts going out.
 * @property {(event: Event) => void} [onoutroend]
 */

/**
 * The passage for a SvelteKit navigation (as given to `onNavigate`).
 * @param {{ type: NavigationType, delta?: number | null, from: NavigationTarget | null, to: NavigationTarget | null }} navigation
 * @returns {Passage}
 */
export function passageOf({ type, delta, from, to }) {
	return {
		type,
		direction: type === 'popstate' && (delta ?? 0) < 0 ? 'back' : 'forward',
		delta: delta ?? undefined,
		from,
		to
	};
}

/**
 * The first rule that matches the passage, if any.
 * @param {Rule[]} rules
 * @param {Passage} passage
 * @returns {Rule | undefined}
 */
export function matchRule(rules, passage) {
	return rules.find((rule) => rule && matches(rule, passage));
}

/**
 * @param {Rule} rule
 * @param {Passage} passage
 */
function matches(rule, passage) {
	if (rule.withType !== undefined && !oneOf(rule.withType, passage.type)) return false;
	if (rule.direction !== undefined && rule.direction !== passage.direction) return false;
	// A navigation into the site (no `from`) never matches a rule that names where it leaves.
	if (rule.fromRouteId !== undefined && !oneOf(rule.fromRouteId, passage.from?.route.id))
		return false;
	if (rule.toRouteId !== undefined && !oneOf(rule.toRouteId, passage.to?.route.id)) return false;
	if (rule.when !== undefined && !rule.when(passage)) return false;
	return true;
}

/**
 * @template T
 * @param {T | T[]} expected
 * @param {T | null | undefined} actual
 */
function oneOf(expected, actual) {
	if (actual == null) return false;
	return Array.isArray(expected) ? expected.includes(actual) : expected === actual;
}

/**
 * Whether a route id lies inside a scope: the scope's own route, or any route beneath it.
 * @param {string | null | undefined} routeId
 * @param {string} scope A layout's route id, such as '/(app)/docs'.
 */
export function within(routeId, scope) {
	if (routeId == null) return false;
	const base = scope.endsWith('/') ? scope.slice(0, -1) : scope;
	return routeId === scope || routeId === base || routeId.startsWith(`${base}/`);
}
