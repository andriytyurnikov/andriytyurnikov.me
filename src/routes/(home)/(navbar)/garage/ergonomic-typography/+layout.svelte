<script>
	import IbmPlex from '#lib/fonts/IbmPlex.svelte';

	let { children } = $props();
	import '../../../../../styles/default.css';
</script>

<IbmPlex />
{@render children()}
