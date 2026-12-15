<!--
	The Skywalk lab's DialKit panels: the lab's choices (lab.js) and the Spring spotlight's tuning
	(blob.js), for visitors too. The layout loads this after the page, so DialKit's weight (about
	115 KB gzipped, more than the rest of Skywalk's code) never holds up the first view; until it
	arrives, the page runs on the defaults.

	It mounts DialKit's root itself, once the panels have connected: a panel alone in a closed root
	is folded with it, and would stay folded once the other joined, if the root came first.

	dials hands the layout DialKit's live values, once, as it starts.
-->
<script>
	import { onMount } from 'svelte';
	import { createDialKit, DialRoot } from 'dialkit/svelte';

	import { DIALS } from './blob.js';
	import { LAB } from './lab.js';

	/** @type {{ dials?: { lab: object, spring: object } }} */
	let { dials = $bindable() } = $props();

	dials = {
		lab: createDialKit('Skywalk lab', LAB, { id: 'skywalk-lab' }),
		// Folded until wanted.
		spring: createDialKit('Spotlight spring', DIALS, {
			id: 'skywalk-spring',
			defaultCollapsed: true
		})
	};

	// The panels connect in effects of their own, before the template's DialRoot would: so the root
	// waits for this, which runs after them.
	let connected = $state(false);
	onMount(() => (connected = true));
</script>

<!-- Closed until asked for, top right: bottom right would cover the end of the rail on a phone. -->
{#if connected}
	<DialRoot productionEnabled position="top-right" defaultOpen={false} />
{/if}
