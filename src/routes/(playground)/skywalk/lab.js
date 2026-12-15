/*
 * The Skywalk lab: the experiment's choices, as DialKit's panel takes them. Visitors switch them live
 * in the panel (LabDials.svelte); until it has loaded, and without JavaScript, the page runs on the
 * defaults. In dev, the panel's Save writes a choice back here as its default.
 */

/**
 * @typedef {{
 *   cancel: 'back' | 'cancel',
 *   spotlight: 'still' | 'glide' | 'stretch' | 'spring',
 *   hud: 'outline' | 'fill',
 *   dialog: 'lit' | 'quiet'
 * }} Lab
 */

/** @satisfies {import('dialkit/svelte').DialConfig} */
export const LAB = {
	/** How Cancel and Escape close the dialog (LogDialog). */
	cancel: {
		type: 'select',
		options: [
			{ value: 'back', label: 'Back to opener' },
			{ value: 'cancel', label: 'Into Cancel' }
		],
		default: 'back'
	},
	/** How the rails' spotlights move, on both rails at once (Spotlight). */
	spotlight: {
		type: 'select',
		options: [
			{ value: 'still', label: 'Still' },
			{ value: 'glide', label: 'Glide' },
			{ value: 'stretch', label: 'Stretch' },
			{ value: 'spring', label: 'Spring' }
		],
		default: 'glide'
	},
	/** How the HUD rail's spotlight looks. */
	hud: {
		type: 'select',
		options: [
			{ value: 'outline', label: 'Outline' },
			{ value: 'fill', label: 'Fill' }
		],
		default: 'outline'
	},
	/** How the dialog's fields and buttons light (LogDialog, Act read the root's data-dialog). */
	dialog: {
		type: 'select',
		options: [
			{ value: 'lit', label: 'Lit' },
			{ value: 'quiet', label: 'Quiet' }
		],
		default: 'quiet'
	}
};

/** The choices the page starts with. */
export const LAB_DEFAULTS = /** @type {Lab} */ (
	Object.fromEntries(Object.entries(LAB).map(([key, control]) => [key, control.default]))
);
