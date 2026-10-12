import { error } from '@sveltejs/kit';
import { STATIONS } from '../stations.js';

/** Every step is prerendered. */
export const entries = () => STATIONS.map((_, index) => ({ step: String(index + 1) }));

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
	const step = Number(params.step);
	if (!Number.isInteger(step) || !STATIONS[step - 1]) error(404, 'No such step');
	return { step };
}
