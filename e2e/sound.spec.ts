import { test, expect } from '@playwright/test';

test('the sound setting reaches the other open tabs', async ({ context }) => {
	const here = await context.newPage();
	const there = await context.newPage();
	await here.goto('/garage');
	await there.goto('/friends');
	const mine = here.locator('button.sound');
	const theirs = there.locator('button.sound');
	await expect(theirs).toHaveAttribute('aria-pressed', 'true');

	// A click before hydration does nothing, so click until the setting answers.
	await expect(async () => {
		if ((await mine.getAttribute('aria-pressed')) === 'true') await mine.click();
		await expect(mine).toHaveAttribute('aria-pressed', 'false', { timeout: 1000 });
	}).toPass();
	await expect(theirs).toHaveAttribute('aria-pressed', 'false');
	await expect(there.locator('html')).toHaveAttribute('data-sound', 'off');

	await theirs.click();
	await expect(mine).toHaveAttribute('aria-pressed', 'true');
	await expect(here.locator('html')).not.toHaveAttribute('data-sound');
});
