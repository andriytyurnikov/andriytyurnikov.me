---
target: src/routes/(home)/+page.svelte
total_score: 24
max_score: 36
na_heuristics: 10
p0_count: 0
p1_count: 2
target_identity: "file:/Users/andriytyurnikov/Code/andriytyurnikov/andriytyurnikov.me/src/routes/(home)/+page.svelte"
target_fingerprint: "sha256:034dccd0b25a3e217a594ddc6aa9e36888b9ce193dd131bdc5f02df791dc5952"
target_path: /Users/andriytyurnikov/Code/andriytyurnikov/andriytyurnikov.me/src/routes/(home)/+page.svelte
timestamp: 2026-10-11T17-56-56Z
slug: src-routes-home-page-svelte
closed: true
---
Method: dual-agent (A: critique-a2 · B: critique-b2)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Inversion, arrow replay and "Copied" + check are clear; a refused copy shows nothing visible. |
| 2 | Match System / Real World | 2 | The sign metaphor works; the only evidence path reads "My garage → Work in progress", which says nothing about what's inside. GitHub is filed under "Reach me". |
| 3 | User Control and Freedom | 3 | Rows are real links (cmd-click and Back work); Email doesn't force a tab; copying is harmless. |
| 4 | Consistency and Standards | 3 | Strict internal rules; but the two identical arrow tiles behave differently (Garage's is a link, Reach me's is inert). |
| 5 | Error Prevention | 3 | On touch the copy cell sits against the link's arrow zone with no boundary: a near-miss opens the app instead of copying. |
| 6 | Recognition Rather Than Recall | 3 | No address or handle is ever visible; you copy something you can't read. |
| 7 | Flexibility and Efficiency | 3 | The copy cell is a real accelerator; keyboard order is link, then copy. |
| 8 | Aesthetic and Minimalist Design | 3 | Disciplined; held back by the 5:1 column imbalance and two parallel icon columns. |
| 9 | Error Recovery | 1 | A refused copy is announced only to screen readers; no visible fallback, since the address is never shown. |
| 10 | Help and Documentation | n/a | A two-direction contact card needs no documentation. |
| **Total** | | **24/36 (67%)** | **Acceptable, just under Good** |

## Design Specificity Verdict

LLM assessment: the form is authored; the words could belong to anyone. Legends sized from measured em widths, the ↗/→ Leaving Rule decided from the href, a height budget, and inversion as the only state are deliberate authorship. The giant square arrow tiles are what keep it out of the "dark minimal dev portfolio" genre, whose vocabulary (black page, white grotesque, ↗, ruled lists) it shares. Strip the styling and the text is a link-in-bio page. The positioning claim (original research the site puts into practice) never appears in the text.

Deterministic scan: CLI detect on +page.svelte and CopyCell.svelte: exit 0, 0 findings. In-page detector: 7 findings at 1440x900, 0 on iPhone 13. 5 x cramped-padding on the Reach me li rows (+page.svelte:174), triggered by the Copy Cell flush to the row's top rule (by design: a square as tall as its row; label ink has ~24px above and below) — false positive. 2 x heading-rhythm on h2#reach-me and h2#my-garage (24px above vs 41px below): the "block above" is each legend's own arrow tile, a deliberate lockup — false positive by design, the one worth a glance. 3 further findings (2 text-occlusion, 1 dark-glow) were produced by the overlay itself and discarded. Detector and review agree: no generic-template patterns; the real problems are content and hierarchy, which the detector can't see.

Visual overlays: headless browser; no overlay visible to the user.

## Overall Impression

The sign is strong, and the hover replay (row inverts, tile arrow flies out and back in) is the memorable moment. The weakness is the words: the page proves taste but never says what Andriy builds or what his research is, and the one sentence that does is the smallest text on the page. Biggest opportunity: make the station band say what he does at a size people read.

## What's Working

1. A coherent sign that proves craft by itself: one interactive state (inversion), one moving element (arrows), the Leaving Rule decided from the href. Nothing arbitrary.
2. Responsive engineering that holds: no scroll from 1280x720 to 1920x1080; compact sign at 1366x650; phone landscape 844x390 fits with 47px rows; legends refit per column down to 320px; no horizontal overflow at any of 12 viewports.
3. Copy details: "Copied" in the label away from the thumb; the tip never collides with a label (closest 229px); screen readers hear what was copied; link-then-copy tab order; reduced motion leaves 0 running animations.

## Priority Issues

**[P1] The page's one message is its quietest element, and it carries no facts.**
- Why: at 1440x900 "Full-stack product developer — Kyiv, Ukraine" is 27px (row labels 36px, legends 96px) and starts 554px right of the name, across the rule: two fixations, not one glance. A 30-second founder absorbs "Reach me / My garage", not "full-stack product developer, Kyiv".
- Fix: name and offer as one left-aligned run, offer at the name's size (1.375rem); add a fact line, e.g. "Rails · Node · SvelteKit · PostgreSQL" (from About, no adjectives). Changes the approved comp's "name left, offer right".
- Command: /impeccable typeset

**[P1] The evidence path has no information scent.**
- Why: "My garage" → "Work in progress" stacks a metaphor on a hedge; a visitor can't predict code, blog, demos or research, and skips what they can't predict. It is the only path to evidence and it opens by saying "unfinished". At 1440x900 the column ends at y553 while Reach me runs to y865.
- Fix: keep one row, name the contents in concrete nouns, e.g. "Sizing the web by visual angle" (the meta description already says "unfinished research on sizing the web by visual angle"). Reverses the user's 2026-10-11 wording, not the one-row structure.
- Command: /impeccable clarify

**[P2] Two identical arrow tiles; only one is a control.**
- Why: the Reach me tile (214x214px, the most button-like object on the page) is a div: no click, no hover response, no replay. The Garage tile is a link that inverts its row and replays. A first-timer clicks the big ↗ first.
- Fix: make it the pointer twin of the Email row (mailto, tabindex -1, aria-hidden, hover inverts the Email row), or at minimum replay its arrow on hover. Reverses DESIGN.md's "Reach me's tile is decorative".
- Command: /impeccable polish

**[P2] A refused copy is invisible.**
- Why: with writeText rejected the row looks identical to before the click; only the sr-only status says "Couldn't copy". Restricted clipboards are likely in LinkedIn/Telegram in-app browsers and Android WebViews, and the address is never shown, so there is no fallback.
- Fix: on refusal, swap the label for the selectable address for ~5s.
- Command: /impeccable harden

**[P2] A render-blocking stylesheet for a font home never uses.**
- Why: src/routes/(home)/+layout.svelte puts a blocking Google Fonts IBM Plex stylesheet in home's head; no home element uses Plex. Delaying it 2.5s moved first paint from 236ms to 2636ms.
- Fix: move it to the article layouts that still use Plex, or load it non-blocking.
- Command: /impeccable optimize

## Persona Red Flags

- Jordan (first-timer): clicks the ↗ tile, nothing happens; can't tell what "My garage / Work in progress" holds; on a phone the copy glyph has no label (no tip without hover).
- Riley (stress tester): refused copy is silent; copying all five rows quickly makes the list read "Copied" x5 for 1.6s; browser zoom mostly cancelled by the rem tiers (200% zoom grows a row label only 1.33x), recorded Unresolved but a WCAG 1.4.4 exposure.
- Casey (one-handed phone): the copy cell (x278-328) touches the arrow zone (x328-370); a thumb ~10px right of the glyph opens the app. Tall portrait screens pool spare height below the content (~197px on 390x844, ~376px on 820x1180) while rows start 25-31% down.
- Founder/CTO: home can't answer "what stack?", "what products?", "anything shipped?"; About (with the stack) isn't linked from home.

## Minor Observations

- On phones the offer wraps "Full-stack product developer —" / "Kyiv, Ukraine", dash dangling.
- Reach me mixes messaging (Email, Telegram) and profiles (GitHub, LinkedIn, X); a wider gap after Telegram would chunk it 2+3.
- A tap caught mid-transition shows a grey blend for ~120ms (paint and enamel never blend).
- Five role=status regions, one per row; one shared live region would do.
- The arrival push (9%) is nearly invisible; the replay is the real motion moment, which is fine.

## Questions to Consider

1. If the site is the proof of angular sizing, why does the home page never say so?
2. Is GitHub a way to reach Andriy, or the strongest evidence on hand, filed under the wrong direction?
3. The site argues for thumb reach, yet tall phones pool spare height below the actions. What if it went above them?
4. If "Work in progress" were the destination line on a real platform sign, what would it say?
