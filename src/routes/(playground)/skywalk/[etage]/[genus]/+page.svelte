<!-- The third depth: one genus and what it divides into: species, or else varieties or features. -->
<script>
	import { resolve } from '$app/paths';

	import { pathOf } from '../../atlas.js';
	import PanelHead from '../../PanelHead.svelte';
	import Tiles from '../../Tiles.svelte';

	let { data } = $props();

	const etage = $derived(data.etage);
	const genus = $derived(data.genus);
	const tiles = $derived(
		genus.species.map((s) => ({
			href: resolve(pathOf(genus, s.name)),
			title: s.name,
			sub: s.note
		}))
	);
</script>

<PanelHead
	depth={2}
	back={{ href: resolve(`skywalk/${etage.slug}`), label: etage.name }}
	eyebrow="{genus.abbr} · {genus.band}"
	title={genus.name}
/>
<p>{genus.look}.</p>
<Tiles items={tiles} two={genus.species.length % 2 === 0} />
