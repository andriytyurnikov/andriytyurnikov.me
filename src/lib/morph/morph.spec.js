import { afterEach, describe, expect, it, vi } from 'bun:test';
import { Morph, boxOf, onScreen } from './morph.js';

/** A Web Animation stand-in: finish() or cancel() settles `finished`. */
class FakeAnimation {
	/** @param {unknown[]} frames */
	constructor(frames) {
		this.frames = frames;
		this.cancelled = false;
		this.finished = new Promise((resolve, reject) => {
			this.finish = () => resolve(this);
			this.cancel = () => {
				this.cancelled = true;
				reject(new Error('AbortError'));
			};
		});
		this.finished.catch(() => {});
	}
}

const element = () => {
	/** @type {FakeAnimation[]} */
	const played = [];
	const el = {
		style: /** @type {Record<string, string>} */ ({ position: 'relative' }),
		dataset: /** @type {Record<string, string>} */ ({}),
		played,
		/** @param {unknown[]} frames */
		animate(frames) {
			const a = new FakeAnimation(frames);
			played.push(a);
			return a;
		}
	};
	return el;
};

/** @param {ReturnType<typeof element>} el */
const morphOf = (el) => new Morph(/** @type {HTMLElement} */ (/** @type {unknown} */ (el)));

describe('Morph', () => {
	it('pins the element while it moves, then puts it back', async () => {
		const el = element();
		const morph = morphOf(el);
		const done = morph.run([{ top: '0px' }, { top: '10px' }], 500);
		expect(el.style).toMatchObject({ position: 'fixed', inset: 'auto', margin: '0px' });
		expect('morph' in el.dataset).toBe(true);
		expect(morph.moving).toBe(true);
		el.played[0].finish();
		expect(await done).toBe(true);
		expect(el.style).toMatchObject({ position: 'relative', inset: '', margin: '' });
		expect('morph' in el.dataset).toBe(false);
		expect(morph.moving).toBe(false);
	});

	it('plays the others alongside, and drops every animation at the end', async () => {
		const el = element();
		const content = element();
		const done = morphOf(el).run([{}, {}], 300, [
			[/** @type {Element} */ (/** @type {unknown} */ (content)), [{ opacity: 0 }, { opacity: 1 }]]
		]);
		expect(content.played).toHaveLength(1);
		el.played[0].finish();
		await done;
		expect(el.played[0].cancelled).toBe(true);
		expect(content.played[0].cancelled).toBe(true);
	});

	it('a new move cuts the last one short', async () => {
		const el = element();
		const morph = morphOf(el);
		const first = morph.run([{}, {}], 500);
		const second = morph.run([{}, {}], 500);
		expect(await first).toBe(false);
		expect(el.style.position).toBe('fixed');
		el.played[1].finish();
		expect(await second).toBe(true);
		expect(el.style.position).toBe('relative');
	});

	it('stop() cuts a move short and puts the element back', async () => {
		const el = element();
		const morph = morphOf(el);
		const done = morph.run([{}, {}], 500);
		morph.stop();
		expect(await done).toBe(false);
		expect(el.style.position).toBe('relative');
	});
});

describe('boxOf', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('gives the element’s place on screen and its corner radius, in px', () => {
		vi.stubGlobal('getComputedStyle', () => ({ borderTopLeftRadius: '22px' }));
		const el = /** @type {Element} */ (
			/** @type {unknown} */ ({
				getBoundingClientRect: () => ({ top: 10, left: 20.5, width: 120, height: 52 })
			})
		);
		expect(boxOf(el)).toEqual({
			top: '10px',
			left: '20.5px',
			width: '120px',
			height: '52px',
			borderRadius: '22px'
		});
	});
});

describe('onScreen', () => {
	it('is true only for an element in the document and drawn', () => {
		/** @param {object} fields */
		const el = (fields) => /** @type {HTMLElement} */ (/** @type {unknown} */ (fields));
		expect(onScreen(el({ isConnected: true, offsetParent: {} }))).toBe(true);
		expect(onScreen(el({ isConnected: false, offsetParent: {} }))).toBe(false);
		expect(onScreen(el({ isConnected: true, offsetParent: null }))).toBe(false);
		expect(onScreen(null)).toBe(false);
	});
});
