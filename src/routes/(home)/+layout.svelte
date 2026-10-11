<script>
	import '../../styles/home.css';

	let { children } = $props();

	import transitionRules from './transitionRules';
	import GlowingIce from '#lib/glowing-ice/GlowingIce.svelte';
</script>

<div class="bg-black text-white contents">
	<GlowingIce rules={transitionRules}>
		{@render children()}
	</GlowingIce>
</div>
