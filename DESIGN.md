---
name: Andriy Tyurnikov
description: A wayfinding sign set by reading distance. One enamel panel, white lettering, white arrow tiles and thin white rules.
colors:
  enamel: "#080808"
  paint: "#f6f6f6"
typography:
  legend:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "4rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  name:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
  offer:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "normal"
  destination:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "1.5rem"
    fontWeight: 650
    lineHeight: 1
    letterSpacing: "-0.005em"
  foot:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "normal"
  note:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.015em"
  featured:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  pillars:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  row-title:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.005em"
  row-claim:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "normal"
  row-title-compact:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.005em"
  row-claim-compact:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "normal"
  nav-label:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "normal"
  nav-label-rail:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "normal"
  nav-label-strip:
    fontFamily: "'Inter Tight', 'Inter Tight Fallback', sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "normal"
rounded:
  none: "0"
spacing:
  rule: "0.125rem"
  inset: "0.375rem"
  tile-gap: "1rem"
  edge-phone: "1.25rem"
  edge: "1.875rem"
  gutter: "2rem"
  row-min: "2.5rem"
  row-compact: "2.75rem"
  row: "3.25rem"
  row-sparse: "3.5625rem"
  tile-min: "5rem"
  tile: "9.25rem"
  panel: "42.6rem"
  measure: "80rem"
  tile-featured: "8.75rem"
  tile-featured-min: "7.25rem"
  tile-gap-featured: "1.5rem"
  board-row: "3.75rem"
  board-row-compact: "4.5rem"
  board: "32.125rem"
  navbar: "4rem"
  rail: "4.5rem"
  rail-cell: "3.5rem"
  strip: "3.125rem"
  strip-cell: "2.25rem"
components:
  destination-row:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.paint}"
    typography: "{typography.destination}"
    rounded: "{rounded.none}"
    height: "{spacing.row}"
  destination-row-hover:
    backgroundColor: "{colors.paint}"
    textColor: "{colors.enamel}"
  arrow-tile:
    backgroundColor: "{colors.paint}"
    textColor: "{colors.enamel}"
    rounded: "{rounded.none}"
    size: "{spacing.tile}"
  arrow-tile-compact:
    backgroundColor: "{colors.paint}"
    textColor: "{colors.enamel}"
    rounded: "{rounded.none}"
    size: "{spacing.tile-min}"
  legend:
    textColor: "{colors.paint}"
    typography: "{typography.legend}"
  station-band:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.paint}"
    typography: "{typography.name}"
    padding: "0 0 0.875rem"
  foot-link:
    textColor: "{colors.paint}"
    typography: "{typography.foot}"
    padding: "0.5rem"
  foot-link-hover:
    backgroundColor: "{colors.paint}"
    textColor: "{colors.enamel}"
  featured-departure:
    textColor: "{colors.paint}"
    typography: "{typography.featured}"
    size: "{spacing.tile-featured}"
  departure-row:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.paint}"
    typography: "{typography.row-title}"
    rounded: "{rounded.none}"
    height: "{spacing.board-row}"
  departure-row-hover:
    backgroundColor: "{colors.paint}"
    textColor: "{colors.enamel}"
  departure-row-compact:
    typography: "{typography.row-title-compact}"
    height: "{spacing.board-row-compact}"
    padding: "1rem 0"
  navbar-item:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.paint}"
    typography: "{typography.nav-label}"
    rounded: "{rounded.none}"
    height: "{spacing.navbar}"
  navbar-item-current:
    backgroundColor: "{colors.paint}"
    textColor: "{colors.enamel}"
  navbar-item-hover:
    backgroundColor: "{colors.paint}"
    textColor: "{colors.enamel}"
  navbar-item-rail:
    typography: "{typography.nav-label-rail}"
    height: "{spacing.rail-cell}"
    width: "{spacing.rail}"
  navbar-item-strip:
    typography: "{typography.nav-label-strip}"
    height: "{spacing.strip-cell}"
    padding: "0 0.75rem"
---

# Design System: Andriy Tyurnikov

> **Adoption.** This is the site's design system going forward. The home page (`/`) and the Garage index (`/garage`) implement it, and the navbar shell (`src/routes/(home)/(navbar)/+layout.svelte`) frames About, Friends and every Garage article in it. The content inside that shell does not conform yet: Garage article bodies, `/about` and `/friends` keep their incumbent look (Tailwind, IBM Plex, sky and yellow; the shell's `<main>` keeps its incumbent classes on purpose) until each is redone. The world is opted into by the `.ui-sign` class (`src/styles/home.css`, `@layer components`), which carries the shared tokens (`--enamel`, `--paint`, `--rule`, `--ease-out`), `color-scheme: dark`, Inter Tight and selection; `html:has(.ui-sign)` paints the page ground enamel. Layout tokens (edge, gutter, row, tile, tile-gap) live on each surface's own root, not `:root`.

## Overview

**Creative North Star: "The Wayfinding Sign"**

The site is a directional sign read at a distance. One matte near-black enamel panel runs edge to edge. White sign lettering in one grotesque, white square arrow tiles carrying black arrows, and thin white rules do all the work. Nothing else is on the panel. Letter heights are set the way sign standards set them, by reading distance: every size is in rem, and rem is the site's angular unit (the root font-size is set per device tier at 16/20/24/28/32px for mobile/tablet/laptop/desktop/4K, and 1° ≈ 2.4rem). A legend therefore subtends roughly the same visual angle on a phone at 30cm and a 4K monitor at 70cm.

The density is low and the hierarchy blunt: a slim station band, then directions at sign scale, then a foot strip. Destinations are ruled rows you can scan in seconds. The world is flat and monochrome on purpose. Depth, colour and ornament are absent, not deferred.

The same sign carries on past the front door. The Garage is a platform departure board: one featured departure at sign scale, then ruled departure rows that each say what the experiment proves. Every page inside the site wears a thin navbar in the same paint and rules, with the current destination as an inverted cell.

The sign also documents itself. A small corner note reads the legend's cap height in degrees from the size actually rendered, labelled approximate. The research the site argues for is visible in its own measurements.

**Key Characteristics:**
- One enamel panel, one paint colour, one grotesque.
- Sizes in rem as degrees of visual angle; legends at 4rem (≈1.2° cap height) at most, the Garage's single featured departure at 5rem.
- Square white arrow tiles with heavy drawn arrows; thin white rules between every band and row.
- One interactive state: inversion to the white panel.
- Arrows are the only things that move.

## Colors

Two colours, both achromatic: enamel and paint. There is no accent.

### Neutral
- **Matte Enamel** (`enamel`): the panel. It fills the page edge to edge, including the `html` background behind it, and is the ink colour inside arrow tiles and on inverted rows.
- **Sign Paint** (`paint`): all lettering, every rule, arrow tile faces, the inverted hover/focus panel, the tile focus outline, and text selection (selection inverts to paint on enamel).

### Named Rules
**The Two Paints Rule.** Every pixel is enamel or paint. No third colour, no tint, no translucency, no gradient. Hierarchy comes from size, weight and position, never hue.

**The Inversion Rule.** Paint and enamel swap; they never blend. A state that needs emphasis inverts (paint ground, enamel type) rather than introducing a highlight colour.

## Typography

**Display Font:** Inter Tight, self-hosted woff2 under SIL OFL (`static/fonts/inter-tight-latin.woff2`, plus `inter-tight-approx.woff2` carrying only U+2248 "≈"), weights 500–700, `font-display: swap`, declared once in `src/styles/home.css` and preloaded by the home page and the navbar shell.
**Body Font:** the same Inter Tight. One grotesque for everything.
**Fallback:** "Inter Tight Fallback", an Arial/Helvetica/Liberation Sans local face at `size-adjust: 94.5%`, so a fallback frame is never wider than Inter Tight and cannot overrun a nowrap legend or label.

**Character:** A neutral, tight sign grotesque at heavy weights (600–700 for lettering, 650 for destinations). It reads as public signage, not as a brand voice. Inter Tight was chosen by measurement against the approved comp's lettering; the detector's overused-font finding on Inter was suppressed as an agent decision, not the user's.

### Hierarchy
- **Legend** (700, 4rem max, line-height 1, -0.02em, nowrap): the direction headings ("Reach me", "The work — Garage"). The only display size.
- **Destination** (650, 1.5rem max, line-height 1, -0.005em): row labels. All rows on a panel share one size: the largest at which the longest label (the email) fits beside its arrow.
- **Name** (700, 1.375rem, -0.01em): the station band's name.
- **Offer** (600, 1.125rem, line-height 1.3): the band's role and place; it may wrap after the dash, never inside the place name.
- **Foot** (600, 0.9375rem): secondary links in the foot strip.
- **Note** (500, 0.75rem, -0.015em): the computed cap-height note. This is the floor; nothing is set smaller.
- **Featured** (700, 5rem max, line-height 1, -0.02em, nowrap): the Garage's featured departure ("The Ergonomic Web"), `min(5rem, room × fit)` where room is the board width less the tile and its gap. The one size above the legend; see the Legend Height Rule.
- **Pillars** (700, 1.5rem max, line-height 1.3, -0.01em, `text-wrap: balance`): the line under the featured departure, `max(1rem, min(1.5rem, room × fit))`; one line while it fits, wrapping rather than shrinking below 1rem.
- **Row Title** (700, 1.625rem, -0.005em): departure-row titles on the Garage board; 1.375rem in the compact board.
- **Row Claim** (500, 1.25rem, line-height 1.3, `text-wrap: pretty`): the one line on what an experiment proves; 1rem in the compact board.
- **Nav Label** (600; 1rem in the bottom bar, 0.875rem in the side rail, 1.25rem in the top strip): navbar destinations.

Every text line box is trimmed to cap height and alphabetic baseline (`text-box: trim-both cap alphabetic`), so rules and gaps measure from ink, not from leading.

### Named Rules
**The Legend Height Rule.** Legends are 4rem at most, and the two legends on one panel differ by at most one size step (×1.08). A legend steps down only when its words would overrun its column, computed from measured em widths of the set text in Inter Tight (fit factor = 0.99 / measured em width). The legend track always reserves a 4rem legend's cap height, so rows below hold their line whatever size the legends step to. **Exception: the featured departure.** A board's single featured departure, standing alone beside its tile with no second legend to match, reaches 5rem, fitted by the same measured-em method.

**The One Grotesque Rule.** One family, weights 500–700. No second face, no italic, no mono, no system display face.

**The Measured Note Rule.** Any figure the sign states about itself is computed live from what is rendered and labelled approximate (≈). The cap-height note is (rendered legend rem × 0.7275 cap-height/em) ÷ 2.4 rem/°.

## Layout

**Panel.** A full-viewport grid in three bands: station band, directions, foot strip (`auto 1fr auto`, min-height 100dvh). The panel runs edge to edge with a side margin of `edge` (1.25rem on phone-sized screens), honouring safe-area insets. Past 80rem (`measure`) of width the lettering stays together in the middle while the enamel continues to the edges.

**Directions.** On the panel, two equal columns separated by `gutter`, sharing tile, legend and row tracks through subgrid so both sides' rows start level. Each column: tile, then legend 1rem below, then rows. The side with fewer destinations takes a more generous row pitch (`row-sparse` vs `row`).

**Height budget.** At full spacing the panel stands 42.6rem (`panel`). On a shorter landscape screen it gives way in a fixed order, each stage starting where the previous one ends: (1) the foot's bottom margin (up to 1.5625rem); (2) the tiles, from 9.25rem down to 6.5rem; (3) the spacing between bands (up to 2rem); (4) row pitch, down to 2.5rem (`row-min`); (5) the tiles again, down to 5rem (`tile-min`). With the budget spent the panel stands 31rem.

**Compact sign.** Below 31rem of height (written out per tier in px: 506/620/744/868/992px), and in any portrait orientation, the compact sign takes over. Each tile stands beside its legend on the side it points (left tile left of "Reach me", right tile right of "The work"), tiles sized clamp(3.5rem, 13% of the column, 5rem) with `tile-gap` between, and rows span the full direction width. In portrait the directions stack in a single column 2.75rem apart. Compact tiles do not give, and compact rows keep a 2.75rem (44px on a phone) pitch for thumbs, so phone landscape scrolls by design.

**Portrait never gives way.** In portrait the budget is off: the page scrolls as a phone page does.

**Touch targets.** On coarse pointers foot links extend to a full-height target (1.0625rem block padding) without changing their visual position.

**Garage board.** One column inside the `measure`, side margin `edge` (1.875rem), 2rem above and 3rem below. The featured departure (an 8.75rem tile, a 1.5rem gap, then featured and pillars 1.6875rem apart, starting 0.875rem below the tile's top) sits 1.375rem above the departure rows. Row pitch is 3.75rem (`board-row`). Each row is three columns, title, claim and arrow, 1rem apart. The title column is `min(21.25rem, 100cqi − longest claim − 3.625rem)`, so claims stay on one line and the title column gives way first. When the board is narrower than 47.5rem (container query) each claim drops under its title, 0.625rem below it, with 1rem block padding.

**Garage height budget.** The board needs the bar (3.125rem under the laptop top strip, otherwise 0) plus 32.125rem (`board`). On a shorter landscape screen it gives way in order: (1) the tile, 8.75rem down to 7.25rem; (2) the space above and below the departure (up to 1.125rem, two-thirds from above, one-third from below); (3) row pitch, 3.75rem down to 3.25rem. Past that the page scrolls; lettering never shrinks.

**Compact board.** In portrait, or at 506px or less on either axis, the budget is off and the page scrolls. The edge is 1.25rem and the top padding 1.5rem; the tile is clamp(3.5rem, 13cqi, 5rem) with a 1rem gap and stands beside the featured departure, the pillars run full width beneath (1.25rem below), and every row stacks its claim under its title at 1.375rem/1rem with a 4.5rem (`board-row-compact`) pitch.

**Navbar placements.** The shell places the bar where the ergonomic research puts it, and the sign world only sets its size and lettering:
- *Portrait:* a bottom bar of equal columns, 4rem tall plus the bottom safe-area inset, a rule on top, inset 1.25rem from the sides.
- *Landscape under 1200px:* a right rail 4.5rem wide plus the right safe-area inset, destinations stacked at the bottom (1.25rem block padding), a rule on its left, cells 3.5rem tall.
- *Landscape at 1200px and up:* a top strip 3.125rem tall with a rule beneath, inside the same margins as the board (`max(1.875rem, (100% − 80rem) / 2)`); cells 2.25rem tall with 0.75rem inline padding, 0.5rem apart, standing on the rule. The first cell is pulled out by its padding so its letters, not its cell, start on the page edge.

### Named Rules
**The Budget Order Rule.** When height runs short, give back space in the recorded order and only down to the recorded floors. Below the floors, change layout (compact sign); never shrink lettering to fit height.

## Elevation & Depth

None. The sign is a single flat enamel plane with paint on it. There are no shadows, no layered surfaces, no blur and no gradients; separation comes from thin white rules (`rule`, 0.125rem) and from white tiles standing on the enamel. Emphasis is inversion, not lift.

### Named Rules
**The Flat Enamel Rule.** Nothing casts a shadow and nothing floats. If something needs to stand out, it becomes a paint panel.

## Shapes

Square everywhere: zero radius on tiles, rows and inverted panels (`rounded.none`). Rules are full-width hairlines at 0.125rem, drawn above every destination row and closing the list beneath, under the station band and over the foot strip. Arrow tiles are true squares (aspect-ratio 1). The tile arrow is a heavy, flat-ended filled chevron-and-shaft drawn in SVG (viewBox 100, filling the tile); the row arrow is a stroked line arrow (viewBox 24, stroke 3, 1.625rem). Arrows are drawn, never typed glyphs. Both paths are shared from `src/lib/sign/arrows.js` (`SIGN_ARROW`, pointing right and mirrored with `scale: -1 1`; `ROW_ARROW`).

## Components

### Destination Row
The primary action. A ruled row: label on the left, line arrow on the right, both at rest on the rules' edges.
- **Shape:** square, full column width, rule above (and beneath the last row).
- **Height:** `row` pitch less the rule; `row-sparse` on the sparser direction; gives down to `row-min` under the height budget; `row-compact` in the compact sign.
- **Hover / Focus:** the row inverts to a paint panel flush with the rules, enamel type (0.12s ease-out). On the white panel the label and arrow step `inset` (0.375rem) inside it. Focus uses the same inversion; there is no separate outline.

### Arrow Tile
The sign's memorable element: a paint square carrying an enamel arrow pointing the way of its direction (left for Reach me, right for The work).
- **Size:** `tile` (9.25rem), giving to `tile-min` under the budget; clamp(3.5rem, 13% of column, 5rem) in the compact sign.
- **Linking:** where a direction has a single destination index (the Garage), its tile is a link; otherwise it is decorative (`aria-hidden`).
- **Hover / Focus:** the tile itself stays white and does not invert. Pointing at the tile, or at any row in its direction, leans the tile's arrow 7% the way it points. A linked tile's own focus is a 2px (`rule`) paint outline at `inset` (0.375rem) offset.

### Legend
The direction heading at sign scale; see the Legend Height Rule. Nowrap, sized per column from measured em widths.

### Station Band
Name on the left, offer on the right, aligned on their last baselines, a rule beneath (0.875rem below the ink). Wraps to stacked lines on narrow screens.

### Foot Strip
Under a rule: secondary links (GitHub, LinkedIn, About, Friends) on the left at `foot` size, the computed cap-height note on the right. Foot links invert to a paint panel on hover and focus exactly as rows do, with a 0.5rem hit pad that does not shift their position.

### Featured Departure
The Garage's starting point: a paint arrow tile with the featured legend beside it and the pillars line beneath.
- **Size:** tile `tile-featured` (8.75rem), giving to `tile-featured-min` (7.25rem) under the Garage budget; `tile-gap-featured` (1.5rem) to the text.
- **Linking:** the whole tile-and-text block is one link.
- **Hover / Focus:** the tile stays white and its arrow leans 7% the way it points; the text does not invert. Focus is a `rule` (0.125rem) paint outline drawn inside the link box (offset −0.125rem), flush with the board column.

### Departure Row
A destination row that says what it proves: title, claim, stroked arrow, ruled above and closed beneath like every destination row.
- **Height:** `board-row` (3.75rem) pitch less the rule, giving to 3.25rem under the budget; `board-row-compact` (4.5rem) in the compact board, with 1rem block padding whenever the claim sits under the title.
- **Type:** Row Title and Row Claim; arrow 1.625rem, stroke 3.
- **Hover / Focus:** the Inversion Rule, exactly as the Destination Row: a paint panel flush with the rules, enamel type (0.12s ease-out); the title and arrow step `inset` (0.375rem) inside. The claim holds still.

### Navbar
The site's wayfinding strip on every page inside the shell: Home, Garage, Friends, About, in Nav Label type on enamel behind a thin rule. No icons.
- **Placement:** bottom bar, right rail or top strip (see Layout).
- **Current destination:** an inverted paint cell. The destination's own page carries `aria-current="page"`; an article inside a section marks the section `aria-current="true"`. Home is never marked from inside the shell.
- **Hover:** the cell inverts (0.12s ease-out).
- **Focus:** the cell inverts and adds an enamel `rule` (0.125rem) ring at −0.25rem offset inside it, so focus stays visible on the current cell and never reads as a second current page.
- **Cells:** equal columns, 4rem tall in the bottom bar; 3.5rem tall in the rail; 2.25rem tall with 0.75rem inline padding in the strip.

### Motion
- **Arrival (once):** both tile arrows push outward from the middle of the sign, away from each other (from 9% inward, 0.9s, 0.15s delay, `cubic-bezier(0.16, 1, 0.3, 1)`).
- **Lean:** tile arrow translates 7% the way it points (0.3s, same easing). On the Garage the single featured arrow pushes out from 9% behind and leans when the departure is hovered or focused.
- **Inset step:** row label and arrow translate 0.375rem (0.3s, same easing).
- All movement is gated on `prefers-reduced-motion: no-preference`; the colour inversions stay for everyone.

### Named Rules
**The One State Rule.** The sign has exactly one interactive state: inversion to the white panel. No underlines, no colour shifts, no scale, no glow.

**The Arrows Move Rule.** Only arrows and the label stepping inside an inverted row move. Panels, legends and rules never animate.

## Do's and Don'ts

### Do:
- **Do** set every size in rem and reason about it in degrees (1° ≈ 2.4rem); state measured figures as approximate (≈).
- **Do** keep legends at 4rem or less, with the two legends on one panel within one step (×1.08) of each other, stepping down only when the words would overrun the column; only a board's single featured departure reaches 5rem.
- **Do** present destinations as ruled rows ending in a drawn line arrow, with rules at 0.125rem.
- **Do** invert to the paint panel, flush with the rules, for hover and focus; step the label and arrow 0.375rem inside.
- **Do** give back height in the recorded budget order and switch to the compact sign below 31rem; keep 2.75rem (44px) compact row pitch on phones even if landscape scrolls.
- **Do** keep the Arial-metric fallback at size-adjust 94.5% wherever Inter Tight sets nowrap text.
- **Do** gate every movement on prefers-reduced-motion.
- **Do** mark the current navbar destination as an inverted paint cell with `aria-current`, and give focus an enamel ring inside the cell (−0.25rem) on top of the inversion.
- **Do** keep row claims to one line beside their titles while they fit, giving way in the title column first and dropping the claim under the title below 47.5rem.

### Don't:
- **Don't** introduce a third colour, a tint, a gradient or translucency on the panel.
- **Don't** use shadows, elevation or blur; the sign is one flat plane.
- **Don't** round corners on tiles, rows or panels.
- **Don't** add a second typeface or set anything smaller than the 0.75rem note.
- **Don't** type arrows as text glyphs or use an icon font; draw them in SVG.
- **Don't** shrink lettering to make a short landscape screen fit; spend the height budget, then go compact.
- **Don't** invert the arrow tile on hover; its arrow leans, the tile stays white.
- **Don't** use any real transit authority's identity, marks or licensed typeface, or brand marks of any kind.
