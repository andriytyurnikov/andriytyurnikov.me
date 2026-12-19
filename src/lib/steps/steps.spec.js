import { describe, expect, it } from 'bun:test';
import { dragSteps, wheelSteps } from './steps.js';

/**
 * An event with the given fields, made at time t.
 * @param {string} type
 * @param {Record<string, unknown>} fields
 * @param {number} [t]
 */
const event = (type, fields, t = 0) => {
	const e = Object.assign(new Event(type, { cancelable: true }), fields);
	Object.defineProperty(e, 'timeStamp', { value: t });
	return e;
};

/** @param {(onstep: (dir: number) => void) => (node: any) => void} attach */
const setup = (attach) => {
	/** @type {number[]} */
	const steps = [];
	const node = Object.assign(new EventTarget(), { setPointerCapture() {} });
	const detach = attach((dir) => steps.push(dir))(node);
	return { node, steps, detach };
};

/** @param {number} deltaY @param {number} t @param {Record<string, unknown>} [more] */
const wheel = (deltaY, t, more = {}) =>
	event('wheel', { deltaY, deltaMode: 0, ctrlKey: false, ...more }, t);

describe('wheelSteps', () => {
	it('makes one step once a scroll travels far enough, and takes the scroll', () => {
		const { node, steps } = setup((onstep) => wheelSteps({ onstep }));
		const first = wheel(40, 0);
		node.dispatchEvent(first);
		expect(steps).toEqual([]);
		expect(first.defaultPrevented).toBe(true);
		node.dispatchEvent(wheel(40, 10));
		expect(steps).toEqual([1]);
	});

	it('steps up for a scroll up', () => {
		const { node, steps } = setup((onstep) => wheelSteps({ onstep }));
		node.dispatchEvent(wheel(-100, 0));
		expect(steps).toEqual([-1]);
	});

	it('rests after a step, so momentum does not run on through the next levels', () => {
		const { node, steps } = setup((onstep) => wheelSteps({ onstep }));
		node.dispatchEvent(wheel(100, 0));
		for (let t = 16; t < 650; t += 16) node.dispatchEvent(wheel(100, t));
		expect(steps).toEqual([1]);
		node.dispatchEvent(wheel(100, 700));
		expect(steps).toEqual([1, 1]);
	});

	it('counts wheels that scroll by lines in pixels', () => {
		const { node, steps } = setup((onstep) => wheelSteps({ onstep }));
		node.dispatchEvent(wheel(3, 0, { deltaMode: 1 }));
		node.dispatchEvent(wheel(3, 10, { deltaMode: 1 }));
		expect(steps).toEqual([1]);
	});

	it('leaves pinch-zoom and switched-off gestures to the browser', () => {
		let off = false;
		const { node, steps } = setup((onstep) => wheelSteps({ onstep, off: () => off }));
		const pinch = wheel(200, 0, { ctrlKey: true });
		node.dispatchEvent(pinch);
		off = true;
		const ignored = wheel(200, 10);
		node.dispatchEvent(ignored);
		expect(steps).toEqual([]);
		expect(pinch.defaultPrevented).toBe(false);
		expect(ignored.defaultPrevented).toBe(false);
	});

	it('leaves a sideways scroll to the browser, for its swipe back and forward', () => {
		const { node, steps } = setup((onstep) => wheelSteps({ onstep }));
		const swipes = [wheel(0, 0, { deltaX: -120 }), wheel(30, 10, { deltaX: 90 })];
		for (const swipe of swipes) node.dispatchEvent(swipe);
		expect(steps).toEqual([]);
		expect(swipes.map((s) => s.defaultPrevented)).toEqual([false, false]);
		// Mostly down, a little sideways: still a step.
		node.dispatchEvent(wheel(100, 20, { deltaX: 20 }));
		expect(steps).toEqual([1]);
	});

	it('while busy, takes the scroll but makes no step, and starts counting afresh after', () => {
		let busy = true;
		const { node, steps } = setup((onstep) => wheelSteps({ onstep, busy: () => busy }));
		const during = wheel(200, 0);
		node.dispatchEvent(during);
		expect(during.defaultPrevented).toBe(true);
		busy = false;
		node.dispatchEvent(wheel(40, 10));
		expect(steps).toEqual([]);
		node.dispatchEvent(wheel(40, 20));
		expect(steps).toEqual([1]);
	});

	it('stops listening when detached', () => {
		const { node, steps, detach } = setup((onstep) => wheelSteps({ onstep }));
		/** @type {() => void} */ (detach)();
		node.dispatchEvent(wheel(200, 0));
		expect(steps).toEqual([]);
	});
});

describe('dragSteps', () => {
	/** @param {string} type @param {number} clientY @param {boolean} [isPrimary] */
	const pointer = (type, clientY, isPrimary = true) =>
		event(type, { clientY, isPrimary, pointerId: 1 });

	it('steps down a level for each distance dragged up, and up for a drag down', () => {
		const { node, steps } = setup((onstep) => dragSteps({ onstep }));
		node.dispatchEvent(pointer('pointerdown', 500));
		node.dispatchEvent(pointer('pointermove', 450));
		expect(steps).toEqual([]);
		node.dispatchEvent(pointer('pointermove', 430));
		node.dispatchEvent(pointer('pointermove', 360));
		expect(steps).toEqual([1, 1]);
		node.dispatchEvent(pointer('pointermove', 450));
		expect(steps).toEqual([1, 1, -1]);
	});

	it('ignores moves without a press, after letting go, and from other pointers', () => {
		const { node, steps } = setup((onstep) => dragSteps({ onstep }));
		node.dispatchEvent(pointer('pointermove', 100));
		node.dispatchEvent(pointer('pointerdown', 500));
		node.dispatchEvent(pointer('pointermove', 300, false));
		node.dispatchEvent(pointer('pointerup', 500));
		node.dispatchEvent(pointer('pointermove', 300));
		expect(steps).toEqual([]);
	});

	it('makes no step while busy', () => {
		let busy = true;
		const { node, steps } = setup((onstep) => dragSteps({ onstep, busy: () => busy }));
		node.dispatchEvent(pointer('pointerdown', 500));
		node.dispatchEvent(pointer('pointermove', 400));
		busy = false;
		node.dispatchEvent(pointer('pointermove', 300));
		expect(steps).toEqual([1]);
	});
});
