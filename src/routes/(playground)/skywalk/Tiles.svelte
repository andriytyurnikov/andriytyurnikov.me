<!--
	A grid of tiles, each a link one level deeper. Like the buttons, a tile is a body in a nest: the
	nest's edge shows only while the body is pressed.
-->
<script>
	/** @type {{ items: { href: string, title: string, sub: string }[], two?: boolean }} */
	let { items, two = false } = $props();
</script>

<div class="tiles" class:two>
	{#each items as item (item.href)}
		<a class="tile" href={item.href}>
			<span class="body"><b>{item.title}</b><span class="sub">{item.sub}</span></span>
		</a>
	{/each}
</div>

<style>
	.tiles {
		width: 100%;
		margin-top: 12px;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 12px;
	}
	.tiles.two {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.tile {
		min-width: 0;
		box-sizing: border-box;
		border: 0.5px solid transparent;
		border-radius: 16px;
		transition: border-color 90ms ease;
		color: var(--ink);
		text-align: left;
		text-decoration: none;
		cursor: zoom-in;
		display: flex;
		align-items: stretch;
	}
	.tile > .body {
		flex: 1;
		min-width: 0;
		margin: -0.5px;
		padding: 14px 16px 15px;
		border: 0.5px solid var(--tile-edge);
		border-radius: 16px;
		background: var(--tile);
		display: flex;
		flex-direction: column;
		gap: 6px;
		transition:
			transform 120ms cubic-bezier(0.3, 0.7, 0.4, 1),
			background-color 160ms ease;
	}
	.tile:hover > .body {
		background: var(--tile-hover);
	}
	.tile:active > .body {
		transform: scale(0.96);
	}
	.tile:active {
		border-color: var(--tile-edge);
	}
	.tile:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}
	b {
		font-size: 20px;
		font-weight: 700;
	}
	.sub {
		font-size: 16px;
		line-height: 1.45;
		color: var(--ink-mute);
	}
	@media (max-width: 560px) {
		.tiles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		b {
			font-size: 17px;
		}
		.sub {
			font-size: 14px;
		}
	}
	@supports (corner-shape: squircle) {
		.tile,
		.tile > .body {
			border-radius: 28px;
			corner-shape: squircle;
		}
	}
</style>
