<!--
	A button in its nest (components.nest.css). Pressed, the body shrinks into the nest and the nest
	shows: dark under the ink buttons on the panels, lit green under the HUD buttons in the dialog.

	A link with `href`, a button without.

	With the lab's Dialog on Quiet (DialKit's Skywalk lab panel, read from data-dialog on the
	Skywalk root), a HUD button is not pressed into its nest but filled: lit green, dark type,
	glowing.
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
	<a bind:this={ref} {href} class="act ui-nest ui-squircle" class:hud class:ghost {...rest}>
		<span class="ui-nest-body">{@render children()}</span>
	</a>
{:else}
	<button
		bind:this={ref}
		type="button"
		class="act ui-nest ui-squircle"
		class:hud
		class:ghost
		{...rest}
	>
		<span class="ui-nest-body">{@render children()}</span>
	</button>
{/if}

<style>
	.act {
		--round: 14px;
		--squircle: 22px;
		height: 52px;
		font: 400 16px/1 var(--font-ui);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-decoration: none;
		cursor: pointer;
	}
	.ui-nest-body {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 24px;
	}

	/* Ink, on the light panels: outlined, with a dark nest under it. */
	.act:not(.hud) {
		--nest-line: var(--ink);
		--nest-fill-hover: var(--ink-wash);
		--nest-fill-pressed: var(--key);
		--nest-well: var(--ink);
		color: var(--ink);
	}
	.act:not(.hud):focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	/* HUD: dark combiner glass with phosphor-green symbology, and a light green nest that shines while
	   the key is held down. */
	.hud {
		--nest-edge: 0.5px;
		--nest-line: var(--hud-line);
		--nest-fill: var(--hud-panel);
		--nest-fill-pressed: var(--hud-key-solid);
		--nest-well: var(--hud-nest-lit);
		--nest-well-line: var(--hud);
		color: var(--hud);
		text-shadow: 0 0 6px var(--hud-glow);
	}
	.hud.ghost {
		--nest-fill: transparent;
		--nest-fill-hover: var(--hud-fill);
		--nest-fill-pressed: var(--hud-key);
	}
	/* Glows sit on their own layers and fade in and out, so hover and press never repaint a shadow. */
	.hud::before,
	.hud::after {
		content: '';
		position: absolute;
		inset: -0.5px;
		border-radius: inherit;
		corner-shape: inherit;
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
	.hud.ghost::before {
		display: none;
	}
	.hud:active::before {
		opacity: 0;
		transition-duration: 90ms;
	}
	.hud:active::after {
		opacity: 1;
	}

	/* Filled, not pressed: the body stays its size, no nest shows, and it fills with lit green. */
	:global(.skywalk[data-dialog='quiet']) .hud {
		--nest-press: 1;
		--nest-well: transparent;
		--nest-well-line: transparent;
		--nest-fill-pressed: var(--hud-nest-lit);
		transition: color 90ms ease;
	}
	:global(.skywalk[data-dialog='quiet']) .hud:active {
		--nest-line: var(--hud);
		color: var(--hud-key-solid);
		text-shadow: none;
	}
</style>
