import { resolve } from '$app/paths';

/*
 * Where the Glowing Ice docs stand in the app: the one file to change when they move.
 */

/** The route id of the docs' layout, which is also the scope of its Glowing Ice. */
export const DOCS = '/(home)/(navbar)/garage/glowing-ice';

/**
 * The address of a docs page: `hrefOf()` is the guide, `hrefOf('demo/floe')` a form of ice.
 * @param {string} [page]
 * @returns {string}
 */
export const hrefOf = (page) => resolve(`garage/glowing-ice${page ? `/${page}` : ''}`);
