import { test, expect } from '@playwright/test';

test('la préférence de réduction des mouvements laisse le contenu visible et utilisable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('.hero-art')).toBeVisible();
  await expect(page.locator('.hero-art')).toHaveCSS('opacity', '1');
  await expect(page.locator('.hero-book')).toBeInViewport();
  await page.locator('.hero p').click();
  await page.screenshot({ path: 'test-results/accueil-desktop.png', animations: 'disabled', fullPage: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Moins d’achats/ })).toBeVisible();
  expect(await page.locator('.hero-copy').evaluate(el => el.getAnimations().length)).toBe(0);
  await page.getByRole('button', { name: 'Publier une annonce', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate(el => el.getAnimations().length)).toBe(0);
  await expect(dialog.getByRole('combobox', { name: 'Catégorie', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Publier une annonce', exact: true })).toBeFocused();
});

test('les écrans restent utilisables sans débordement à 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const checkWidth = async () => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  };
  await checkWidth();
  await page.getByRole('button', { name: 'Publier une annonce', exact: true }).click();
  expect(await page.getByRole('dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Voir l’annonce : Perceuse-visseuse sans fil' }).click();
  await checkWidth();
  await page.getByRole('button', { name: /Mes échanges/ }).click();
  await checkWidth();
  await page.getByRole('button', { name: 'Mon profil', exact: true }).click();
  await checkWidth();
});
