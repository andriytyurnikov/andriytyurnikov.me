# andriytyurnikov.me

Personal site and playground — [andriytyurnikov.me](https://andriytyurnikov.me).

Built with SvelteKit 3 (Svelte 5 runes), Tailwind CSS 4 and Threlte, deployed to
Vercel as a fully prerendered static site.

## Layout

```
src/
  lib/
    orientation/   Screen Orientation API exposed to CSS as a class, data-attr and custom property
    seo/           Per-route <title>/description/OG metadata, rendered once in the root layout
    sound/         Interaction sounds: all of cuelume, plus a layout component that binds cues and
                   sounds navigations, levels per cue, and the remembered Sound setting
  routes/
    (home)/        The public site: home, garage, about, friends
    (playground)/  Unlinked experiments — reachable by URL, listed in vite.config.js
  styles/
    default.css    Tailwind entry for the playground
    home.css       Tailwind entry for the public site
    shared/        Breakpoints, colour scales, base and component layers
```

Route groups carry their own stylesheet and font subset, so the two halves of the
site do not pay for each other's CSS.

Page transitions are [Glowing Ice](https://glowing-ice.github.io/), which grew up here. Until
it is on npm, `package.json` pins a commit of the `package` branch in
[its repo](https://github.com/glowing-ice/glowing-ice.github.io); its README says how that
branch is refreshed. `/garage/glowing-ice` redirects to the site.

## Development

```bash
bun install
bun run dev
```

To edit the `/3d` scene in Threlte Studio, open `/3d?studio` (dev only). Studio
saves edits made in its editor back into the `.svelte` source, so check
`git diff` after using it.

## Checks

```bash
bun run lint       # prettier --check && eslint
bun run check      # svelte-check (svelte + css diagnostics)
bun run test       # bun test (Bun 1.5+), single run; test:unit watches
bun run test:e2e   # playwright, builds and previews first
bun run build
```

`check` reports 0 errors. The warnings it does report are mostly
`Unknown at rule @apply` / `@reference` — svelte-check's CSS parser does not
know Tailwind 4 directives. Pass `--diagnostic-sources js,svelte` to silence
them, at the cost of also losing unused-selector warnings.

svelte-check runs on TypeScript 7.1 as the only `typescript`. It reaches Svelte
files through `@sveltejs/ts-content-mapper`, registered under `contentMappers`
in `jsconfig.json`; without that entry TypeScript 7 skips them.

## Adding a page

Add the route under `src/routes/`, then add a title and description for its route
id to `src/lib/seo/metadata.js` — otherwise the page falls back to the site
defaults. If the page is not linked from anywhere, also add its path to
`prerender.entries` in the `sveltekit()` options in `vite.config.js` so the
crawler still reaches it.
