<!-- The second depth: one étage, the height band of cloud bases, and its genera. -->
<script>
	import { resolve } from '$app/paths';

	import { generaOf, pathOf } from '../atlas.js';
	import PanelHead from '../PanelHead.svelte';
	import Tiles from '../Tiles.svelte';

	let { data } = $props();

	const etage = $derived(data.etage);
	const genera = $derived(generaOf(etage.slug));
	const tiles = $derived(
		genera.map((g) => ({ href: resolve(pathOf(g)), title: g.name, sub: g.abbr + ' · ' + g.band }))
	);
</script>

<PanelHead
	depth={1}
	back={{ href: resolve('skywalk/atlas'), label: 'Atlas' }}
	eyebrow="Étage · {etage.range}"
	title={etage.name}
/>
<p>{etage.story}</p>
<Tiles items={tiles} two={genera.length % 2 === 0} />
