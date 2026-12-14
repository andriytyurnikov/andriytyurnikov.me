<!--
	Log a sighting: the HUD dialog experiment. It grows out of the button that opened it: 0-250 ms
	the shape travels to the dialog's place and goes dark, still with the button's ink outline;
	250-500 ms the frame turns HUD green and glows while the content fades in. The overlay only dims
	to its resting tint.

	Ways out. Save files the dialog back into the button that opened it (green to ink, then home).
	Cancel and Escape use `cancelStyle`:
	  back:   the opening in reverse: glow off and edge to ink, content fades, then the frame travels
	          back into the button that opened it (500 ms);
	  cancel: the frame shrinks onto the Cancel button, which shines like a pressed HUD nest, then
	          fades.
-->
<script>
	import { MediaQuery } from 'svelte/reactivity';

	import Act from './Act.svelte';

	/**
	 * @type {{
	 *   title: string,
	 *   cancelStyle: string,
	 *   open?: boolean,
	 *   onsave: (entry: { where: string, when: string, notes: string }) => void
	 * }}
	 */
	let { title, cancelStyle, open = $bindable(false), onsave } = $props();

	const reduce = new MediaQuery('prefers-reduced-motion: reduce');

	/** @type {HTMLDialogElement} */
	let dlg;
	/** @type {HTMLFormElement} */
	let form;
	/** @type {HTMLInputElement} */
	let whereInput;
	/** @type {HTMLInputElement} */
	let whenInput;
	/** @type {HTMLTextAreaElement} */
	let notesInput;
	/** @type {HTMLElement | undefined} */
	let cancelBtn = $state();
	/** Edge and glow layers: each one only ever fades, which the compositor does without repainting. */
	/** @type {Record<string, HTMLElement>} */
	const layers = {};

	const EASE_OUT = 'cubic-bezier(0.4, 0, 0.2, 1)';
	const EASE_FILL = 'cubic-bezier(0.33, 1, 0.68, 1)';
	const EASE_IN = 'cubic-bezier(0.5, 0, 0.75, 0)';
	const EASE_BACK_FADE = 'cubic-bezier(0.32, 0, 0.67, 0)';
	const EASE_BACK_TRAVEL = 'cubic-bezier(0.8, 0, 0.6, 1)';
	const EASE_PULL = 'cubic-bezier(0.65, 0, 0.35, 1)';
	const PANEL = 'rgba(4, 16, 10, 0.39)';
	const PANEL_CLEAR = 'rgba(4, 16, 10, 0)';
	const LIT = 'rgb(124, 255, 154)';
	const LIT_CLEAR = 'rgba(124, 255, 154, 0)';

	/** @type {HTMLElement | null} */
	let opener = null;
	/** @type {Animation[]} */
	let anims = [];
	let closing = false;

	const stop = () => {
		anims.forEach((a) => a.cancel());
		anims = [];
	};
	/** @param {HTMLElement} el */
	const box = (el) => {
		const r = el.getBoundingClientRect();
		const rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
		return {
			top: r.top + 'px',
			left: r.left + 'px',
			width: r.width + 'px',
			height: r.height + 'px',
			borderRadius: rad + 'px'
		};
	};
	/**
	 * @param {HTMLElement} el
	 * @param {Keyframe[]} frames
	 * @param {KeyframeAnimationOptions} opts
	 */
	const play = (el, frames, opts) => {
		const a = el.animate(frames, opts);
		anims.push(a);
		return a;
	};
	/**
	 * @param {Record<string, Keyframe[]>} frames
	 * @param {number} ms
	 */
	const playLayers = (frames, ms) =>
		Object.keys(frames).forEach((k) => play(layers[k], frames[k], { duration: ms, fill: 'both' }));
	/** @param {HTMLElement | null} b */
	const usable = (b) => !!b && b.isConnected && b.offsetParent !== null;

	/**
	 * Opens the dialog out of the element that asked for it.
	 * @param {HTMLElement} from
	 */
	export function show(from) {
		form.reset();
		const d = new Date();
		whenInput.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
			.toISOString()
			.slice(0, 16);
		stop();
		closing = false;
		opener = from;
		dlg.classList.remove('inked', 'scrim-out', 'scrim-out-hold', 'scrim-out-back');
		if (!reduce.current) dlg.classList.add('scrim-in');
		dlg.showModal();
		open = true;
		whereInput.focus();
		if (reduce.current || !usable(opener)) {
			play(dlg, [{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' });
			return;
		}
		const to = box(dlg);
		const start = box(from);
		const pad = getComputedStyle(dlg).padding;
		dlg.classList.add('morph', 'inked');
		const grow = play(
			dlg,
			[
				{
					...start,
					padding: '0px',
					backgroundColor: PANEL_CLEAR,
					backdropFilter: 'blur(0px)',
					easing: EASE_OUT
				},
				{ ...to, padding: pad, backgroundColor: PANEL, backdropFilter: 'blur(16px)', offset: 0.5 },
				{ ...to, padding: pad, backgroundColor: PANEL, backdropFilter: 'blur(16px)' }
			],
			{ duration: 500, fill: 'both' }
		);
		// Ink edge throughout; the green edge and its glow fade in over it in the second half.
		const lightUp = [
			{ opacity: 0 },
			{ opacity: 0, offset: 0.5, easing: EASE_FILL },
			{ opacity: 1 }
		];
		playLayers({ edge: lightUp, glow: lightUp }, 500);
		play(
			form,
			[
				{ opacity: 0 },
				{ opacity: 0, offset: 0.52, easing: EASE_FILL },
				{ opacity: 1, offset: 0.85 },
				{ opacity: 1 }
			],
			{ duration: 500, fill: 'both' }
		);
		grow.finished
			.then(() => {
				dlg.classList.remove('morph', 'inked');
				stop();
			})
			.catch(() => {
				/* interrupted */
			});
	}

	/** @param {string} mode home, back or cancel */
	const close = (mode) => {
		if (!dlg.open || closing) return;
		stop();
		dlg.classList.remove('morph', 'inked');
		if (reduce.current) {
			dlg.close();
			return;
		}
		if ((mode === 'home' || mode === 'back') && !usable(opener)) mode = 'cancel';
		const from = box(dlg);
		const pad = getComputedStyle(dlg).padding;
		const lit = { ...from, padding: pad, backgroundColor: PANEL, backdropFilter: 'blur(16px)' };
		const flat = { padding: '0px', backdropFilter: 'blur(0px)' };
		closing = true;
		/** @type {number} */
		let ms;
		/** @type {Keyframe[]} */
		let frames;
		/** @type {Record<string, Keyframe[]>} */
		let layerFrames;
		let scrim = 'scrim-out-hold';
		/** @type {Keyframe[]} */
		let fade = [{ opacity: 1 }, { opacity: 0, offset: 0.3 }, { opacity: 0 }];
		if (mode === 'home') {
			ms = 250;
			scrim = 'scrim-out';
			const homeBox = box(/** @type {HTMLElement} */ (opener));
			frames = [
				{ ...lit, easing: EASE_FILL },
				{ ...lit, offset: 0.4, easing: EASE_IN },
				{ ...homeBox, ...flat, backgroundColor: PANEL_CLEAR }
			];
			const off = [{ opacity: 1, easing: EASE_FILL }, { opacity: 0, offset: 0.4 }, { opacity: 0 }];
			layerFrames = { edge: off, glow: off };
			dlg.classList.add('inked');
		} else if (mode === 'back') {
			// Every keyframe, offset and easing of the opening, mirrored.
			ms = 500;
			scrim = 'scrim-out-back';
			const homeBox = box(/** @type {HTMLElement} */ (opener));
			frames = [
				{ ...lit, easing: EASE_BACK_FADE },
				{ ...lit, offset: 0.5, easing: EASE_BACK_TRAVEL },
				{ ...homeBox, ...flat, backgroundColor: PANEL_CLEAR }
			];
			const off = [
				{ opacity: 1, easing: EASE_BACK_FADE },
				{ opacity: 0, offset: 0.5 },
				{ opacity: 0 }
			];
			layerFrames = { edge: off, glow: off };
			dlg.classList.add('inked');
			fade = [
				{ opacity: 1 },
				{ opacity: 1, offset: 0.15, easing: EASE_BACK_FADE },
				{ opacity: 0, offset: 0.48 },
				{ opacity: 0 }
			];
		} else {
			ms = 500;
			const cancelBox = box(/** @type {HTMLElement} */ (cancelBtn));
			frames = [
				{ ...lit, easing: EASE_PULL },
				{ ...cancelBox, ...flat, backgroundColor: PANEL_CLEAR, offset: 0.6, easing: EASE_FILL },
				{ ...cancelBox, ...flat, backgroundColor: LIT, offset: 0.72, easing: EASE_FILL },
				{ ...cancelBox, ...flat, backgroundColor: LIT_CLEAR }
			];
			// Green edge until the shine, then out; the glow hands over to the brighter shine as the
			// frame lands.
			layerFrames = {
				edge: [{ opacity: 1 }, { opacity: 1, offset: 0.72, easing: EASE_FILL }, { opacity: 0 }],
				glow: [
					{ opacity: 1 },
					{ opacity: 1, offset: 0.6, easing: EASE_FILL },
					{ opacity: 0, offset: 0.72 },
					{ opacity: 0 }
				],
				shine: [
					{ opacity: 0 },
					{ opacity: 0, offset: 0.6, easing: EASE_FILL },
					{ opacity: 1, offset: 0.72, easing: EASE_FILL },
					{ opacity: 0 }
				]
			};
		}
		dlg.classList.add('morph');
		const main = play(dlg, frames, { duration: ms, fill: 'both' });
		playLayers(layerFrames, ms);
		play(form, fade, { duration: ms, fill: 'both' });
		// Overlay: Save clears it in 250 ms; Back mirrors the opening's dimming; Into Cancel holds it
		// briefly, then clears it.
		dlg.classList.remove('scrim-in');
		dlg.classList.add(scrim);
		main.finished
			.then(() => {
				closing = false;
				dlg.close();
				dlg.classList.remove(
					'morph',
					'inked',
					'scrim-in',
					'scrim-out',
					'scrim-out-hold',
					'scrim-out-back'
				);
				stop();
			})
			.catch(() => {
				closing = false;
			});
	};

	/** @param {SubmitEvent} e */
	const save = (e) => {
		e.preventDefault();
		if (!form.reportValidity()) return;
		onsave({
			where: whereInput.value.trim(),
			when: whenInput.value,
			notes: notesInput.value.trim()
		});
		close('home');
	};
</script>

<dialog
	class="hud-dlg"
	bind:this={dlg}
	aria-labelledby="sw-logtitle"
	oncancel={(e) => {
		e.preventDefault();
		close(cancelStyle);
	}}
	onclose={() => (open = false)}
>
	<span class="dlg-layer dlg-glow" bind:this={layers.glow} aria-hidden="true"></span>
	<span class="dlg-layer dlg-shine" bind:this={layers.shine} aria-hidden="true"></span>
	<span class="dlg-layer dlg-ink" bind:this={layers.ink} aria-hidden="true"></span>
	<span class="dlg-layer dlg-edge" bind:this={layers.edge} aria-hidden="true"></span>
	<form method="dialog" bind:this={form} onsubmit={save}>
		<span class="eyebrow">{title}</span>
		<h2 id="sw-logtitle">Log a sighting</h2>
		<label for="sw-where">Where</label>
		<input
			id="sw-where"
			name="where"
			type="text"
			autocomplete="off"
			placeholder="City or coordinates"
			required
			bind:this={whereInput}
		/>
		<label for="sw-when">When</label>
		<input id="sw-when" name="when" type="datetime-local" required bind:this={whenInput} />
		<label for="sw-notes">Notes</label>
		<textarea
			id="sw-notes"
			name="notes"
			rows="3"
			placeholder="Shape, height, light, anything that stood out"
			bind:this={notesInput}></textarea>
		<div class="dlg-actions">
			<Act hud ghost bind:ref={cancelBtn} onclick={() => close(cancelStyle)}>Cancel</Act>
			<Act hud type="submit">Save sighting</Act>
		</div>
	</form>
</dialog>

<style>
	.hud-dlg {
		width: min(560px, calc(100% - 32px));
		max-height: calc(100% - 32px);
		box-sizing: border-box;
		/* Centred as a modal dialog is by default: the playground's Tailwind preflight zeroes every margin. */
		margin: auto;
		padding: 28px 30px 30px;
		border: 1px solid transparent;
		border-radius: 24px;
		background: var(--hud-panel);
		color: var(--hud);
		color-scheme: dark;
		font-family: var(--font-ui);
		-webkit-backdrop-filter: blur(16px);
		backdrop-filter: blur(16px);
		/* The edge and glow are drawn by the layers below, so they fade without repainting. The form scrolls instead of
		   the dialog, so nothing clips the glow. */
		overflow: visible;
	}
	.hud-dlg:global([open]) {
		display: flex;
		flex-direction: column;
	}
	.dlg-layer {
		position: absolute;
		inset: -1px;
		box-sizing: border-box;
		border-radius: inherit;
		pointer-events: none;
		z-index: 0;
	}
	/* Glowing frame: a tight bright halo, a wider soft one, and a faint inner glow along the edge. */
	.dlg-glow {
		box-shadow:
			0 0 3px var(--hud),
			0 0 14px var(--hud-glow),
			0 0 40px var(--hud-glow-soft),
			inset 0 0 12px var(--hud-glow-soft),
			0 30px 60px -30px var(--shadow);
	}
	/* The flash when the frame lands on Cancel. */
	.dlg-shine {
		opacity: 0;
		box-shadow:
			0 0 6px var(--hud),
			0 0 20px rgba(60, 255, 100, 0.6),
			0 0 44px rgba(60, 255, 100, 0.3);
	}
	/* Ink edge under the green one: fading the green over it gives the same colour change as animating the border. */
	.dlg-ink {
		opacity: 0;
		border: 1px solid var(--ink);
	}
	.hud-dlg:global(.inked) .dlg-ink {
		opacity: 1;
	}
	.dlg-edge {
		border: 1px solid var(--hud);
	}
	/* The script toggles these classes, so they are global to survive Svelte's unused-selector pruning.
	   Overlay fades run as CSS animations on ::backdrop (script cannot animate ::backdrop in every browser). */
	.hud-dlg:global(.scrim-in)::backdrop {
		animation: scrim-in 500ms cubic-bezier(0.33, 1, 0.68, 1) both;
	}
	.hud-dlg:global(.scrim-out)::backdrop {
		animation: scrim-out 250ms cubic-bezier(0.33, 1, 0.68, 1) both;
	}
	.hud-dlg:global(.scrim-out-hold)::backdrop {
		animation: scrim-out-hold 500ms linear both;
	}
	/* Back to opener: the opening's dimming played in reverse (its ease-out mirrored into an ease-in). */
	.hud-dlg:global(.scrim-out-back)::backdrop {
		animation: scrim-out 500ms cubic-bezier(0.32, 0, 0.67, 0) both;
	}
	/* The overlay fades by opacity; its tint and 3 px blur stay fixed, so the screen is never re-blurred mid-fade. */
	@keyframes scrim-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes scrim-out {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	@keyframes scrim-out-hold {
		0%,
		10% {
			opacity: 1;
			animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
		}
		100% {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hud-dlg::backdrop {
			animation: none !important;
		}
	}
	/* Opening and closing are driven from script (show / close): the frame grows out of the pressed button and back. */
	.hud-dlg:global(.morph) {
		position: fixed;
		inset: auto;
		margin: 0;
	}
	.hud-dlg:global(.morph) form {
		overflow: hidden;
	}
	.hud-dlg::backdrop {
		background: var(--hud-scrim, rgba(2, 10, 6, 0.5));
		-webkit-backdrop-filter: blur(3px);
		backdrop-filter: blur(3px);
	}
	/* The form is the scroll box on short screens; its 16 px bleed keeps focus rings inside the scroll area. */
	form {
		position: relative;
		z-index: 1;
		flex: 1 1 auto;
		min-height: 0;
		overflow: auto;
		margin: -16px;
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	form > * {
		flex-shrink: 0;
	}
	.eyebrow {
		font-family: var(--font-ui);
		font-size: 14px;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--hud);
		opacity: 0.75;
	}
	h2 {
		margin: 0 0 6px;
		font: 600 28px/1.15 var(--font-display);
		color: var(--hud);
		text-shadow: 0 0 8px var(--hud-glow);
	}
	label {
		margin-top: 4px;
		font-size: 13px;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--hud);
		opacity: 0.85;
	}
	input,
	textarea {
		box-sizing: border-box;
		width: 100%;
		padding: 12px 14px;
		border: 0.5px solid var(--hud-line);
		border-radius: 12px;
		background: var(--hud-fill);
		color: var(--hud);
		caret-color: var(--hud);
		font: 400 18px/1.4 var(--font-ui);
		resize: vertical;
	}
	input::placeholder,
	textarea::placeholder {
		color: var(--hud-faint);
	}
	input:focus-visible,
	textarea:focus-visible {
		outline: 2px solid var(--hud);
		outline-offset: 1px;
		box-shadow: 0 0 12px var(--hud-glow);
	}
	input::-webkit-calendar-picker-indicator {
		filter: invert(72%) sepia(90%) saturate(600%) hue-rotate(70deg);
		cursor: pointer;
	}
	.dlg-actions {
		margin-top: 12px;
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 10px;
	}
	@supports (corner-shape: squircle) {
		.dlg-layer {
			corner-shape: squircle;
		}
		.hud-dlg {
			border-radius: 48px;
			corner-shape: squircle;
		}
		input,
		textarea {
			border-radius: 20px;
			corner-shape: squircle;
		}
	}
</style>
