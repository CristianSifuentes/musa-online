import { expect, test } from '@playwright/test';

// Two places listen to clicks on something that isn't a button, and the
// linter was told that the keyboard doesn't need them. This is why.
test('the language selector opens, is walked and closes with the keyboard alone', async ({ page }) => {
  await page.goto('/');
  const opener = page.getByRole('banner').getByRole('button', { name: /^Idioma/ });
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Idioma' });
  await expect(dialog.getByRole('button', { name: 'Cerrar' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Español' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('the phone menu opens, takes you there and closes with the keyboard alone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'Menú' });
  const menu = page.getByRole('navigation', { name: 'Menú' });
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(menu).toBeHidden();
  await page.keyboard.press('Enter');
  await menu.getByRole('link', { name: 'Pintura' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/category=painting/);
  await expect(menu).toBeHidden();
});
