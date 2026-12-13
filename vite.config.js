import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-vercel';
import tailwindcss from '@tailwindcss/vite';
import { threlteStudio } from '@threlte/studio/vite';
import { mdsvex } from 'mdsvex';

export default defineConfig(({ command }) => ({
	plugins: [
		// The Studio plugin backs the in-browser editor, which only runs in dev.
		...(command === 'serve' ? [threlteStudio()] : []),
		tailwindcss(),
		// mdsvex 1.x turns .svx into Svelte ahead of sveltekit(), which must still
		// list .svx in its extensions. smart_punctuation keeps the 0.x default on.
		mdsvex({ smart_punctuation: true }),
		sveltekit({
			adapter: adapter({
				runtime: 'nodejs24.x'
			}),
			prerender: {
				// The playground routes are static but unlinked, so the crawler never
				// reaches them. Listing them here keeps them prerendered rather than
				// served by a serverless function on every request.
				entries: [
					'*',
					'/3d',
					'/canon',
					'/colors',
					'/display-horizon',
					'/vt',
					'/vt/container-transform',
					'/vt/fade-through',
					'/zoned-layouts'
				]
			},
			extensions: ['.svelte', '.svx']
		})
	],

	test: {
		include: ['src/**/*.{test,spec}.{js,ts}']
	}
}));
