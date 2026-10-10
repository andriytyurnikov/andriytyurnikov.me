/*
 * The sign world's arrows (DESIGN.md), drawn once and shared.
 *
 * SIGN_ARROW: the solid pictogram on a white tile, in a 100×100 box, pointing right
 * (mirror it with `scale: -1 1` to point left).
 * ROW_ARROW: the stroked arrow ending a destination row, in a 24×24 box, stroke 3.
 * OUT_ARROW: the heavy up-right arrow for links that leave the site, in a 100×100 box,
 * stroked at 13 with butt caps and a mitred corner.
 * OUT_ROW_ARROW: the same up-right arrow at row scale, in a 24×24 box, stroke 3.5.
 */
export const SIGN_ARROW = 'M13 42H63L37 16H57L91 50L57 84H37L63 58H13Z';
export const ROW_ARROW = 'M1 12H21.5M12.5 3L21.5 12L12.5 21';
export const OUT_ARROW = 'M18 82L76 24M32 24H76V68';
export const OUT_ROW_ARROW = 'M3 21L20 4M7 4H20V17';
