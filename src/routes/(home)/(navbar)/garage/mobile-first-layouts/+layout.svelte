<script>
	import IbmPlex from '#lib/fonts/IbmPlex.svelte';

	let { children } = $props();
</script>

<IbmPlex />
<article class="min-h-full w-full p-4 flex items-center justify-center">
	{@render children()}
</article>

<style>
	@reference "../../../../../styles/home.css";

	article {
		@apply bg-black bg-center bg-cover;

		background-image:
			linear-gradient(rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.75)), url('/images/balance.webp');
	}
</style>
