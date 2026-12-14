<script>
	import '../../styles/home.css';

	let { children } = $props();

	import transitionRules from './transitionRules';
	import GlowingIce from '#lib/glowing-ice/GlowingIce.svelte';
	import Cuelume from '#lib/cuelume/Cuelume.svelte';
</script>

<!-- Interaction sounds for the public site (the playground stays silent): marked controls,
     and a navigate cue on every page move. -->
<Cuelume />

<div class="bg-black text-white contents">
	<GlowingIce rules={transitionRules}>
		{@render children()}
	</GlowingIce>
</div>
