import { AxeBuilder } from '@axe-core/playwright';
import { APIRequestContext, Page, expect, test } from '@playwright/test';
import { json } from './support';

// Real purchases. The operator's API, open from this machine, checks them on
// the other side and cancels them at the end: the units come back.
const PIECE = 'ILUS-101';
const orders: number[] = [];

test.afterAll(async ({ request }) => {
  for (const id of orders) {
    const { customerId } = await json<{ customerId: number }>(request.get(`/api/sales/orders/${id}`));
    await request.post(`/api/sales/orders/${id}/cancel`, { data: { reason: 'Prueba E2E' } });
    if (customerId > 100) {
      // Not one of SQLDeep's: made by these tests. Musa doesn't delete.
      const customer = await json<object>(request.get(`/api/customers/customers/${customerId}`));
      await request.put(`/api/customers/customers/${customerId}`, { data: { ...customer, isActive: false } });
    }
  }
});

const stock = async (request: APIRequestContext, code = PIECE): Promise<number> => (await json<{ stock: number }>(request.get(`/api/shop/products/${code}`))).stock;

// A piece as the operator's API has it.
const product = async (request: APIRequestContext, code: string) =>
  (await json<{ productId: number; productCode: string; price: number }[]>(request.get('/api/catalog/products'))).find((p) => p.productCode === code)!;

async function toCheckout(page: Page, code = PIECE) {
  await page.goto(`/product/${code}`);
  await page.getByRole('button', { name: 'Agregar a la bolsa', exact: true }).first().click();
  await page.getByRole('link', { name: /Ver bolsa/ }).click();
  await page.getByRole('link', { name: 'Continuar' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tus datos');
}

async function fill(page: Page) {
  await expect(page.locator('#country option')).toHaveCount(13); // the 12 countries, and "choose"
  await page.getByRole('button', { name: 'Poner datos de ejemplo' }).click();
  await expect(page.getByLabel('Correo electrónico')).toHaveValue(/@ejemplo\.com$/);
}

const confirm = (page: Page) => page.getByRole('button', { name: 'Confirmar pedido' });

async function placed(page: Page): Promise<number> {
  await expect(page).toHaveURL(/\/orders\/\d+\/[0-9a-f]{32}$/, { timeout: 20_000 });
  const id = Number(page.url().split('/').at(-2));
  if (!orders.includes(id)) orders.push(id);
  return id;
}

test('buying as a guest, from the piece to the order, and following it', async ({ page, request }) => {
  const before = await stock(request);
  await toCheckout(page);
  await page.getByLabel('Nombre').fill('Lucía');
  await page.getByLabel('Apellido').fill('Prueba');
  await page.getByLabel('Correo electrónico').fill(`e2e-tienda-${Date.now()}@ejemplo.com`);
  await page.getByLabel('Calle y número').fill('Calle Inventada 9');
  await page.getByLabel('Ciudad').fill('Lima');
  await page.getByRole('combobox', { name: 'País' }).selectOption({ label: 'Perú' });
  await confirm(page).click();
  const id = await placed(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gracias, tu pedido está hecho');
  await expect(page.locator('app-order-page')).toContainText('A Lima, Perú');
  await expect(page.locator('app-order-page')).not.toContainText(/@|Calle Inventada/);
  expect(await stock(request)).toBe(before - 1);

  // The operator moves it, and the open page finds out by itself.
  await request.post(`/api/sales/orders/${id}/pay`);
  await expect(page.locator('[aria-current=step]')).toContainText('Pagado', { timeout: 15_000 });
  await page.goto('/bag');
  await expect(page.getByRole('heading', { name: 'está vacía' })).toBeVisible();
});

test('two clicks make one order', async ({ page, request }) => {
  const before = await stock(request);
  const sent: string[] = [];
  page.on('request', (r) => r.method() === 'POST' && r.url().endsWith('/api/shop/orders') && sent.push(r.headers()['idempotency-key']));
  await toCheckout(page);
  await fill(page);
  await confirm(page).dblclick();
  await placed(page);
  expect(sent).toHaveLength(1);
  expect(await stock(request)).toBe(before - 1);
});

test('if the connection drops after buying, trying again finds the same order, even after a reload', async ({ page, request }) => {
  const before = await stock(request);
  let first = 0;
  await page.route('**/api/shop/orders', async (route) => {
    first = (await json<{ orderId: number }>(route.fetch())).orderId; // Musa made the order…
    await route.abort(); // …and its answer never arrived
  });
  await toCheckout(page);
  await fill(page);
  const email = await page.getByLabel('Correo electrónico').inputValue();
  await confirm(page).click();
  await expect(page.getByRole('alert')).toContainText('no se hará dos veces');
  orders.push(first);
  await page.unroute('**/api/shop/orders');
  await page.reload();
  await fill(page);
  await page.getByLabel('Correo electrónico').fill(email);
  await confirm(page).click();
  expect(await placed(page)).toBe(first);
  expect(await stock(request)).toBe(before - 1);
});

test('what is missing is said in its field, and nothing is sent', async ({ page }) => {
  let sent = 0;
  await page.route('**/api/shop/orders', (route) => (sent++, route.abort()));
  await toCheckout(page);
  await confirm(page).click();
  await expect(page.getByLabel('Nombre')).toBeFocused();
  await expect(page.getByLabel('Nombre')).toHaveAccessibleDescription('Hace falta para hacer el pedido.');
  await page.getByLabel('Correo electrónico').fill('ana@ejemplo');
  await expect(page.getByLabel('Correo electrónico')).toHaveAccessibleDescription('No parece un correo electrónico.');
  // The button is still fading back from the click: axe would read a color halfway.
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(violations.map((violation) => `${violation.id}: ${violation.nodes[0].html.slice(0, 140)} ${violation.nodes[0].any[0]?.message ?? ''}`)).toEqual([]);
  expect(sent).toBe(0);
});

test('if someone else takes the only one, it says which, and the bag shows it', async ({ page, request }) => {
  await toCheckout(page, 'PINT-104');
  await fill(page);
  const { productId } = await product(request, 'PINT-104');
  const other = request.post('/api/sales/orders', {
    headers: { 'Idempotency-Key': crypto.randomUUID() },
    data: { customerId: 1, delivery: { street: 'a', city: 'b', country: 'Perú' }, lines: [{ productId, quantity: 1 }] }
  });
  orders.push((await json<{ orderId: number }>(other)).orderId);
  await confirm(page).click();
  await expect(page.getByRole('alert')).toContainText('Jacarandas');
  await page.getByRole('link', { name: 'Volver a la bolsa' }).click();
  await expect(page.getByText('se agotó después')).toBeVisible();
});

test('if the price changes, nothing is ordered and the new total is shown', async ({ page, request }) => {
  const { productId, price } = await product(request, 'ILUS-102');
  await toCheckout(page, 'ILUS-102');
  await fill(page);
  try {
    await request.put(`/api/catalog/products/${productId}/price`, { data: { price: price + 5 } });
    await confirm(page).click();
    await expect(page.getByRole('alert')).toContainText('El precio cambió');
    await expect(page.locator('app-checkout-page form')).toContainText(`USD ${price + 5}`);
    await expect(page).toHaveURL(/checkout$/);
  } finally {
    await request.put(`/api/catalog/products/${productId}/price`, { data: { price } });
  }
});

test('someone else’s order can’t be seen', async ({ page }) => {
  const id = orders[0];
  await page.goto(`/orders/${id}/${'0'.repeat(32)}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No encontramos ese pedido');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the order page: accessible in ${colorScheme}, and fits a phone`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 360, height: 740 });
    await toCheckout(page);
    await fill(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await confirm(page).click();
    await placed(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((violation) => `${violation.id}: ${violation.nodes[0].html.slice(0, 140)}`)).toEqual([]);
  });
}
