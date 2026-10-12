<script>
	/*
	 * A code sample: a deep-ice panel, its corner cut like a facet, the file it belongs to
	 * above it. Long lines scroll inside the panel, which takes keyboard focus for that.
	 */

	/** @type {{ code: string, file?: string }} */
	let { code, file } = $props();
</script>

<figure class="code">
	{#if file}<figcaption>{file}</figcaption>{/if}
	<!-- A panel that scrolls sideways must be reachable from the keyboard to be scrolled. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" aria-label={file ? `Code: ${file}` : 'Code'}><code>{code}</code></pre>
</figure>

<style>
	.code {
		margin-block: 1.25rem 1.75rem;
	}

	figcaption {
		margin-bottom: 0.5rem;
		color: var(--gi-ink-2);
		font-family: var(--gi-mono);
		font-size: 0.8125rem;
		font-stretch: 87.5%;
	}

	pre {
		overflow-x: auto;
		padding: 1.125rem 1.25rem;
		background: var(--gi-deep);
		color: var(--gi-deep-ink);
		font-family: var(--gi-mono);
		font-size: 0.8125rem;
		font-stretch: 87.5%;
		line-height: 1.7;
		tab-size: 2;
		clip-path: var(--gi-facet);
		scrollbar-color: var(--gi-deep-dim) var(--gi-deep);
	}

	pre::selection,
	pre :global(::selection) {
		background: var(--gi-glow);
		color: var(--gi-deep);
	}

	/* The panel is clipped at its corner, so its focus ring goes inside it. */
	pre:focus-visible {
		outline: 0.125rem solid var(--gi-glow);
		outline-offset: -0.375rem;
	}
</style>
