<!--
	A grid of tiles, each a link one level deeper. Like the buttons, a tile is a body in a nest
	(components.nest.css): the nest's edge shows only while the body is pressed.
-->
<script>
	/** @type {{ items: { href: string, title: string, sub: string }[], two?: boolean }} */
	let { items, two = false } = $props();
</script>

<div class="tiles" class:two class:one={items.length === 1}>
	{#each items as item (item.href)}
		<a class="tile ui-nest ui-squircle" href={item.href}>
			<span class="ui-nest-body"><b>{item.title}</b><span class="sub">{item.sub}</span></span>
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
	/* A lone tile keeps a tile's width, centred. */
	.tiles.one {
		grid-template-columns: minmax(0, 260px);
		justify-content: center;
	}
	.tile {
		--round: 16px;
		--squircle: 28px;
		--nest-edge: 0.5px;
		--nest-line: var(--tile-edge);
		--nest-fill: var(--tile);
		--nest-fill-hover: var(--tile-hover);
		--nest-well: transparent;
		--nest-well-line: var(--tile-edge);
		--nest-press: 0.96;
		min-width: 0;
		color: var(--ink);
		text-align: left;
		text-decoration: none;
		cursor: zoom-in;
	}
	.ui-nest-body {
		padding: 14px 16px 15px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		transition:
			transform 120ms cubic-bezier(0.3, 0.7, 0.4, 1),
			background-color 160ms ease;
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
</style>
