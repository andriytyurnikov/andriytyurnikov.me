import { test, expect } from '@playwright/test';

const SITE = 'https://andriytyurnikov.me';

/** Page views on their way to GoatCounter. None gets there: the browser's sendBeacon only notes them. */
let sent: { path: string | null; title: string | null; referrer: string | null }[];

test.beforeEach(async ({ page, baseURL }) => {
	sent = [];
	await page.exposeFunction('note', (url: string) => {
		if (!url.startsWith('https://andriytyurnikov.goatcounter.com/count?')) return;
		const query = new URL(url).searchParams;
		sent.push({ path: query.get('p'), title: query.get('t'), referrer: query.get('r') });
	});
	await page.addInitScript(() => {
		navigator.sendBeacon = (url) => {
			(window as unknown as { note: (url: string) => void }).note(String(url));
			return true;
		};
	});
	await page.route('**/_vercel/**', (route) => route.abort());
	// The build under test, at the site's own address.
	await page.route(`${SITE}/**`, async (route) => {
		const { pathname, search } = new URL(route.request().url());
		await route.fulfill({ response: await route.fetch({ url: baseURL + pathname + search }) });
	});
});

test('each page is counted once, and the referrer only with the first', async ({ page }) => {
	const navbar = (name: string) =>
		page.getByRole('navigation', { name: 'Site' }).getByRole('link', { name, exact: true });
	const garage = { path: 'andriytyurnikov.me/garage', title: 'My garage — Andriy Tyurnikov' };
	const friends = {
		path: 'andriytyurnikov.me/friends',
		title: 'Friends in Craft — Andriy Tyurnikov'
	};

	await page.goto(`${SITE}/garage`, { referer: 'https://example.com/' });
	await expect.poll(() => sent).toEqual([{ ...garage, referrer: 'https://example.com/' }]);

	await navbar('Friends').click();
	await expect(page).toHaveURL(`${SITE}/friends`);
	await navbar('Friends').click(); // already open
	await navbar('My garage').click();
	await expect(page).toHaveURL(`${SITE}/garage`);
	await page.goBack();
	await expect
		.poll(() => sent.slice(1))
		.toEqual([friends, garage, friends].map((view) => ({ ...view, referrer: null })));
});

test('nothing is counted off the site', async ({ page }) => {
	await page.goto('/garage');
	// Once the Sound setting answers, the page is hydrated, and would have asked for the script.
	const sound = page.locator('button.sound');
	await expect(async () => {
		if ((await sound.getAttribute('aria-pressed')) === 'true') await sound.click();
		await expect(sound).toHaveAttribute('aria-pressed', 'false', { timeout: 1000 });
	}).toPass();
	await expect(page.locator('script[data-goatcounter]')).toHaveCount(0);
	expect(sent).toEqual([]);
});
