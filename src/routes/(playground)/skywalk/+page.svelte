<!-- The first depth: the atlas, by étage. -->
<script>
	import { resolve } from '$app/paths';

	import { ETAGES, generaOf } from './atlas.js';
	import { getSkywalk } from './context.js';
	import PanelHead from './PanelHead.svelte';
	import Tiles from './Tiles.svelte';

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

<PanelHead depth={0} eyebrow="Working copy" title="Skywalk" />
<p>
	A cloud atlas you zoom into, flown over mrdoob's <a
		href="https://mrdoob.com/lab/javascript/webgl/clouds/"
		data-cuelume-tap
		target="_blank"
		rel="noopener"
	>
		WebGL clouds
	</a>. Pick a height.
</p>
<Tiles items={tiles} />
<p class="error" role="alert" hidden={!sky.error()}>{sky.error()}</p>

<style>
	a {
		color: var(--ink);
		text-decoration: underline;
		text-underline-offset: 2px;
	}
	a:hover {
		color: var(--focus);
	}
	.error {
		color: #6b2410;
	}
</style>
