<script>
	import { onDestroy } from 'svelte';

	/*
	 * The Copy Cell (DESIGN.md): a square as tall as its row, lying over the row's link just
	 * before the arrow. It copies an address, shows a check for a moment, and says what it
	 * copied. The host row is a grid whose link and cell share one area; the host sets the
	 * cell's size (--copy-size) and its distance from the row's end (--copy-end), and inverts
	 * the row while the cell is pointed at or focused. The cell then inverts back to enamel.
	 */

	/** @type {{ text: string, what: string }} */
	let { text, what } = $props();

	// Copy and copied, drawn in the row arrows' 24 box.
	const COPY_GLYPH = 'M8.5 8.5H20.5V20.5H8.5Z M15.5 3.5H3.5V15.5';
	const COPIED_GLYPH = 'M3.5 12.5L9.5 18.5L20.5 6.5';

	let copied = $state(false);
	let status = $state('');
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let timer;

	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
			copied = true;
			status = `Copied the ${what}`;
		} catch {
			copied = false;
			status = `Couldn't copy the ${what}`;
		}
		clearTimeout(timer);
		timer = setTimeout(() => {
			copied = false;
			status = '';
		}, 1600);
	}

	onDestroy(() => clearTimeout(timer));
</script>

<button class="copy" type="button" aria-label="Copy the {what}" onclick={copy}>
	<svg viewBox="0 0 24 24" aria-hidden="true">
		<path d={copied ? COPIED_GLYPH : COPY_GLYPH} />
	</svg>
</button>
<span class="sr-only" role="status">{status}</span>

<style>
	.copy {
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
</style>
