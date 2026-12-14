<!--
	The head of a panel: the backlink that zooms out to the level above, an eyebrow and the title.
	The title takes focus when its panel lands.
-->
<script>
	/**
	 * @type {{ depth: number, eyebrow: string, title: string, back?: { href: string, label: string } }}
	 */
	let { depth, eyebrow, title, back } = $props();
</script>

{#if back}
	<a class="back" href={back.href}>
		<svg
			width="16"
			height="16"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M19 12H5M11 6l-6 6 6 6"></path>
		</svg><span class="sr-only">Back to </span><span class="to">{back.label}</span>
	</a>
{/if}
<span class="eyebrow">{eyebrow}</span>
<h1 id="sw-title-{depth}" tabindex="-1">{title}</h1>

<style>
	.eyebrow {
		font-family: var(--font-ui);
		font-size: 14px;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-mute);
	}
	h1 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 32px;
		line-height: 1.1;
		font-weight: 600;
		letter-spacing: 0;
		text-wrap: balance;
	}
	h1:focus {
		outline: none;
	}
	/* Backlink: zooms back out to the parent level, landing where it came from. */
	.back {
		align-self: flex-start;
		max-width: 100%;
		min-height: 36px;
		margin: -12px 0 -2px -12px;
		padding: 0 12px 0 8px;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		box-sizing: border-box;
		border-radius: 12px;
		color: var(--ink);
		font: 400 16px/1 var(--font-ui);
		text-decoration: none;
		cursor: zoom-out;
		transition: background-color 120ms ease;
	}
	svg {
		flex: none;
	}
	.to {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.back:hover {
		background: var(--ink-wash);
	}
	.back:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
		border: 0;
	}
	@media (max-width: 560px) {
		h1 {
			font-size: 26px;
		}
	}
	@supports (corner-shape: squircle) {
		.back {
			border-radius: 20px;
			corner-shape: squircle;
		}
	}
</style>
