<!--
	A button in its nest. The body carries the visible outline; the nest sits underneath with an
	identical outline that stays hidden at rest, so only one edge is drawn (no double antialiasing).
	Pressed, the body zooms out and the nest's outline and fill show: dark under the ink buttons on
	the panels, lit green under the HUD buttons in the dialog.

	A link with `href`, a button without.
-->
<script>
	/**
	 * @type {{
	 *   href?: string,
	 *   hud?: boolean,
	 *   ghost?: boolean,
	 *   ref?: HTMLElement,
	 *   children: import('svelte').Snippet,
	 *   [attribute: string]: unknown
	 * }}
	 */
	let { href, hud = false, ghost = false, ref = $bindable(), children, ...rest } = $props();
</script>

{#if href}
	<a bind:this={ref} {href} class="act" class:hud class:ghost {...rest}>
		<span class="body">{@render children()}</span>
	</a>
{:else}
	<button bind:this={ref} type="button" class="act" class:hud class:ghost {...rest}>
		<span class="body">{@render children()}</span>
	</button>
{/if}

<style>
	/* The nest. */
	.act {
		height: 52px;
		padding: 0;
		display: inline-flex;
		align-items: stretch;
		border-radius: 14px;
		background: transparent;
		font: 400 16px/1 var(--font-ui);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-decoration: none;
		cursor: pointer;
		position: relative;
		isolation: isolate;
		transition:
			background-color 90ms ease,
			border-color 90ms ease;
	}
	/* The body, on top of it. */
	.body {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 24px;
		border-radius: 14px;
		transition:
			transform 120ms cubic-bezier(0.3, 0.7, 0.4, 1),
			background-color 90ms ease;
	}
	.act:active > .body {
		transform: scale(0.94);
	}

	/* Ink, on the light panels: outlined, with a dark nest under it. */
	.act:not(.hud) {
		border: 1px solid transparent;
		color: var(--ink);
	}
	.act:not(.hud) > .body {
		margin: -1px;
		border: 1px solid var(--ink);
		background: transparent;
	}
	.act:not(.hud):hover > .body {
		background: var(--ink-wash);
	}
	.act:not(.hud):active {
		background: var(--ink);
		border-color: var(--ink);
	}
	.act:not(.hud):active > .body {
		background: var(--key);
	}
	.act:not(.hud):focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	/* HUD: dark combiner glass with phosphor-green symbology. */
	.hud {
		border: 0.5px solid transparent;
		color: var(--hud);
		text-shadow: 0 0 6px var(--hud-glow);
		box-shadow: 0 10px 24px -14px var(--shadow);
	}
	.hud > .body {
		margin: -0.5px;
		border: 0.5px solid var(--hud-line);
		background: var(--hud-panel);
	}
	/* Glows sit on their own layers and fade in and out, so hover and press never repaint a shadow. */
	.hud::before,
	.hud::after {
		content: '';
		position: absolute;
		inset: -0.5px;
		border-radius: inherit;
		pointer-events: none;
		z-index: -1;
		opacity: 0;
		transition: opacity 160ms ease;
	}
	.hud::before {
		box-shadow: 0 0 16px var(--hud-glow);
	}
	.hud::after {
		box-shadow:
			0 0 4px var(--hud),
			0 0 16px var(--hud-glow),
			0 0 36px var(--hud-glow-soft);
		transition-duration: 90ms;
	}
	.hud:hover::before {
		opacity: 1;
	}
	.hud:focus-visible {
		outline: 2px solid var(--hud);
		outline-offset: 2px;
	}
	.hud.ghost {
		box-shadow: none;
	}
	.hud.ghost::before {
		display: none;
	}
	.hud.ghost > .body {
		background: transparent;
	}
	.hud.ghost:hover > .body,
	.hud.ghost:active > .body {
		background: var(--hud-fill);
	}
	.hud.ghost:active > .body {
		background: var(--hud-key);
	}
	/* The HUD nest: light green, and it shines while the key is held down. */
	.hud:not(.ghost):active > .body {
		background: var(--hud-key-solid);
	}
	.hud:active {
		background: var(--hud-nest-lit);
		border-color: var(--hud);
		box-shadow: none;
		transition-duration: 90ms;
	}
	.hud:active::before {
		opacity: 0;
		transition-duration: 90ms;
	}
	.hud:active::after {
		opacity: 1;
	}

	/* Squircle corners where the browser supports corner-shape; a squircle needs a larger radius to read the same size. */
	@supports (corner-shape: squircle) {
		.act,
		.body {
			border-radius: 22px;
			corner-shape: squircle;
		}
		.hud::before,
		.hud::after {
			corner-shape: squircle;
		}
	}
</style>
