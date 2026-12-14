<!-- Haze, the third depth: one species, its facts, and the way to log a sighting. -->
<script>
	import { resolve } from '$app/paths';

	import { slugOf } from '../../atlas.js';
	import { getSkywalk } from '../../context.js';
	import Act from '../../Act.svelte';
	import PanelHead from '../../PanelHead.svelte';

	let { data } = $props();

	const sky = getSkywalk();
	const genus = $derived(data.genus);
	const species = $derived(data.species);
	const here = $derived(`skywalk/${slugOf(genus)}`);
	const logged = $derived(sky.sightings(slugOf(genus), species.name));
</script>

<PanelHead
	depth={2}
	back={{ href: resolve(here), label: genus.name }}
	eyebrow="{genus.name} · species"
	title="{genus.name} {species.name}"
/>
<p>{species.note}</p>
<dl class="facts">
	<dt>Height</dt>
	<dd>{genus.band}</dd>
	<dt>Made of</dt>
	<dd>{genus.made}</dd>
	<dt>Precipitation</dt>
	<dd>{genus.rain}</dd>
	<dt>Look</dt>
	<dd>{genus.look}</dd>
</dl>
<div class="actions">
	<Act href={resolve(`${here}/${species.name}/note`)}>Read the field note</Act>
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

<style>
	.facts {
		width: 100%;
		margin: 6px 0 0;
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr);
		gap: 10px 18px;
		text-align: left;
	}
	dt {
		padding-top: 7px;
		font-size: 14px;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-mute);
	}
	dd {
		margin: 0;
		font-size: 24px;
		line-height: 1.45;
		color: var(--ink);
	}
	.actions {
		margin-top: 8px;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 10px;
	}
	.logged {
		font-size: 16px;
		color: var(--ink-mute);
	}
	@media (max-width: 560px) {
		dd {
			font-size: 18px;
		}
	}
</style>
