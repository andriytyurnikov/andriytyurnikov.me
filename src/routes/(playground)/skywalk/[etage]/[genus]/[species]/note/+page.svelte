<!-- Fog, the deepest level: the field note for one species. -->
<script>
	import { resolve } from '$app/paths';

	import { pathOf, slugOf } from '../../../../atlas.js';
	import { getSkywalk } from '../../../../context.js';
	import Act from '../../../../Act.svelte';
	import PanelHead from '../../../../PanelHead.svelte';

	let { data } = $props();

	const sky = getSkywalk();
	const genus = $derived(data.genus);
	const species = $derived(data.species);
	const name = $derived(genus.name + ' ' + species.name);
	const logged = $derived(sky.sightings(slugOf(genus), species.name));
	/** @param {string} s */
	const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
</script>

<PanelHead
	depth={4}
	back={{ href: resolve(pathOf(genus, species.name)), label: name }}
	eyebrow="Field note"
	title={name}
/>
<div class="note">
	<p>{species.note}</p>
	<p>{genus.story}</p>
	<p>
		Height: {lower(genus.band)}. Made of {lower(genus.made)}. Precipitation: {lower(genus.rain)}.
	</p>
</div>
<div class="actions">
	<Act
		data-cuelume-open
		data-cuelume-theme="mech"
		onclick={(/** @type {MouseEvent & { currentTarget: HTMLElement }} */ e) =>
			sky.log(e.currentTarget)}
	>
		Log a sighting
	</Act>
</div>
<p class="logged" hidden={logged === 0}>
	{logged === 1 ? '1 sighting' : logged + ' sightings'} saved on this visit.
</p>
<p class="source">Names follow the WMO International Cloud Atlas.</p>

<style>
	.note {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.actions {
		margin-top: 8px;
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-start;
		gap: 10px;
	}
	.logged,
	.source {
		font-size: 16px;
		color: var(--ink-mute);
	}
</style>
