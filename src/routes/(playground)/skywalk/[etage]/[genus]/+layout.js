import { error } from '@sveltejs/kit';
import { findGenus } from '../../atlas.js';

/** The genus the URL names, within its étage, for this depth and the ones below it. */
export async function load({ params, parent }) {
	const { etage } = await parent();
	const genus = findGenus(params.genus);
	if (!genus || genus.etage !== etage.slug)
		error(404, `There is no such cloud genus among the ${etage.name.toLowerCase()}.`);
	return { genus };
}
