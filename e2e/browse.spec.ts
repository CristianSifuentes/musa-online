import { AxeBuilder } from '@axe-core/playwright';
import { Page, expect, test } from '@playwright/test';
import { json } from './support';

// What Musa's shop API answers for one piece.
interface ShopProduct {
  code: string;
  name: string;
  price: number;
  stock: number;
}

const cards = (page: Page) => page.locator('app-product-listing-page app-product-card');
const problems: string[] = [];

test.beforeEach(({ page }) => {
  problems.length = 0;
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
});

async function pieces(page: Page): Promise<ShopProduct[]> {
  return json<ShopProduct[]>(page.request.get('/api/shop/products'));
}

test('the 24 pieces are Musa’s, with its price and in its order', async ({ page }) => {
  const products = await pieces(page);
  expect(products).toHaveLength(24);
  await page.goto('/search?show=24');
  await expect(cards(page)).toHaveCount(24);
  await expect(cards(page).locator('h3')).toHaveText(products.map((product) => product.name));
  await expect(cards(page).first()).toContainText(`USD ${products[0].price.toLocaleString('en-US')}`);
  expect(problems).toEqual([]);
});

test('each department shows its own, and together they are all', async ({ page }) => {
  let total = 0;
  for (const [path, count] of [['art', 11], ['editions', 6], ['home-design', 7]] as const) {
    await page.goto(`/${path}/items?show=24`);
    await expect(cards(page)).toHaveCount(count);
    total += count;
  }
  expect(total).toBe(24);
});

test('filters, search and order live in the address', async ({ page }) => {
  await page.goto('/art/items');
  await page.getByRole('combobox', { name: 'Categoría' }).selectOption({ label: 'Escultura' });
  await expect(page).toHaveURL(/category=sculpture/);
  await expect(cards(page)).toHaveCount(3);
  await page.getByRole('combobox', { name: 'Ordenar por' }).selectOption({ label: 'Precio: de menor a mayor' });
  await expect(cards(page).first()).toContainText('Luna partida');
  await page.reload();
  await expect(cards(page).first()).toContainText('Luna partida');
  await page.getByRole('searchbox').fill('coyoacan');
  await page.keyboard.press('Enter');
  await expect(cards(page)).toHaveCount(1);
  await page.getByRole('searchbox').fill('reloj');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Ninguna pieza coincide')).toBeVisible();
});

test('coming back from a piece finds the list as it was', async ({ page }) => {
  await page.goto('/search');
  await page.getByRole('button', { name: 'Cargar más' }).click();
  await page.getByRole('button', { name: 'Cargar más' }).click();
  await expect(cards(page)).toHaveCount(24);
  await cards(page).last().getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cobre');
  await page.goBack();
  await expect(cards(page)).toHaveCount(24);
});

test('a piece says who made it, how, what it is and how many there are', async ({ page }) => {
  await page.goto('/product/ESC-101');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ave en reposo');
  await expect(page).toHaveTitle('Ave en reposo, Bruno Salcedo | Musa');
  for (const text of ['Edición de 5', 'Bruno Salcedo', 'Bronce', '32 × 18 × 14 cm', 'USD 890', 'inteligencia artificial'])
    await expect(page.locator('app-product-page').getByText(text).first()).toBeAttached();
});

test('the bag never asks for more than there are, and Undo puts it back', async ({ page }) => {
  await page.goto('/product/PINT-101');
  const add = page.getByRole('button', { name: /Agregar a la bolsa|Agregado/ }).first();
  await add.click();
  await add.click();
  await page.goto('/bag');
  await expect(page.getByLabel('Cantidad').locator('option')).toHaveCount(1); // one of a kind
  await expect(page.locator('app-bag-summary')).toContainText('USD 1,450');
  await page.getByRole('button', { name: 'Quitar Lluvia sobre Coyoacán de la bolsa' }).click();
  await expect(page.getByRole('heading', { name: 'está vacía' })).toBeVisible();
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(page.locator('app-bag-line')).toHaveCount(1);
});

test('a sold out piece is shown, and can’t be bought', async ({ page }) => {
  await page.route('**/api/shop/products', async (route) => {
    const products = await json<ShopProduct[]>(route.fetch());
    await route.fulfill({ json: products.map((product) => (product.code === 'PINT-101' ? { ...product, stock: 0 } : product)) });
  });
  await page.goto('/product/PINT-101');
  await expect(page.getByRole('button', { name: 'Agotado' })).toBeDisabled();
});

test('if Musa doesn’t answer it says so, and can be tried again', async ({ page }) => {
  await page.route('**/api/shop/products', (route) => route.fulfill({ status: 503, json: {} }));
  await page.goto('/art');
  await expect(page.getByRole('alert')).toContainText('Ahora no podemos mostrar las piezas');
  await page.unroute('**/api/shop/products');
  await page.getByRole('button', { name: 'Intentar de nuevo' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Solo hay una');
});

const PAGES = ['/', '/art', '/editions', '/home-design', '/art/items', '/home-design/artists', '/product/CER-101', '/bag', '/wishlist', '/no-existe'];

test('no page has a dead link, a broken photo or an error', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    await expect(page.locator('main .animate-pulse')).toHaveCount(0);
    expect(await page.locator('a[href="#"], a:not([href])').count(), path).toBe(0);
    expect(await page.evaluate(() => [...document.images].filter((image) => image.complete && !image.naturalWidth).length), path).toBe(0);
  }
  expect(problems).toEqual([]);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`accessible, ${colorScheme} theme (axe, WCAG 2.2 A and AA)`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.locator('main .animate-pulse')).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((violation) => `${violation.id}: ${violation.nodes[0].html.slice(0, 160)}`), path).toEqual([]);
    }
  });
}

test('on a phone nothing overflows', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(360);
  }
});
