import { expect, test } from '@playwright/test';

const flavors = ['Strawberry Dream', 'Chocolate Explosion', 'Pistachio Cream', 'Cookies & Cream', 'Salted Caramel', 'Blueberry Fantasy'];

test('l’expérience 3D charge les six saveurs et ses contrôles', async ({ page }) => {
  const errors: string[] = [];
  const failedAssets: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.url().includes('.glb') && response.status() >= 400) failedAssets.push(response.url());
  });
  await page.goto('/experience');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('canvas').first()).toBeVisible();

  await page.getByRole('button', { name: 'Mettre en pause' }).click();
  await expect(page.getByRole('button', { name: 'Reprendre les animations' })).toBeVisible();

  for (const flavor of flavors) {
    await page.getByRole('button', { name: flavor, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveAttribute('aria-label', flavor);
  }
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'Rejouer la dépose' }).click();
  await expect(page.locator('#glaze-progress')).toHaveValue('0');
  await page.getByRole('button', { name: 'Afficher le glaçage complet' }).click();
  await expect(page.locator('#glaze-progress')).toHaveValue('100');

  const glaze = page.locator('#glaze-progress');
  await glaze.focus();
  await glaze.press('Home');
  await glaze.press('ArrowRight');
  await expect(glaze).toHaveValue('1');
  await expect(page.getByText('1 %', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
  expect(failedAssets).toEqual([]);
});

test('l’expérience reste lisible si WebGL est indisponible', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const prototype = HTMLCanvasElement.prototype;
    const original = prototype.getContext;
    prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type.includes('webgl')) return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof prototype.getContext;
  });
  await page.goto('/experience');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByTestId('premium-donut-fallback').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('l’expérience reste utilisable sur mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/experience');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
  await expect(page.getByRole('navigation', { name: 'Navigation mobile' }).getByRole('link', { name: 'Expérience 3D' })).toBeVisible();
  const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(hasHorizontalOverflow).toBe(false);
});
