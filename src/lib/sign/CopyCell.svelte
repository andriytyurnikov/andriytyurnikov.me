<script>
	import { onDestroy } from 'svelte';

	/*
	 * The Copy Cell (DESIGN.md): a square as tall as its row, lying over the row's link just
	 * before the arrow. It copies an address, shows a check for a moment, and says what it
	 * copied. The host row is a grid whose link and cell share one area; the host sets the
	 * cell's size (--copy-size) and its distance from the row's end (--copy-end), and inverts
	 * the row while the cell is pointed at or focused. The cell then inverts back to enamel,
	 * and a small plate above it says what it copies. After a copy the host binds `copied`
	 * to show "Copied" in its row's label for as long as the check shows.
	 */

	/** @type {{ text: string, what: string, copied?: boolean }} */
	let { text, what, copied = $bindable() } = $props();

	// Copy and copied, drawn in the row arrows' 24 box.
	const COPY_GLYPH = 'M8.5 8.5H20.5V20.5H8.5Z M15.5 3.5H3.5V15.5';
	const COPIED_GLYPH = 'M3.5 12.5L9.5 18.5L20.5 6.5';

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
	<span class="tip" aria-hidden="true">{copied ? 'Copied' : `Copy ${what}`}</span>
</button>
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

	/* The tip: an enamel plate ruled in paint, standing just above the cell's row with its
	   right edge on the cell's, so it never runs past the row. It shows while the cell is
	   pointed at (where the device can hover) or focused from the keyboard, and reads
	   "Copied" after a copy, as the row's label does. */
	.tip {
		position: absolute;
		right: 0;
		bottom: calc(100% + var(--rule) + 0.375rem);
		z-index: 1;
		padding: 0.5rem 0.625rem;
		border: var(--rule) solid var(--paint);
		background: var(--enamel);
		color: var(--paint);
		font-size: 1rem;
		font-weight: 600;
		line-height: 1;
		white-space: nowrap;
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.12s ease-out;
	}

	.copy:focus-visible .tip {
		opacity: 1;
	}

	@media (hover: hover) {
		.copy:hover .tip {
			opacity: 1;
			transition-delay: 0.15s;
		}
	}
</style>
