<!-- Mist, the second depth: one genus and its species. -->
<script>
	import { resolve } from '$app/paths';

	import { slugOf } from '../atlas.js';
	import PanelHead from '../PanelHead.svelte';
	import Tiles from '../Tiles.svelte';

	let { data } = $props();

	const genus = $derived(data.genus);
	const tiles = $derived(
		genus.species.map((s) => ({
			href: resolve(`skywalk/${slugOf(genus)}/${s.name}`),
			title: s.name,
			sub: s.note
		}))
	);
</script>

<PanelHead
	depth={1}
	back={{ href: resolve('skywalk'), label: 'Atlas' }}
	eyebrow="{genus.abbr} · {genus.band}"
	title={genus.name}
/>
<p>{genus.look}.</p>
<Tiles items={tiles} two={genus.species.length % 2 === 0} />
