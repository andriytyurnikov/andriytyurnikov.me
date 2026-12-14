import { error } from '@sveltejs/kit';
import { findEtage } from '../atlas.js';

/** The étage the URL names, for this depth and the ones below it. */
export function load({ params }) {
	const etage = findEtage(params.etage);
	if (!etage) error(404, 'There is no such height of cloud in this atlas.');
	return { etage };
}
