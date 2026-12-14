<script>
	import { onDestroy } from 'svelte';
	import { play } from 'cuelume';
	import { sound } from '#lib/cuelume/sound.svelte.js';

	/*
	 * The Copy Cell (DESIGN.md): a square as tall as its row, lying over the row's link just
	 * before the arrow. It copies an address, shows a check for a moment, and says what it
	 * copied. The host row is a grid whose link and cell share one area; the host sets the
	 * cell's size (--copy-size) and its distance from the row's end (--copy-end), and inverts
	 * the row while the cell is pointed at or focused. The cell then inverts back to enamel,
	 * and a plate joined to its left says what it copies. After a copy the plate says
	 * "Copied" for as long as the check shows, on every screen (on a phone it takes the row's
	 * end instead, the cell and the arrow); the row's label is never touched. Where the browser refuses the clipboard, the address itself takes the label's
	 * place, selected, to be copied by hand, until the visitor moves on.
	 */

	/** @type {{ text: string, what: string }} */
	let { text, what } = $props();

	// Copy and copied, drawn in the row arrows' 24 box.
	const COPY_GLYPH = 'M8.5 8.5H20.5V20.5H8.5Z M15.5 3.5H3.5V15.5';
	const COPIED_GLYPH = 'M3.5 12.5L9.5 18.5L20.5 6.5';

	// The tip sits in the row beside the medium's name, so it names only the kind of
	// address: "Copy link", "Copy address".
	const tip = $derived(`Copy ${what.split(' ').at(-1)}`);

	let copied = $state(false);
	let status = $state('');
	let refused = $state(false);
	/** @type {HTMLButtonElement | undefined} */
	let button;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let timer;

	// A copy sounds when it lands, not as it is pressed (cuelume: copy to clipboard is a
	// subtle success); a refusal, with the address left selected to copy by hand, is a
	// subtle ready. Audio starts inside the click, since the cue plays after an await.
	async function copy() {
		clearTimeout(timer);
		sound.prime();
		try {
			await navigator.clipboard.writeText(text);
			play('success', { emphasis: 'subtle' });
			refused = false;
			copied = true;
			status = `Copied the ${what}`;
			timer = setTimeout(() => {
				copied = false;
				status = '';
			}, 1600);
		} catch {
			play('ready', { emphasis: 'subtle' });
			copied = false;
			refused = true;
			status = `Couldn't copy the ${what}. It's selected in its row, to copy by hand.`;
		}
	}

	/** The address arrives focused and selected, its start in view. @param {HTMLInputElement} input */
	function selectOnArrival(input) {
		input.focus();
		selectAll(input);
	}

	/** @param {HTMLInputElement} input */
	function selectAll(input) {
		input.setSelectionRange(0, input.value.length, 'backward');
		input.scrollLeft = 0;
	}

	/** Escape puts the address away and returns to the cell. @param {KeyboardEvent} event */
	function escape(event) {
		if (event.key !== 'Escape') return;
		dismiss();
		button?.focus();
	}

	function dismiss() {
		refused = false;
		status = '';
	}

	onDestroy(() => clearTimeout(timer));
</script>

<button
	class={['copy', copied && 'copy--copied']}
	type="button"
	aria-label="Copy the {what}"
	onclick={copy}
	bind:this={button}
>
	<svg viewBox="0 0 24 24" aria-hidden="true">
		<path d={copied ? COPIED_GLYPH : COPY_GLYPH} />
	</svg>
	{#if !refused}<span class="tip" aria-hidden="true">
			{copied ? 'Copied' : tip}{#if copied}<svg class="tip-check" viewBox="0 0 24 24">
					<path d={COPIED_GLYPH} />
				</svg>{/if}
		</span>{/if}
</button>
{#if refused}
	<input
		class="address"
		{@attach selectOnArrival}
		value={text}
		readonly
		aria-label="The {what}"
		onfocus={(event) => selectAll(event.currentTarget)}
		onblur={dismiss}
		onkeydown={escape}
	/>
{/if}
<span class="sr-only" role="status">{status}</span>

<style>
	.copy {
		position: relative;
		grid-area: 1 / 1;
		justify-self: end;
		display: grid;
		place-items: center;
		width: var(--copy-size);
		height: var(--copy-size);
		margin-right: var(--copy-end);
		color: inherit;
		cursor: pointer;
		transition:
			background-color 0.12s ease-out,
			color 0.12s ease-out;
	}

	/* The glyph's stroke matches the row arrow's (0.2rem). */
	svg {
		width: 1.5rem;
		height: 1.5rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 3.25;
	}

	/* Inside the inverted row the cell inverts back: an enamel square, its glyph in paint.
	   Hover only where the device can hover; on touch, while pressed. */
	.copy:focus-visible,
	.copy:active {
		background: var(--enamel);
		color: var(--paint);
		outline: none;
	}

	@media (hover: hover) {
		.copy:hover {
			background: var(--enamel);
			color: var(--paint);
		}
	}

	/* The tip: an enamel plate as tall as the cell, joined to its left inside the inverted
	   row, so the cell reads as one enamel band with its action named. It shows while the
	   cell is pointed at (where the device can hover) or focused from the keyboard. After a
	   copy it says "Copied" for 1.6s wherever the visitor is, touch too, and the cell turns
	   enamel with it, so plate and cell read as one band. It fades in, and goes at once, so
	   "Copied" never fades out as "Copy link". */
	.tip {
		position: absolute;
		inset-block: 0;
		right: 100%;
		z-index: 1;
		display: flex;
		align-items: center;
		padding-inline: 0.75rem 0.25rem;
		background: var(--enamel);
		color: var(--paint);
		font-size: 1rem;
		font-weight: 600;
		line-height: 1;
		white-space: nowrap;
		pointer-events: none;
		opacity: 0;
	}

	.copy:focus-visible .tip {
		opacity: 1;
		transition: opacity 0.12s ease-out;
	}

	@media (hover: hover) {
		.copy:hover .tip {
			opacity: 1;
			transition: opacity 0.12s ease-out 0.15s;
		}
	}

	.copy--copied {
		background: var(--enamel);
		color: var(--paint);
	}

	.copy.copy--copied .tip {
		opacity: 1;
		transition: none;
	}

	.tip-check {
		display: none;
	}

	/* A refused copy: the address on an enamel plate over the row's label, from the row's
	   start to the cell, selected and ready to copy by hand. A long address scrolls inside. */
	.address {
		grid-area: 1 / 1;
		z-index: 1;
		min-width: 0;
		margin-right: calc(var(--copy-size) + var(--copy-end));
		padding-inline: 0.75rem;
		border: 0;
		background: var(--enamel);
		color: var(--paint);
		font-size: 1rem;
		font-weight: 600;
		outline: none;
	}

	/* A phone-wide row has no room for a plate beside every label (and a phone doesn't
	   hover). There "Copied" takes the row's end instead: the plate covers the cell and the
	   arrow, the word over the cell, a check where the arrow was. The label stays clear. */
	@media (max-width: 506px) {
		.copy:not(.copy--copied) .tip {
			display: none;
		}

		.copy--copied .tip {
			right: calc(var(--copy-end) * -1);
			left: 0;
			justify-content: space-between;
			padding-inline: 0.5rem 0.0625rem;
		}

		.copy--copied > svg {
			visibility: hidden;
		}

		.tip-check {
			display: block;
		}
	}
</style>
