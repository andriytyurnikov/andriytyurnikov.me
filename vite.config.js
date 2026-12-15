import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-vercel';
import tailwindcss from '@tailwindcss/vite';
import { threlteStudio } from '@threlte/studio/vite';
import { dialkit } from 'dialkit/vite';

export default defineConfig(({ command }) => ({
	plugins: [
		// The Studio plugin backs the in-browser editor, which only runs in dev.
		...(command === 'serve' ? [threlteStudio()] : []),
		// DialKit's Save: writes values tuned in its panel back to source. Dev only, like the panel.
		...(command === 'serve' ? dialkit() : []),
		tailwindcss(),
		sveltekit({
			adapter: adapter({
				runtime: 'nodejs24.x'
			}),
			prerender: {
				// The playground routes, the Garage's hidden Ergonomic Typography and the
				// /ergonomic-web redirect are static but unlinked, so the crawler never
				// reaches them. Listing them here keeps them prerendered rather than served
				// by a serverless function on every request.
				entries: [
					'*',
					'/ergonomic-web',
					'/garage/ergonomic-typography',
					'/garage/mobile-first-layouts',
					'/3d',
					'/colors',
					'/display-horizon',
					'/skywalk',
					'/vt',
					'/vt/container-transform',
					'/vt/fade-through',
					'/zoned-layouts'
				]
			}
		})
	],

	test: {
		include: ['src/**/*.{test,spec}.{js,ts}']
	}
}));
