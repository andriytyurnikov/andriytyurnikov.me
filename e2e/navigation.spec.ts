import { test, expect, type Page } from '@playwright/test';

/** A destination in the navbar, which every page inside the shell has. */
const navbar = (page: Page, name: string) =>
	page.getByRole('navigation', { name: 'Site' }).getByRole('link', { name, exact: true });

/** The page's own heading: its h1. */
const title = (page: Page, name: string) =>
	page.getByRole('heading', { level: 1, name, exact: true });

/** The home page's way to the Garage. */
const garageRow = (page: Page) => page.getByRole('link', { name: 'Research, in progress' });

test.describe('Navigation', () => {
	test('home page loads with content', async ({ page }) => {
		await page.goto('/');
		await expect(title(page, 'Andriy Tyurnikov')).toBeVisible();
		await expect(page.locator('.p-job-title')).toHaveText('Full-stack product developer');
		await expect(page.getByRole('link', { name: 'Email' })).toHaveAttribute('href', /^mailto:/);
		await expect(garageRow(page)).toBeVisible();
	});

	test('home leads to the garage', async ({ page }) => {
		await page.goto('/');
		await garageRow(page).click();
		await expect(page).toHaveURL('/garage');
		await expect(title(page, 'My garage')).toBeVisible();
	});

	test('garage page shows experiment links', async ({ page }) => {
		await page.goto('/garage');
		await expect(page.locator('text=Skywalk Experiment')).toBeVisible();
		await expect(page.locator('text=Glowing Ice')).toBeVisible();
		await expect(page.locator('text=ErgoUI')).toBeVisible();
		await expect(page.locator('a:has-text("cuelume-svelte")')).toHaveAttribute('target', '_blank');
		await expect(page.locator('text=Field of View Map')).toHaveCount(0);
		await expect(page.locator('text=Mobile-first Layouts')).toHaveCount(0);
	});

	test('fov-map, off the board, opens by URL and leads back to the garage', async ({ page }) => {
		await page.goto('/garage/fov-map');
		await page.click('text=Back');
		await expect(page).toHaveURL('/garage');
	});

	test('navbar home link works', async ({ page }) => {
		await page.goto('/garage');
		await navbar(page, 'Home').click();
		await expect(page).toHaveURL('/');
		await expect(title(page, 'Andriy Tyurnikov')).toBeVisible();
	});

	test('navbar friends link works', async ({ page }) => {
		await page.goto('/garage');
		await navbar(page, 'Friends').click();
		await expect(page).toHaveURL('/friends');
		await expect(title(page, 'Friends in Craft')).toBeVisible();
		await expect(navbar(page, 'Friends')).toHaveAttribute('aria-current', 'page');
	});

	test('navbar about link works', async ({ page }) => {
		await page.goto('/garage');
		await navbar(page, 'About').click();
		await expect(page).toHaveURL('/about');
		await expect(title(page, 'About')).toBeVisible();
		await expect(navbar(page, 'About')).toHaveAttribute('aria-current', 'page');
	});

	test('direct URL access works', async ({ page }) => {
		for (const [path, name] of [
			['/garage', 'My garage'],
			['/friends', 'Friends in Craft'],
			['/about', 'About']
		]) {
			await page.goto(path);
			await expect(page).toHaveURL(path);
			await expect(title(page, name)).toBeVisible();
		}
	});

	test('browser back button navigation', async ({ page }) => {
		await page.goto('/');
		await garageRow(page).click();
		await expect(page).toHaveURL('/garage');

		await page.click('text=Skywalk Experiment');
		await expect(page).toHaveURL('/skywalk');

		await page.goBack();
		await expect(page).toHaveURL('/garage');

		await page.goBack();
		await expect(page).toHaveURL('/');
	});
});
