import { expect, test } from '@playwright/test';

test('l’accueil affiche le hero et la 3D', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Découvrir nos donuts' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Donut Choco Classic en rotation 3D' })).toBeVisible();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'test-results/home-desktop.png' });
  expect(errors).toEqual([]);
});

test('la boutique filtre par catégorie et recherche', async ({ page }) => {
  await page.goto('/boutique');
  await expect(page.getByText('8 créations · données fictives')).toBeVisible();
  await page.getByRole('button', { name: 'Croquants', exact: true }).click();
  await expect(page.getByText('2 créations · données fictives')).toBeVisible();
  await page.getByPlaceholder('Rechercher…').fill('caramel');
  await expect(page.getByText('1 création · données fictives')).toBeVisible();
});

test('le parcours produit, panier et checkout aboutit à une commande démo', async ({ page }) => {
  await page.goto('/produit/choco-classic');
  await page.getByRole('button', { name: 'Augmenter la quantité' }).click();
  await page.getByRole('button', { name: 'Ajouter Choco Classic au panier' }).click();
  await expect(page.getByRole('dialog', { name: 'Panier' })).toBeVisible();
  await page.getByRole('link', { name: /Passer commande/ }).click();
  await expect(page).toHaveURL(/\/checkout/);
  await page.getByRole('button', { name: /Confirmer la commande démo/ }).click();
  await expect(page.getByText('Prénom requis.')).toBeVisible();
  await page.locator('#firstName').fill('Camille');
  await page.locator('#lastName').fill('Noir');
  await page.locator('#email').fill('camille@example.com');
  await page.locator('#phone').fill('0612345678');
  await page.locator('#address').fill('12 rue du Cacao');
  await page.locator('#postalCode').fill('75011');
  await page.locator('#city').fill('Paris');
  await page.getByRole('button', { name: /Confirmer la commande démo/ }).click();
  await expect(page).toHaveURL(/\/confirmation\/RN-/);
  await expect(page.getByRole('heading', { name: /Merci, Camille/ })).toBeVisible();
  await expect(page.getByText(/Mode simulation/)).toBeVisible();
  const orders = await page.evaluate(() => JSON.parse(window.localStorage.getItem('ronde-noire-orders') ?? '[]'));
  expect(orders).toHaveLength(1);
  expect(orders[0].items[0].quantity).toBe(2);
});

test('le contact valide et enregistre un message de démonstration', async ({ page }) => {
  await page.goto('/contact');
  await page.getByRole('button', { name: 'Envoyer en démo' }).click();
  await expect(page.getByText('Nom requis.')).toBeVisible();
  await page.locator('#name').fill('Camille');
  await page.locator('input[name="email"]').fill('camille@example.com');
  await page.locator('input[name="subject"]').fill('Question démo');
  await page.locator('textarea[name="message"]').fill('Ceci est un message de démonstration.');
  await page.getByRole('button', { name: 'Envoyer en démo' }).click();
  await expect(page.getByText(/Message enregistré en mode simulation/)).toBeVisible();
  const messages = await page.evaluate(() => JSON.parse(window.localStorage.getItem('ronde-noire-messages') ?? '[]'));
  expect(messages).toHaveLength(1);
});

test('le menu mobile navigue et la 404 répond correctement', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
  await expect(page.getByRole('navigation', { name: 'Navigation mobile' })).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/home-mobile.png' });
  await page.getByRole('navigation', { name: 'Navigation mobile' }).getByRole('link', { name: 'Boutique' }).click();
  await expect(page).toHaveURL(/\/boutique/);
  await page.goto('/route-inexistante');
  await expect(page.getByRole('heading', { name: 'Ce donut a disparu.' })).toBeVisible();
});

test('l’accueil reste visible si WebGL est indisponible', async ({ page }) => {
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
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Découvrir nos donuts' })).toBeVisible();
  await expect(page.getByTestId('donut-fallback').first()).toBeVisible();
  expect(errors).toEqual([]);
});
