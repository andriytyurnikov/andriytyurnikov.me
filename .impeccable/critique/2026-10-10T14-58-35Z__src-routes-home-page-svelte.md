---
target: src/routes/(home)/+page.svelte
total_score: 16
max_score: 28
na_heuristics: 7,9,10
p0_count: 0
p1_count: 3
target_identity: "file:/Users/andriytyurnikov/Code/andriytyurnikov/andriytyurnikov.me/src/routes/(home)/+page.svelte"
target_fingerprint: "sha256:5ba801d691469a6f5cd9b21fd34cd91cf245d7716ea34a3702e2bbcacdafcb16"
target_path: /Users/andriytyurnikov/Code/andriytyurnikov/andriytyurnikov.me/src/routes/(home)/+page.svelte
timestamp: 2026-10-10T14-58-35Z
slug: src-routes-home-page-svelte
closed: true
---
Method: dual-agent (A: design review sub-agent · B: detector + browser evidence sub-agent)

Correction (same day): the original first P1 claimed the 50/50 landscape split breaks the ~40rem/17° rule. Withdrawn: that rule bounds body-text line length, and the split is the Duo zone pattern CONTEXT.md prescribes; no line on the page exceeds 40rem. Its tap-target part stands as a P2.

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | Only MY GARAGE has hover/active; default focus ring is 1.02:1 blue-on-blue |
| 2 | Match System / Real World | 2 | Loudest element "MY GARAGE" is a metaphor an evaluator can't decode |
| 3 | User Control and Freedom | 3 | One screen, nothing to undo; external links open new tabs unannounced |
| 4 | Consistency and Standards | 2 | Only public page outside the navbar shell; flag-blue/yellow world matches nothing else; → vs ↗ convention is good |
| 5 | Error Prevention | 2 | Social links 25px tall with 7px gaps on phone |
| 6 | Recognition Rather Than Recall | 3 | All visible; nothing hints at what the Garage holds |
| 7 | Flexibility and Efficiency | n/a | Single-screen card; one-tap mailto/tel is the whole accelerator |
| 8 | Aesthetic and Minimalist Design | 2 | Minimal but unauthored: flat field, indistinguishable zones, dead band on phone, no type hierarchy |
| 9 | Error Recovery | n/a | No inputs or error states |
| 10 | Help and Documentation | n/a | A contact card needs none |
| **Total** | | **16/28** | **Acceptable (57%)** |

## Design Specificity Verdict

LLM: mostly generic link-in-bio card; specificity carried only by Ukraine blue/yellow (Tailwind sky-700/yellow-400, not the project's --color-ukraine-* tokens) and the illustrated portrait. The rem tiers (16/20/24/28/32px) and orientation split work but are invisible; nothing names the research PRODUCT.md calls the differentiator.

Deterministic: CLI 0 findings. Browser (390x844 and 1440x900): 1 finding, monotonous-spacing on body ("~16px used 7/11 times (64%)"), agrees with the LLM hierarchy finding; label reports Tailwind steps, not rendered px. Missed: sub-44px targets, zoom collapse, typo. Dead class text-slate-200-200 found by measurement. Overlay ran headless only; none visible to the user.

## Priority Issues

- [P1] No claim, opaque path to evidence: "Web Developer" (:25) is the only positioning; "MY GARAGE" (:51) says nothing; About not linked from home; /ergonomic-web linked from no public page. Fix: one plain claim line (needs approval), relabel button, link About. Command: /impeccable clarify.
- [P1] Hierarchy/grouping work against contact: name/title/location identical 20px <p>s (:24-28); email/phone smallest text (text-[1rem], :33); Telegram grouped with socials. Fix: h1 name with contrast; group "reach me" (email, phone, Telegram) vs "the work" (Garage, GitHub, LinkedIn); yellow only on the primary. Command: /impeccable typeset.
- [P1] Collapses under zoom: rows fixed at h-dvh, no overflow (:6, :12); phone 200% paints over email/phone and scrolls sideways; desktop 400% squashes portrait, clips email; desktop 200% tier drop 24→16px gives 1.33x text growth. Fix: min-h-dvh + scroll, shrink-0 on photo, wrap email, decide tier-vs-zoom. Command: /impeccable harden.
- [P2] Handheld tap targets are small: socials are inline anchors in one <p> (:47-76), 25px tall with 7px gaps on phone; email/phone 32px; email sits in the upper half in portrait. Conflicts with "thumb-friendly tap targets" in CONTEXT.md. Fix: <ul> of block links with min-h 2.75rem and a rem gap; consider contact in the lower half. Command: /impeccable adapt.
- [P2] Thin a11y semantics/states: no headings or main; name announced twice (alt + p-name); CSS arrows in link names; new tabs unannounced; default focus ring invisible; 6/7 links no hover. Fix: h1.p-name, main, ul; alt=""; content:' ↗' / ''; hidden "(opens in new tab)"; 2–3px yellow/white :focus-visible with offset; hover on plain links. Command: /impeccable audit.

## Persona Red Flags

- Jordan: "MY GARAGE" undefined; no line on what kind of developer; About unreachable; Garage opens on emoji titles with no summaries.
- Casey: socials 25px/7px gaps; email+phone 29–36% down; landscape puts them at the left edge; only MY GARAGE passes 44px.
- Sam: no headings/landmarks; name twice; "north east arrow"; invisible focus; 200% phone zoom paints over contact. Contrast passes AA (5.86:1, 4.75:1).
- CTO, 30s on a 1440px laptop from LinkedIn: name, "Web Developer", a Gmail address, a yellow button; no research claim; leaves with "nice, generic".

## Minor Observations

- Typo "in Kyiv,Ukraine" (:27). Dead/no-op classes text-slate-200-200 (:6), text-right (:33), redundant cursor-pointer. Latent 3.59:1 text-black on section 2 (:44). Unused dyna-squircle, dyna-squircle-2, gauss (:85-111). Both zones bg-sky-700; 230px dead band on phone portrait. Portrait ovals at 568x320 (no shrink-0). rel="me" on internal /garage (:51). Phone format +380 67 106 10 26; dated "Twitter/X"; Gmail on a personal domain. Render-blocking Plex Sans 300–700 + 7 Plex Serif styles; page uses Serif 400 only.

## Questions to Consider

- Should the home page state the method out loud (a live "this card is N rem ≈ N°" readout)?
- Which is the conversion: the yellow button that leaves, or the email?
- Does a filter-style illustrated portrait build trust with an evaluator, or would a photo / own-style illustration carry more?
- Should home sit inside the navbar shell so thumb-reach nav is the first thing every visitor touches?
