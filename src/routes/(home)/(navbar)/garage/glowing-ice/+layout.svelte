<script>
	import GlowingIce from '#lib/glowing-ice/GlowingIce.svelte';
	import IbmPlex from '#lib/fonts/IbmPlex.svelte';

	let { children } = $props();
</script>

<IbmPlex />
<article class="h-full flex flex-col flex-1">
	<GlowingIce>
		<div class="flex flex-col flex-1 grow min-h-full h-full">
			{@render children()}
		</div>
	</GlowingIce>
</article>

<style>
	@reference "../../../../../styles/home.css";

	article {
		@apply bg-ice;
	}
</style>
