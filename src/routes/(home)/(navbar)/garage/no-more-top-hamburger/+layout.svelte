<script>
	import IbmPlex from '#lib/fonts/IbmPlex.svelte';

	let { children } = $props();
</script>

<IbmPlex />
<article class="bg-burger min-h-full w-full p-4 flex items-center justify-center">
	{@render children()}
</article>
