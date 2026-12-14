<!--
	@component
	Cuelume for SvelteKit: mount once in a layout. It restores the visitor's sound preference,
	binds every data-cuelume-* control in the document (unbinding when the layout unmounts,
	hot reloads included) and plays `navigate` on client-side navigations, falling on Back,
	so moving between pages sounds without marking every internal link.
-->
<script>
	import { onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import { bind, play } from 'cuelume';
	import { navigationCue } from './navigation.js';
	import { sound } from './sound.svelte.js';

	/** @type {{ navigate?: boolean }} */
	let { navigate = true } = $props();

	onMount(() => {
		sound.restore();
		return bind();
	});

	// beforeNavigate runs a few microtasks after the click or key press that starts the move,
	// before the next page loads: the cue sounds at once, within the gesture's activation,
	// which is what lets audio start. A first cue the browser still blocks is dropped, and
	// cuelume starts audio on the next gesture.
	beforeNavigate((navigation) => {
		if (!navigate) return;
		const cue = navigationCue(navigation);
		if (cue) play('navigate', cue);
	});
</script>
