/*
 * BLOB
 * ====
 *
 * The rail's spotlight in Spring mode: a soft thing moved by Disney's rules of animation rather than
 * an easing. Two ends, each tethered by a spring to where it is going, joined by a springy body.
 *
 * - Anticipation: from rest, the end ahead first draws back (windup, pull), squashing the body.
 * - Squash and stretch: it is drawn thinner stretched and taller squashed, keeping some of its area
 *   (heightOf).
 * - Follow-through and overlapping action: the end ahead leaves first and stops hard; the end behind
 *   follows a beat later (lag) on a looser spring and runs on into it, so it lands squashed and
 *   springs back.
 * - Slow in and slow out: springs, which carry their speed into a change of course too.
 * - Exaggeration, held in check: a tether pulls no harder from afar than from reach away, so a long
 *   jump overshoots no more than a short one; and the rail's ends are walls it squashes against.
 *
 * Units: px, ms in the API, seconds inside. A spring is a frequency and a damping ratio, the two
 * numbers to tune by eye: hz, how quick it is; damping, 1 never overshoots, lower rings longer.
 *
 * Every number to tune is in DIALS, as [value, min, max, step]: the shape DialKit's panel reads, so
 * in dev the panel tunes the blob live and its Save writes the values back here.
 */

/** @typedef {{ hz: number, damping: number }} Spring */
/**
 * @typedef {{
 *   lead: Spring, tail: Spring, body: Spring,
 *   windup: number, pull: number, lag: number, rewidth: number, reach: number, bounce: number
 * }} Tuning
 */

/** The blob's tuning, as DialKit's panel takes it: [value, min, max, step]. */
export const DIALS = {
	/** The end ahead: quick and firm, so it stops hard. */
	lead: { hz: [3.6, 0.5, 10, 0.1], damping: [0.7, 0.05, 1.5, 0.01] },
	/** The end behind: looser, so it runs on into the end ahead. */
	tail: { hz: [2.6, 0.5, 10, 0.1], damping: [0.38, 0.05, 1.5, 0.01] },
	/** The body between them, holding the width of the stop it is going to. */
	body: { hz: [2.4, 0.5, 10, 0.1], damping: [0.3, 0.05, 1.5, 0.01] },
	/** ms the end ahead draws back for, from rest, before it goes. */
	windup: [90, 0, 300, 5],
	/** How far it draws back, as a share of the width. */
	pull: [0.18, 0, 0.5, 0.01],
	/** ms the end behind waits after the windup. */
	lag: [60, 0, 300, 5],
	/** ms over which the body's width at rest turns from the stop left's to the next one's. */
	rewidth: [400, 20, 1200, 10],
	/** px: from further away a tether pulls no harder. */
	reach: [80, 5, 300, 5],
	/** The share of its speed an end keeps, bouncing off a wall. */
	bounce: [0.3, 0, 1, 0.01]
};

/**
 * The values alone, without their ranges.
 * @param {object} dials
 * @returns {any}
 */
const valuesOf = (dials) =>
	Object.fromEntries(
		Object.entries(dials).map(([k, v]) => [k, Array.isArray(v) ? v[0] : valuesOf(v)])
	);

/** The tuning a blob starts with. @type {Tuning} */
export const TUNING = valuesOf(DIALS);

/** ms per integration step: the motion is the same at any frame rate. */
const STEP = 1;
const H = STEP / 1000;

/** @param {Spring} s */
const stiffness = (s) => (2 * Math.PI * s.hz) ** 2;
/** @param {Spring} s */
const friction = (s) => 4 * Math.PI * s.hz * s.damping;
/**
 * y, held within r of 0: how far a tether pulls from.
 * @param {number} y
 * @param {number} r
 */
const within = (y, r) => Math.max(-r, Math.min(r, y));

/**
 * How tall the blob stands, as a share of its height at rest: thinner stretched, taller squashed.
 * @param {number} width
 * @param {number} rest the width at rest
 */
export const heightOf = (width, rest) =>
	Math.min(1.12, Math.max(0.7, (rest / Math.max(width, 1)) ** 0.4));

export class Blob {
	/** The ends, left and right: px, and px/s. */
	ends = [
		{ x: 0, v: 0 },
		{ x: 0, v: 0 }
	];
	/** px the ends may not pass, left and right. */
	walls = [-Infinity, Infinity];
	/** Its springs and beats, read every step, so a change takes effect mid-move. */
	tune = TUNING;
	/** Where the ends are going. */
	#to = [0, 0];
	/** The body's width at rest when the move began, which it turns from. */
	#restFrom = 0;
	/** Where they were when the move began: the end behind waits there through the lag. */
	#from = [0, 0];
	/** 1 to the right, -1 to the left. */
	#dir = 1;
	/** ms into the move. */
	#t = 0;
	/** ms of windup in this move: none for a move that begins in flight. */
	#windup = 0;
	/** ms not yet stepped. */
	#carry = 0;
	#resting = true;

	get left() {
		return this.ends[0].x;
	}
	get right() {
		return this.ends[1].x;
	}
	/** Height as a share of the height at rest. */
	get height() {
		return heightOf(this.right - this.left, this.#rest());
	}
	get resting() {
		return this.#resting;
	}

	/**
	 * At rest there, at once.
	 * @param {number} left
	 * @param {number} right
	 */
	place(left, right) {
		this.ends = [
			{ x: left, v: 0 },
			{ x: right, v: 0 }
		];
		this.#to = [left, right];
		this.#restFrom = right - left;
		this.#resting = true;
	}

	/**
	 * Sent there. From rest it winds up first; in flight it changes course, keeping its speed.
	 * @param {number} left
	 * @param {number} right
	 * @param {number} dir which way the move goes: > 0 right, otherwise left
	 */
	go(left, right, dir) {
		this.#windup = this.#resting ? this.tune.windup : 0;
		this.#restFrom = this.#rest();
		this.#to = [left, right];
		this.#from = [this.left, this.right];
		this.#dir = dir > 0 ? 1 : -1;
		this.#t = 0;
		this.#carry = 0;
		this.#resting = false;
	}

	/**
	 * Moves on by ms.
	 * @param {number} ms
	 * @returns {boolean} whether it is still moving
	 */
	advance(ms) {
		if (this.#resting) return false;
		this.#carry += ms;
		while (this.#carry >= STEP) {
			this.#step();
			this.#carry -= STEP;
			this.#t += STEP;
		}
		const lag = this.#windup ? this.#windup + this.tune.lag : 0;
		const near = this.ends.every((e, i) => Math.abs(e.x - this.#to[i]) < 0.25 && Math.abs(e.v) < 2);
		if (this.#t >= lag && near) this.place(this.#to[0], this.#to[1]);
		return !this.#resting;
	}

	/** The body's width at rest: from the stop left's to the next one's, along a smoothstep, so
	 * stops of unlike widths never make it change at once. */
	#rest() {
		const k = Math.min(1, this.#t / this.tune.rewidth);
		return this.#restFrom + (this.#to[1] - this.#to[0] - this.#restFrom) * k * k * (3 - 2 * k);
	}

	#step() {
		const { lead: LEAD, tail: TAIL, body: BODY, pull, lag, reach, bounce } = this.tune;
		const ahead = this.#dir > 0 ? 1 : 0;
		const behind = 1 - ahead;
		const [left, right] = this.ends;
		// The body, pulling the ends together when stretched and apart when squashed; this is its
		// force on the right end, and the left end feels the opposite.
		const rest = this.#rest();
		const body = -stiffness(BODY) * (right.x - left.x - rest) - friction(BODY) * (right.v - left.v);
		const sign = [-1, 1];

		const lead = this.ends[ahead];
		if (this.#t < this.#windup) {
			// Anticipation: drawn back along a smoothstep, arriving at rest, then let go.
			const k = Math.min(1, (this.#t + STEP) / this.#windup);
			const width = this.#from[1] - this.#from[0];
			const x = this.#from[ahead] - this.#dir * pull * width * k * k * (3 - 2 * k);
			lead.v = (x - lead.x) / H;
			lead.x = x;
		} else {
			const a =
				-stiffness(LEAD) * within(lead.x - this.#to[ahead], reach) -
				friction(LEAD) * lead.v +
				sign[ahead] * body;
			lead.v += a * H;
			lead.x += lead.v * H;
		}

		const tail = this.ends[behind];
		const goes = this.#t >= (this.#windup ? this.#windup + lag : 0);
		const to = goes ? this.#to[behind] : this.#from[behind];
		const a =
			-stiffness(TAIL) * within(tail.x - to, reach) - friction(TAIL) * tail.v + sign[behind] * body;
		tail.v += a * H;
		tail.x += tail.v * H;

		if (left.x < this.walls[0]) {
			left.x = this.walls[0];
			if (left.v < 0) left.v *= -bounce;
		}
		if (right.x > this.walls[1]) {
			right.x = this.walls[1];
			if (right.v > 0) right.v *= -bounce;
		}
	}
}
