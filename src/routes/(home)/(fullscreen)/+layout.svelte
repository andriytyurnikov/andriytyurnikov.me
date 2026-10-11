<script>
	import IbmPlex from '#lib/fonts/IbmPlex.svelte';

	let { children } = $props();
</script>

<!-- Every fullscreen page still wears the incumbent look, so all of them load IBM Plex. -->
<IbmPlex />
{@render children()}
