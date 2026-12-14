import { createContext } from 'svelte';

/**
 * What the Skywalk layout offers its pages.
 * @typedef {object} Skywalk
 * @property {(opener: HTMLElement) => void} log opens the sighting dialog out of its opener
 * @property {(genus: string, species: string) => number} sightings saved on this visit
 * @property {() => string} error why the clouds cannot be drawn, or ''
 */

/** @type {[() => Skywalk, (context: Skywalk) => Skywalk]} */
export const [getSkywalk, setSkywalk] = createContext();
