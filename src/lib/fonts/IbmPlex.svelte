<!--
	IBM Plex Sans and Serif, the incumbent faces (Tailwind's --font-sans and --font-serif in
	home.css). Only pages that still wear the incumbent look load them: the Garage articles
	and the fullscreen pages. Sign pages are set in Inter Tight and never wait on this
	stylesheet. Drop it from an article's layout once that article is redone.
-->
<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300..700&family=IBM+Plex+Serif:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,600&display=swap"
		rel="stylesheet"
	/>
</svelte:head>
