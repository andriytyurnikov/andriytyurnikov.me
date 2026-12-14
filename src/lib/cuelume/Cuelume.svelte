<!--
	@component
	Cuelume for SvelteKit: mount once in a layout. It restores the visitor's sound preference,
	binds every data-cuelume-* control in the document (unbinding when the layout unmounts,
	hot reloads included), warms audio up once the page is idle, and plays `navigate` on
	client-side navigations, falling on Back, so moving between pages sounds without marking
	every internal link.

	`navigate` can also be a function from the navigation to the cue's options (or null for
	none), for a section whose moves mean more than forward and back: a zoom going deeper.
-->
<script>
	import { onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import { bind, play } from 'cuelume';
	import { navigationCue } from './navigation.js';
	import { sound } from './sound.svelte.js';

	/**
	 * @type {{
	 *   navigate?: boolean | ((navigation: import('@sveltejs/kit').BeforeNavigate) => import('cuelume').PlayOptions | null)
	 * }}
	 */
	let { navigate = true } = $props();

	onMount(() => {
		sound.restore();
		const unbind = bind();
		// Audio warms up once the page has settled, not in the click that first sounds; and the
		// visitor's first press, a click's length before its navigation, builds cuelume's output.
		const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1000));
		const cancel = window.cancelIdleCallback ?? clearTimeout;
		const warming = idle(() => sound.warm(), { timeout: 2000 });
		const press = () => sound.warm();
		window.addEventListener('pointerdown', press, { capture: true, once: true, passive: true });
		return () => {
			cancel(warming);
			window.removeEventListener('pointerdown', press, true);
			unbind();
		};
	});

	// beforeNavigate runs a few microtasks after the click or key press that starts the move,
	// before the next page loads: the cue sounds at once, within the gesture's activation,
	// which is what lets audio start. A first cue the browser still blocks is dropped, and
	// cuelume starts audio on the next gesture.
	beforeNavigate((navigation) => {
		if (!navigate) return;
		const cue = typeof navigate === 'function' ? navigate(navigation) : navigationCue(navigation);
		if (cue) play('navigate', cue);
	});
</script>
