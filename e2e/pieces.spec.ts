import { expect, test } from '@playwright/test';

// Cards only say what was pressed; each page has to act on it. One that
// forgot to would leave a button that does nothing.
const PAGES = ['/', '/art', '/art/items', '/product/PINT-101', '/wishlist', '/bag'];

for (const path of PAGES) {
  test(`a card adds to the bag and to the wishlist from ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.locator('app-product-card').first().waitFor();
    // Every rail or grid of the page, once each.
    const groups = page.locator('app-product-carousel, .product-grid:has(app-product-card), [class*="grid"]:has(> app-product-card)');
    const total = await groups.count();
    expect(total).toBeGreaterThan(0);

    const stored = (key: string) => page.evaluate((k) => (JSON.parse(localStorage.getItem(k) ?? '[]') as unknown[]).length, key);
    for (let i = 0; i < total; i++) {
      // From scratch every time: saving a suggested piece takes it off the suggestions.
      await page.evaluate(() => localStorage.clear());
      await page.goto(path);
      const add = page.getByRole('button', { name: /^(Agregar|Add)/ });
      const card = groups.nth(i).locator('app-product-card').filter({ has: add }).last();
      await card.getByRole('button', { name: /^(Agregar|Add)/ }).click();
      await expect.poll(() => stored('musa-online.bag.v1'), `add, group ${i + 1}`).toBe(1);
      await card.locator('app-wishlist-button button').click();
      await expect.poll(() => stored('musa-online.wishlist.v1'), `save, group ${i + 1}`).toBe(1);
    }
  });
}

test('what this browser kept is still there: bag, wishlist and theme', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('musa-online.bag.v1', JSON.stringify([{ id: 'CER-103', quantity: 2 }]));
    localStorage.setItem('musa-online.wishlist.v1', JSON.stringify(['HOG-101']));
    localStorage.setItem('musa-online.theme.v1', 'dark');
  });
  await page.goto('/bag');
  await expect(page.locator('app-bag-line')).toHaveCount(1);
  await expect(page.locator('app-bag-line select')).toHaveValue('2');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('/wishlist');
  await expect(page.locator('app-wishlist-card')).toHaveCount(1);
  await page.getByRole('button', { name: /^Agregar a la bolsa|^Add to bag/ }).first().click();
  await expect(page.locator('app-wishlist-card')).toContainText(/Agregad|Added/);
});
