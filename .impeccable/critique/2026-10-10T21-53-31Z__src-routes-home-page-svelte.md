---
target: home page
total_score: 23
max_score: 36
na_heuristics: 10
p0_count: 0
p1_count: 2
target_identity: "file:/Users/andriytyurnikov/Code/andriytyurnikov/andriytyurnikov.me/src/routes/(home)/+page.svelte"
target_fingerprint: "sha256:38372bd5e6eb86a675c54428a437de1ef9e2eae4a8c38d76024aec98202539ed"
target_path: /Users/andriytyurnikov/Code/andriytyurnikov/andriytyurnikov.me/src/routes/(home)/+page.svelte
timestamp: 2026-10-10T21-53-31Z
slug: src-routes-home-page-svelte
---
Method: dual-agent (A: critique-a · B: critique-b)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Inversion and arrow replay are clear; copy success is a 24px check for 1.6s, under the thumb on phones |
| 2 | Match System / Real World | 2 | Sign metaphor reads; Garage titles are code names to a founder ("NoMoreTopHamburger", "Glowing Ice"); two-squares glyph is ambiguous |
| 3 | User Control and Freedom | 3 | Plain links, new tabs for web pages; "Email" fires mailto: straight away |
| 4 | Consistency and Standards | 3 | Very consistent system, but the ↗ tile is dead while the → tile is a link; "My garage" legend not a link |
| 5 | Error Prevention | 3 | Copy cell and ↗ 16px apart at the right edge on phones, different outcomes |
| 6 | Recognition Rather Than Recall | 2 | The email address is never visible; copying is blind; copy button has no title |
| 7 | Flexibility and Efficiency | 3 | Copy is a real accelerator; logical tab order, 16 stops |
| 8 | Aesthetic and Minimalist Design | 3 | Restrained and strong; left column carries 10 glyphs vs 5 on the right |
| 9 | Error Recovery | 1 | Clipboard refusal changes nothing visible; the message is screen-reader only and no address is shown to fall back on |
| 10 | Help and Documentation | n/a | One-screen contact card, no task needing docs |
| **Total** | | **23/36** | **Acceptable (64%)** |

## Design Specificity Verdict

LLM assessment: the idea is specific (letter heights by visual angle, fitted legends, a height budget that never scrolls a landscape screen, the ↗/→ Leaving Rule), but the visible surface is close to category-generic: near-black page, heavy grotesque, two columns of ruled links with arrows. The giant arrow tiles are the one ownable visual move, and they work. Nothing on the page now tells a visitor the sign is sized to their eye; the cap-height note that did so left with the foot strip.

Deterministic scan: CLI detect over +page.svelte and CopyCell.svelte exited 0 with no findings (also clean without config and without design-system rules). Browser injection at 1536x1024 reported 2 heading-rhythm findings (#reach-me, #my-garage: 24px above vs 41px below); both are false positives, since the block above each legend is its own arrow tile, specified 1rem above it. Phone views were clean. The detector caught nothing the review missed, and missed everything the review found (all UX-level).

Visual overlays: injection ran in headless Playwright only; no user-visible overlay exists.

## Overall Impression

Precise, calm and fast to scan, and technically very clean. The weak point is the conversion moment: the page names five media, hides every address, confirms a copy with a tiny glyph and fails silently. The biggest opportunity is making "full-stack product developer" both louder and evidenced.

## What's Working

1. Measured, budgeted layout: no overflow and no scroll at any landscape size from 1280x720 to 2560x1440 or at 844x390; both columns' rows level to the pixel; 47–52px touch rows on phones.
2. The Leaving Rule: ↗ vs → tells you before the click whether you leave; screen readers hear "(opens in a new tab)"; mailto stays in place.
3. One-state inversion with restrained motion: the 19:1 paint panel is unmistakable, the copy cell inverts back inside it, and reduced motion removes movement but keeps the inversions.

## Priority Issues

[P1] The offer is under-weighted and unevidenced. "Full-stack product developer — Kyiv, Ukraine" is the smallest text on the page (1.125rem, far right corner); the only evidence is five front-end ergonomics experiments with code-name titles; nothing on Home leads to the stack (About is navbar-only by decision). Fix: set the offer at row size; give Garage rows their one-line claims at laptop size and up; optionally make the name link to About (revisits a decision). Command: /impeccable clarify.

[P1] Copy feedback and failure. Success is a 24px check for 1.6s (under the thumb on phones); a refused clipboard changes nothing visible; the address is never shown. Fix within the medium-name rule: the label slot reads "Copied" for 1.6s on success; on refusal the label slot shows the address as selectable text until blur; add a title to the button; name X's button "Copy the Twitter/X link". Command: /impeccable harden.

[P2] The ↗ tile is a dead twin of a live tile. Same white square, same scale: → links to the Garage, ↗ does nothing, and the "My garage" legend isn't a link either. Fix: make the ↗ tile the default contact (Email), with the → tile's focus outline; wrap the Garage tile and legend in one link. Command: /impeccable polish.

[P2] Thumb reach inverted in portrait. At 390x844 the contact rows sit in the top third (stretch zone) and the Garage rows under the thumb, on a site whose research argues for thumb reach. Fix: anchor the sign to the bottom in portrait (spare height above), or test My garage first in portrait. Command: /impeccable adapt.

[P2] A render-blocking font stylesheet the page never uses. (home)/+layout.svelte loads the Google Fonts IBM Plex stylesheet on every (home) page, including Home, for article fonts. Fix: move it into the article layout. Command: /impeccable optimize.

## Persona Red Flags

Jordan (first-timer): clicks the 222px ↗ tile, nothing happens; doesn't know what the two-squares glyph does or what got copied; clicks the "My garage" legend, not a link; "Glowing Ice" means nothing.

Riley (stress tester): clipboard refused, nothing changes; hovering one row while tabbing to another shows two identical inverted rows; a text selection inside an inverted row is invisible (paint on paint); copying the page yields "(opens in a new tab)" four times and no email.

Casey (one-handed phone): contact rows in the top third; copy cell and ↗ 16px apart where the right thumb lands; confirmation under the thumb and gone in 1.6s.

Sam (screen reader / keyboard): landmarks, new-tab text, button names and focus inversion are good; "Email, link" never announces the address; "Open my garage" comes before the heading, so heading navigation skips it; Reach me costs 10 tab stops for 5 media.

Founder/CTO from LinkedIn, 30s: reads the 96px legends, skips the 27px offer; the LinkedIn row is redundant for them; Garage titles read as front-end/UX only; no route to the stack; nothing invites contact.

## Minor Observations

- The two tile arrows come from different families: filled chamfered → (SIGN_ARROW) vs open stroked ↗ (OUT_ARROW).
- The row ↗ steps toward the still copy cell on hover, shrinking the gap from 1rem to 0.625rem.
- Focus has no mark beyond inversion, so mixed mouse-and-keyboard users can't tell focus from hover.
- ::selection is paint on enamel, so a selection inside an inverted row disappears.
- The tile is blank for ~100ms mid-replay.
- Five copy cells double Reach me's controls; copying a 54-character LinkedIn URL is rarely needed (copy on all five was the owner's call).

## Questions to Consider

- What would a CTO need to see in 30 seconds to believe "full-stack", and can one ruled row carry it?
- Which single medium do you want people to use, and should the ↗ tile be that default?
- Should the research behind the sign stay invisible, or should the sign say once that it is sized to the reader's eye?
- Should portrait reverse its order, or anchor to the bottom, so contact sits under the thumb?
