// Interaction sounds for SvelteKit: everything cuelume exports, and what it leaves to the app.
// Cuelume is the component's other name.
export * from 'cuelume';
export { default as InteractionSounds, default as Cuelume } from './InteractionSounds.svelte';
export { navigationCue } from './navigation.js';
export { sound } from './sound.svelte.js';
// Cuelume's own, keeping to the layout's levels: these take the place of the ones above.
export { play, press, setVolume } from './voice.js';
