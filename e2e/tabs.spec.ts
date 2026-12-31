import { BrowserContext, Page, expect, test } from '@playwright/test';

// Comparing pieces in several tabs is normal: what one adds, the others keep.
const open = async (context: BrowserContext, path: string) => {
  const page = await context.newPage();
  await page.goto(path);
  await page.getByRole('heading', { level: 1 }).waitFor();
  return page;
};
const addToBag = (page: Page) => page.getByRole('button', { name: 'Agregar a la bolsa', exact: true }).first().click();
const count = (page: Page, name: 'Bolsa de compras' | 'Favoritos') => page.getByRole('banner').getByRole('link', { name: new RegExp(`^${name}`) });

test('two tabs share one bag', async ({ context }) => {
  const a = await open(context, '/product/ILUS-101');
  const b = await open(context, '/product/GRAB-101');
  await addToBag(a);
  await expect(count(b, 'Bolsa de compras')).toHaveAccessibleName(/1 pieza/);
  await addToBag(b);
  await expect(count(a, 'Bolsa de compras')).toHaveAccessibleName(/2 piezas/);

  // What one removes goes from the other, without a reload.
  const bag = await open(context, '/bag');
  await expect(bag.locator('app-bag-line')).toHaveCount(2);
  await a.reload(); // its button says "View bag" once the piece is in
  await addToBag(a);
  await expect(bag.locator('app-bag-line select').first()).toHaveValue('2');
  await bag.getByRole('button', { name: /^Quitar Colibrí negro/ }).click();
  await expect(count(a, 'Bolsa de compras')).toHaveAccessibleName(/2 piezas/);
  await expect(count(b, 'Bolsa de compras')).toHaveAccessibleName(/2 piezas/);
});

test('two tabs share one wishlist', async ({ context }) => {
  const a = await open(context, '/art/items');
  const b = await open(context, '/art/items');
  const heart = (page: Page, i: number) => page.locator('app-product-card app-wishlist-button button').nth(i);
  await heart(a, 0).click();
  await expect(heart(b, 0)).toHaveAttribute('aria-pressed', 'true');
  await heart(b, 1).click();
  await expect(count(a, 'Favoritos')).toHaveAccessibleName(/2 piezas/);
  await heart(b, 0).click();
  await expect(heart(a, 0)).toHaveAttribute('aria-pressed', 'false');
  await expect(count(a, 'Favoritos')).toHaveAccessibleName(/1 pieza/);
});
