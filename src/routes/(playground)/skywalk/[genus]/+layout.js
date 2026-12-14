import { error } from '@sveltejs/kit';
import { findGenus } from '../atlas.js';

/** The genus the URL names, for this depth and the ones below it. */
export function load({ params }) {
	const genus = findGenus(params.genus);
	if (!genus) error(404, 'There is no such cloud genus in this atlas.');
	return { genus };
}
