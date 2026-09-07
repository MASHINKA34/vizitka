import { expect, test } from '@playwright/test';

test('ползунок поворачивает чёрную дыру мышью и клавиатурой', async ({ page }) => {
  await page.goto('/');
  const slider = page.getByRole('slider', { name: 'Поворот чёрной дыры' });
  const orbit = page.locator('.accretion-system');
  await slider.focus();
  await page.keyboard.press('Home');
  await expect(slider).toHaveValue('-180');
  await expect(orbit).toHaveAttribute('transform', 'rotate(-180 250 230)');
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('-179');
  await page.keyboard.press('End');
  await expect(slider).toHaveValue('180');
  await expect(slider).toHaveAttribute('aria-valuetext', '180°');
  const bounds = await slider.boundingBox();
  if (!bounds) throw new Error('Ползунок не отображается');
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(bounds.x + bounds.width - 8, y);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * 0.3, y, { steps: 12 });
  await page.mouse.up();
  const rotation = Number(await slider.inputValue());
  expect(rotation).toBeGreaterThan(-180);
  expect(rotation).toBeLessThan(0);
  await expect(orbit).toHaveAttribute('transform', `rotate(${rotation} 250 230)`);
});

test('частицы движутся к чёрной дыре, а вне экрана анимация останавливается', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const scene = page.locator('.black-hole-scene');
  const particle = page.locator('.infall-particle').first();
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute('data-active', 'true');
  const transform = await particle.evaluate((element) => getComputedStyle(element).transform);
  await expect
    .poll(() => particle.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe(transform);
  await page
    .locator('#contact')
    .evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
  await expect(scene).toHaveAttribute('data-active', 'false');
  await expect(particle).toHaveCSS('animation-play-state', 'paused');
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute('data-active', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(particle).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.accretion-flow')).toHaveCSS('animation-name', 'none');
  const slider = page.getByRole('slider');
  await slider.focus();
  await page.keyboard.press('Home');
  await expect(page.locator('.accretion-system')).toHaveAttribute(
    'transform',
    'rotate(-180 250 230)',
  );
});

test.describe('управление касанием', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('ползунок реагирует на касание на телефоне', async ({ page }) => {
    await page.goto('/');
    const slider = page.getByRole('slider', { name: 'Поворот чёрной дыры' });
    await slider.scrollIntoViewIfNeeded();
    const bounds = await slider.boundingBox();
    if (!bounds) throw new Error('Ползунок не отображается');
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    await page.touchscreen.tap(bounds.x + bounds.width * 0.8, bounds.y + bounds.height / 2);
    const rotation = Number(await slider.inputValue());
    expect(rotation).toBeGreaterThan(0);
    await expect(page.locator('.accretion-system')).toHaveAttribute(
      'transform',
      `rotate(${rotation} 250 230)`,
    );
  });
});
