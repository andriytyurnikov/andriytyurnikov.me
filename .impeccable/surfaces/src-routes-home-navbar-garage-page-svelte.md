---
version: 1
slug: "src-routes-home-navbar-garage-page-svelte"
primary_target: "src/routes/(home)/(navbar)/garage/+page.svelte"
related_targets: ["src/routes/(home)/(navbar)/+layout.svelte"]
---

# Garage index and navbar shell

## Scope and mode

- Surface: `src/routes/(home)/(navbar)/garage/+page.svelte`, the Garage index, plus the shared navbar shell `src/routes/(home)/(navbar)/+layout.svelte` that frames every Garage article, About and Friends. The articles' own content keeps its incumbent look until each is redone; only the frame and the index move into the sign world now.
- Visitor mode: **Read**. The index is wayfinding into the research; the reader's question is "what has this person worked out, and where do I start?"
- World: inherits DESIGN.md (the wayfinding sign). No identity change.

## Audience, job, action, proof

- The evaluator from the home page's "My garage →" tile, or arriving straight from a shared article link. About 30 seconds.
- They should see where they are (My garage), then every experiment with one line on what it proves, and pick one.
- Proof is the experiments themselves; the claim lines are drawn from each article's own description, never invented.

## Decisions

- Entries: title plus one line on what it proves (user, 2026-10-10). No kind labels.
- Clamo (external gem link) dropped, as already done on the 3d-depth-scenes branch. The hidden Display Horizon entry is not carried over.
- The Ergonomic Web overview (`/ergonomic-web`) is dropped (user, 2026-10-12); its research notes moved to `docs/ergonomic-web.md`. The featured departure that led to it is gone, and in its place the board has a head in the pattern of the Friends head: the → tile beside the visible `h1` "My garage". The head is not a link.
- Glowing Ice heads the departures (user, 2026-10-12). Four rows: Glowing Ice, Field of View Map, Ergonomic Typography, Mobile-first Layouts (No More Top Hamburger removed the same day, user 2026-10-12).
- Skywalk Experiment heads the departures (user, 2026-12-14), and Mobile-first Layouts leaves the board, reachable by URL only. Four rows: Skywalk Experiment, Glowing Ice, ErgoUI, Field of View Map.
- cuelume-svelte takes the place of Field of View Map (user, 2026-12-19), which is reachable by URL only. Four rows: Glowing Ice, Skywalk Experiment, ErgoUI, cuelume-svelte.
- The navbar keeps its ergonomic placement from the research: bottom bar in portrait, right rail on landscape handhelds, top bar on laptop and up. Only its look changes: sign lettering, rules, and the current page as an inverted white cell. Icons may give way to type; the four destinations stay Home, Garage, Friends, About.
- The Garage is labelled "My garage" (user, 2026-10-10) in the navbar, the page title and every link to it: it is a pile of unfinished work, and the label keeps it from being read as a portfolio.
- Approved comp: `.impeccable/mocks/decision/garage-next-departure.png` (surface-scope round; locked on the decision page, build path flipped to comp by the user).
- Anti-goals: emoji, photo backgrounds, the old "Work with the garage door up" epigraph as decoration, eyebrow labels, cards.

## Unresolved

- Whether playground experiments graduate into this index (PRODUCT.md: undecided). Not shown.

## Direction contract

THESIS: The Garage is a platform departure board. The platform's name, "My garage", stands beside its → tile; the four experiments leave below it as ruled destination rows, Glowing Ice first, each saying what it proves.

OWN-WORLD: DESIGN.md's sign: matte enamel #080808 edge to edge, Sign Paint #f6f6f6 lettering in Inter Tight, a white square arrow tile, thin white rules, inversion as the only state. Nothing else.

STORY: An evaluator lands from the home page's → tile, reads "My garage" at legend scale beside its tile, and below it finds every experiment with one line each. They pick the one closest to their question.

FIRST VIEWPORT: The navbar strip with My garage inverted. The head: a giant arrow tile at left, "My garage" at legend scale beside it. Then four full-width ruled rows, Glowing Ice first: title, what it proves in a second column, → at the end.

FORM: Platform departure indicator, structure "Next departure" from the surface round (seed 74f450a4), inside the established wayfinding-sign world.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md updated for the navbar component if the shell adds one.
