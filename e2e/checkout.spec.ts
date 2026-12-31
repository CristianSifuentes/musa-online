import { Page, expect, test } from '@playwright/test';

// The corners of the buyer's form: what is said, when and where. None of these tests buys anything.
const field = (page: Page, name: string) => page.getByLabel(name, { exact: true });
const confirm = (page: Page) => page.getByRole('button', { name: 'Confirmar pedido' });
const country = (page: Page) => page.getByRole('combobox', { name: 'País' });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('musa-online.bag.v1', JSON.stringify([{ id: 'ILUS-101', quantity: 1 }])));
  await page.goto('/checkout');
});

test('nothing is said until the first try, and then it follows what is written', async ({ page }) => {
  await expect(page.locator('#country option')).toHaveCount(13);
  await field(page, 'Nombre').focus();
  await field(page, 'Apellido').focus();
  await field(page, 'Ciudad').focus();
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(0);

  await confirm(page).click();
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(6);
  await expect(field(page, 'Nombre')).toBeFocused();
  await expect(field(page, 'Nombre')).toHaveAccessibleDescription(/hace falta|necesario/i);
  await expect(country(page)).toHaveAccessibleDescription(/país/i);

  await field(page, 'Nombre').fill('Ana');
  await expect(field(page, 'Nombre')).not.toHaveAttribute('aria-invalid', 'true');
  await field(page, 'Correo electrónico').fill('ana@');
  await expect(field(page, 'Correo electrónico')).toHaveAccessibleDescription(/correo/i);
  await field(page, 'Calle y número').fill('x'.repeat(201));
  await expect(field(page, 'Calle y número')).toHaveAccessibleDescription(/200/);
  await country(page).selectOption({ label: 'Perú' });
  await expect(country(page)).not.toHaveAttribute('aria-invalid', 'true');
  await country(page).selectOption({ index: 0 });
  await expect(country(page)).toHaveAttribute('aria-invalid', 'true');
});

test('what Musa refuses is said in its field until it changes, and sending again always sends', async ({ page }) => {
  await expect(page.locator('#country option')).toHaveCount(13);
  const sent: { countryId: unknown; firstName: string }[] = [];
  const answers = [
    { status: 400, json: { errors: { Email: ['x'], City: ['No la conocemos.'] } } },
    { status: 503 },
    { status: 400, json: { errors: { City: ['No la conocemos.'] } } }
  ];
  await page.route('**/api/shop/orders', async (route) => {
    sent.push(route.request().postDataJSON() as (typeof sent)[number]);
    await route.fulfill(answers[sent.length - 1]);
  });
  await page.getByRole('button', { name: 'Poner datos de ejemplo' }).click();
  await expect(country(page).locator('option:checked')).toHaveText('México');
  await field(page, 'Nombre').fill('  Ana ');

  await confirm(page).click();
  await expect(field(page, 'Ciudad')).toHaveAccessibleDescription('No la conocemos.');
  await expect(field(page, 'Correo electrónico')).toBeFocused();
  await field(page, 'Correo electrónico').fill('otra@ejemplo.com');
  await expect(field(page, 'Correo electrónico')).not.toHaveAttribute('aria-invalid', 'true');
  await expect(field(page, 'Ciudad')).toHaveAccessibleDescription('No la conocemos.');

  await confirm(page).click(); // the city stays as it was
  await expect(page.getByRole('alert')).toContainText('no se hará dos veces');
  await confirm(page).click();
  await expect(field(page, 'Ciudad')).toHaveAccessibleDescription('No la conocemos.');
  expect(sent).toHaveLength(3);
  expect(sent[0]).toMatchObject({ firstName: 'Ana', countryId: expect.any(Number) });
});

test('if the countries fail, it says so and offers to try again, and nothing written is lost', async ({ page }) => {
  let down = true;
  await page.route('**/api/shop/countries', (route) => (down ? route.fulfill({ status: 503 }) : route.continue()));
  await page.reload();
  const notice = page.getByRole('alert').filter({ hasText: /países/i });
  await expect(notice).toBeVisible();
  await expect(confirm(page)).toBeEnabled();

  await page.getByRole('button', { name: 'Poner datos de ejemplo' }).click();
  await expect(field(page, 'Ciudad')).toHaveValue('Puebla');
  await confirm(page).click();
  await expect(country(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(notice.getByRole('button')).toBeVisible(); // still there: without it, nobody could go on

  down = false;
  await notice.getByRole('button').click();
  await expect(page.locator('#country option')).toHaveCount(13);
  await expect(notice).toHaveCount(0);
  await expect(field(page, 'Ciudad')).toHaveValue('Puebla');
  await country(page).selectOption({ label: 'México' });
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(0);
});
