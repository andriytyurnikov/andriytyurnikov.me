# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary audience is people evaluating Andriy Tyurnikov for work: clients, employers and collaborators deciding whether to hire or partner with Andriy. They arrive at the contact card or at a Garage article, and judge the craft by what they find.

Peers who come for the Garage itself (developers and designers interested in the ergonomic-web ideas) were offered as the primary audience and not chosen. How much weight they carry is undecided.

## Product Purpose

The personal site and public research notebook of Andriy Tyurnikov, web developer in Kyiv, Ukraine.

Success means work: contracts, jobs or collaborations that come from people who found Andriy here. The work sought is **full-stack product development**: whole products across the stack (Rails, Node, SvelteKit). The ergonomic-web research is the evidence of craft behind that offer, not the offer itself. Spreading the ideas, turning experiments into installable tools, and keeping a record of the research were offered as success measures and not selected. They may happen, but the site is not judged by them.

## Positioning

Andriy's own research and the site that demonstrates it. The Garage publishes ergonomic-web methods: sizing by visual angle rather than pixels, rem as an approximately angular unit across device tiers, ~17° (40rem) line length, thumb-reach navigation, and depth zones seen through the screen at true scale. The public site follows those methods itself. A neighbouring developer portfolio can claim good taste. It cannot claim original research that its own pages put into practice.

## Operating Context

The site has two halves, and each route group carries its own stylesheet and font subset:

- **(home), the public site.** Home is a contact card. Then the Garage index: Skywalk, which lives in the playground, and three published elsewhere: Glowing Ice (glowing-ice.github.io, since 2026-12-18), cuelume-svelte (its GitHub repository, since 2026-12-19) and ErgoUI (ergoui.github.io), which overtakes and consolidates Ergonomic Typography; that calculator is hidden, reachable by URL only, and so are Mobile-first Layouts and its layout demos, off the board since 2026-12-14 (user), and Field of View Map, off it since 2026-12-19 (user). Then About and Friends in Craft. Navbar pages share one shell with Glowing Ice page transitions. The public site has interaction sounds (cuelume), on until the visitor mutes them with the navbar's Sound setting (user, 2026-12-14); the home page, which has no navbar, follows the stored choice but has no setting of its own. The playground is silent, but for Skywalk, whose rail has a mute sharing the same stored choice.
- **(playground), the lab.** Unlinked experiments, reachable by URL only: the 3D point of view (`/3d`), colour scales, display horizon, font scale, view transitions, zoned layouts. Skywalk (`/skywalk`), a zoom-like UI flown through a cloud atlas with a HUD-style dialog, is the exception: it is on the Garage board (user, 2026-12-14), second after Glowing Ice (user, 2026-12-17). Its depth-zone scenes, `/3d/depth-zones` and `/3d/matrix`, are not on `main`: they wait on the unmerged `3d-depth-scenes` branch.

Device tiers are inferred from screen size (turned to the window's orientation), so browser zoom enlarges the page instead of dropping a tier; without JavaScript they fall back to the window's size. Mobile below 507px on both axes, then tablet at 507px, laptop at 1200px, desktop at 1537px, and 4K at 2049px. Handheld tiers (phone, tablet) are judged by thumb reach. Desktop-class tiers are judged by viewing distance. The research notes are in `docs/ergonomic-web.md`.

## Capabilities and Constraints

- **The public site follows the ergonomic rules it argues for (confirmed).** On every (home) page: thumb-reach navigation on handhelds, rem scaled per device tier as an angular unit, body text no wider than ~40rem, and orientation-aware layouts (zones stack in portrait and sit side by side in landscape). Handheld motor rules do not carry over to desktop-class devices. The playground is exempt and free to break the rules.
- The site is fully prerendered and served as static files on Vercel, with no runtime server.
- Every route needs a title and description in `src/lib/seo/metadata.js`. An unlinked route also needs an entry in `prerender.entries` in `vite.config.js`.
- The home contact card is marked up as an h-card (`p-name`, `u-email`, `u-tel`, `p-locality`), and the profile links use `rel="me"`. This is in the code today. Keep it unless Andriy decides otherwise.
- Terminology: Garage (published experiments, unfinished; labelled "My garage" on the site so it isn't read as a portfolio, user 2026-10-10), Playground (unlinked lab), Friends in Craft, Ergonomic Web, responsive rem, device tiers, Glowing Ice (page transitions), RPoV camera, depth zones.
- **Undecided:** whether and when playground work graduates into the Garage. Whether to add case studies, a CV or availability for the evaluating audience.

## Brand Commitments

- Name: Andriy Tyurnikov, based in Kyiv, Ukraine. These are facts, not styling.
- Nothing from the incumbent look or voice is binding (confirmed 2026-10-10). The illustrated portrait, the quoted-epigraph voice, the Ukrainian blue and yellow, the emoji and the public phone number may all change or go. The current job title, "Web Developer", may also change to match the full-stack offer.

## Evidence on Hand

- Portrait: `static/images/me_ghibli.webp` (an illustrated portrait). Open Graph image: `static/images/og-sign.png` (source `og-sign.svg`), in the sign's look: the → tile beside the name, then ruled rows for the offer and the stack.
- Article images in `static/images/`: `balance`, `center`, `garage`.
- Contact: email, phone, GitHub, LinkedIn, X and Telegram, all on the home page.
- Friends in Craft: real people with links, grouped by field (radial and zoom UIs, mobile and AR/VR, Web3 and DeFi, Ruby on Rails).
- Skills: the home page's facts line, Rails · Node.js · SvelteKit. About's keyword list was removed as noise (user, 2026-12-17); don't bring it back.
- The working Garage articles and playground experiments themselves are the strongest evidence.
- 3D model, on the `3d-depth-scenes` branch only: `static/models/embody.glb` (Herman Miller Embody, the chair in `/3d/matrix`, pipeline in `scripts/embody/`). Andriy reports permission from Herman Miller to use and modify its product models. Whether that covers redistribution through a public repository is unconfirmed. Ask before adding other Herman Miller or MillerKnoll models.
- **Absent, never fabricate:** testimonials, client names or logos, case studies, employment history, rates, availability, and usage or adoption numbers.

## Product Principles

1. **The site is the proof.** Every public page follows the ergonomics the Garage argues for. A public page that breaks them undercuts the pitch.
2. **Show the work, don't claim it.** Evaluators judge by working experiments and the reasoning behind them. Use no adjectives in place of evidence, and no invented credentials.
3. **Reaching Andriy stays one move away.** The site exists to bring work, so the way from any public page to contact is never buried.
4. **The playground is a lab, not the storefront.** Experiments may break rules and stay unlinked. Only finished work reaches the public site.

## Accessibility & Inclusion

No formal standard (such as a WCAG level) has been chosen. The code already respects `prefers-reduced-motion` in page and view transitions. Keep that. Interaction sounds only ever answer the visitor's own moves, never carry information that isn't also on screen, and can be muted from every navbar page; the choice is remembered.
