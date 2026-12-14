import { error } from '@sveltejs/kit';

/** The species (or variety, or feature) the URL names, within its genus, for this depth and the field note below. */
export async function load({ params, parent }) {
	const { genus } = await parent();
	const species = genus.species.find((s) => s.name === params.species);
	if (!species) error(404, `${genus.name} has nothing by that name in this atlas.`);
	return { species };
}
