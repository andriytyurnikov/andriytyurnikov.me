<!-- The atlas, beside the front page at the top depth: the three étages, each a way down. -->
<script>
	import { resolve } from '$app/paths';

	import { ATLAS, ETAGES, generaOf } from '../atlas.js';
	import { getSkywalk } from '../context.js';
	import PanelHead from '../PanelHead.svelte';
	import Tiles from '../Tiles.svelte';

	const sky = getSkywalk();
	const tiles = ETAGES.map((e) => ({
		href: resolve(`skywalk/${e.slug}`),
		title: e.name,
		sub:
			e.range +
			' · ' +
			generaOf(e.slug)
				.map((g) => g.abbr)
				.join(', ')
	}));
</script>

<PanelHead
	depth={0}
	back={{ href: resolve('skywalk'), label: 'Skywalk' }}
	eyebrow="Atlas · {ATLAS.length} genera"
	title="Pick a height"
/>
<p>Clouds are sorted by the height of their base: the WMO's three étages.</p>
<Tiles items={tiles} />
<p class="error" role="alert" hidden={!sky.error()}>{sky.error()}</p>

<style>
	.error {
		color: #6b2410;
	}
</style>
