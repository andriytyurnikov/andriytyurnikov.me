/*
 * The sign world's pictograms (DESIGN.md): a place drawn on a white tile, where an arrow
 * would point to it. Solid shapes in a 100×100 box, in the arrows' weight, filled with the
 * nonzero rule: every subpath winds the same way, so overlaps join without seams.
 *
 * GARAGE: a gable frame 13 thick around a closed roll-up door of three 6-high slats; the
 * slats run into the walls. Spans 11–89 × 16–86, the box SIGN_ARROW fills.
 */
export const GARAGE =
	'M11 86V47L50 16L89 47V86H76V53.28L50 32.61L24 53.28V86Z' +
	'M18 58H82V64H18ZM18 69H82V75H18ZM18 80H82V86H18Z';
