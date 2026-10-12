---
target: src/routes/(home)/(navbar)/garage/+page.svelte
total_score: 27
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
target_identity: "file:/Users/andriytyurnikov/Code/andriytyurnikov/andriytyurnikov.me/src/routes/(home)/(navbar)/garage/+page.svelte"
target_fingerprint: "sha256:8b9594da73b0afae3b16e8debf30152e90ff2deba32dc05a9b4cf29143749ba9"
target_path: /Users/andriytyurnikov/Code/andriytyurnikov/andriytyurnikov.me/src/routes/(home)/(navbar)/garage/+page.svelte
timestamp: 2026-10-12T11-17-54Z
slug: src-routes-home-navbar-garage-page-svelte
---
Method: dual-agent (A: design-review subagent · B: detector-and-browser subagent)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|---|---|---|
| 1 | Visibility of System Status | 3 | Current page shows as the inverted navbar cell; the featured departure's only hover cue is a small arrow lean, and none under reduced motion |
| 2 | Match System / Real World | 2 | Board metaphor reads; claims name methods, not results; nothing says the work is unfinished |
| 3 | User Control and Freedom | 2 | The featured departure and FOV Map leave the navbar frame; on /ergonomic-web at tablet+ the only way back is ~5,100px down |
| 4 | Consistency and Standards | 2 | Rows invert, featured outlines + leans; row and navbar hover not gated by (hover: hover) as Home/About are |
| 5 | Error Prevention | 3 | A full library and a one-sentence stub look identical on the board |
| 6 | Recognition Rather Than Recall | 3 | Everything visible with its claim; the four pillars don't map to the rows |
| 7 | Flexibility and Efficiency | 3 | Whole-row targets, clean tab order; focus returns to body after Back |
| 8 | Aesthetic and Minimalist Design | 4 | Exemplary restraint |
| 9 | Error Recovery | 3 | Back restores scroll, not focus |
| 10 | Help and Documentation | 2 | No visible orienting line or name; the h1 is visually hidden |
| **Total** | | **27/40** | **Acceptable (top of band)** |

## Design Specificity Verdict

LLM: authored (~8/10). Matches the approved comp at laptop sizes minus the removed row; specificity carried by the departure-board metaphor, arrow tile, two paints with inversion as the only state, fixed rem steps at measured thresholds, the height budget, and research-placed navbar. Risk: without the tile, black + Inter Tight + rules sits close to a generic monochrome dev portfolio.

Deterministic scan: CLI exit 0, 5 advisory `design-system-font-size` at garage/+page.svelte:199, 211, 217, 223, 235 (featured ladder steps 1.75/2.5/3/3.5/4.5rem). False positives in code; real DESIGN.md token gap (ladder documented only in prose). +layout.svelte: 0. Browser overlay (headless, not user-visible) on 5 views: flat-type-hierarchy (FP: measured hidden h1 and h2 wrapper), cramped-padding on navbar (intentional flush cells), tight-leading on About interests (documented 1.2).

## Priority Issues

1. [P1] The "start here" departure leaves the frame. /ergonomic-web and /garage/fov-map are in (fullscreen), old look; /ergonomic-web's back link is tablet:hidden (line 102), the other ~5,100px down (line 144). Breaks principles 1 and 3. Fix: move both into (navbar), or feature the most finished work and demote The Ergonomic Web to a row until redone. → /impeccable shape
2. [P1] Browser zoom barely enlarges text, site-wide. Tier from viewport media queries (breakpoints.devices.css:69, breakpoints.root.rem.css:37), not screen as docs say; zoom drops the tier. At 200% on 1440x900: claims +7%, featured legend and navbar labels smaller than at 100%. Effectively fails WCAG 1.4.4. Fix: tier once from a zoom-invariant source (inline head script, verified per browser), keep fixed rem steps. → /impeccable harden
3. [P2] With Glowing Ice on top, the board's story breaks: featured promises four pillars, first row is outside them; two starting points. Fix: give Glowing Ice its own departure (gap + rule) or swap it into the featured slot; order remaining rows by pillar. → /impeccable layout
4. [P2] Featured legend below row titles on narrow phones: 20px vs 22px at 320 (lines 185–189). Fix: two-line 2rem legend below ~22rem board, or step row titles down when the legend is at its floor. → /impeccable typeset
5. [P2] Featured departure has the weakest states: hover only a 7% arrow lean, gated on no-preference (375–396); focus outline (340–343) vanishes along the tile. Fix: motion-free inversion cue (e.g. pillars line inverts to a paint band). → /impeccable polish

## Persona Red Flags

- Jordan: no visible heading/name; "My garage" only in the navbar; "Glowing Ice" is a codename; first big click loses the navbar.
- Sam: focus to body after Back; zoom +7%; featured focus ring merges with tile; h2/p inside span (lines 46–49, invalid HTML); no skip link; on phones nav first in tab order though at the bottom.
- Casey: at 390x844 featured + first row in the top third; ~315px empty above the navbar; at 844x390 featured takes 41% of height, row 4 starts below the fold.
- Evaluator (full-stack hire): nothing ties research to the offer; contact behind "Home"; FOV Map stub as row 2; claims state methods, articles state results.

## Minor Observations

- DESIGN.md stale: board 32.125rem (code 28.375rem), "3rem below" now only while scrolling; surface brief says five rows; featured ladder not in tokens. → /impeccable document
- Scroll-fix edges: barely-fit boards lose their air (rule 2px from window bottom at 1280x620, 720x450); at 320x568 a 2px overflow turns on 3rem room → 50px scroll to a rule under the nav rule. A small phone row give would fit 320x568.
- Garage rows (+page.svelte:322) and navbar hover not inside (hover: hover); Home/About are.
- metadata.js:43 garage description opens with the "Work with the garage door up" epigraph (brief anti-goal).
- Garage ↔ Typography / Mobile-first crossfade both pages 250ms (transitionRules.js:47–50), double-exposing sign over old-look article.

## Questions to Consider

- If Glowing Ice is what you lead with, why is it the second-loudest thing on the board?
- Should the portrait board sit at the bottom, within the reach your research recommends?
- Does a one-sentence FOV Map earn the second row on a board an employer reads?
- Is a zoom that shrinks the navbar the price of rem-as-angle, or a bug in tier detection?
