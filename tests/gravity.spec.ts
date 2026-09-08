import { expect, test, type Locator, type Page } from '@playwright/test';

async function moveToField(page: Page, x: number, y: number) {
  const field = page.locator('.gravity-effects');
  await field.scrollIntoViewIfNeeded();
  const point = await field.evaluate(
    (element: SVGSVGElement, position) => {
      const matrix = element.getScreenCTM();
      if (!matrix) throw new Error('Сцена не отображается');
      const screen = new DOMPoint(position.x, position.y).matrixTransform(matrix);
      return { x: screen.x, y: screen.y };
    },
    { x, y },
  );
  await page.mouse.move(point.x, point.y);
}

async function radius(element: Locator) {
  return element.evaluate((group: SVGGElement) => {
    const transform = group.transform.baseVal.consolidate()?.matrix;
    if (!transform) throw new Error('Нет положения объекта');
    return Math.hypot(transform.e - 250, transform.f - 230);
  });
}

async function waitForEvent(page: Page, maxSeconds = 10) {
  for (let second = 0; second < maxSeconds; second++) {
    if (await page.locator('.gravity-field').getAttribute('data-event')) return;
    await page.clock.runFor(1000);
  }
  throw new Error('Случайное событие не началось');
}

test('курсор притягивается к горизонту, освобождается по Escape и не мешает ползунку', async ({
  page,
}) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const field = page.locator('.gravity-field');
  const cursor = page.locator('.gravity-cursor');
  await moveToField(page, 405, 230);
  await expect(field).toHaveAttribute('data-captured', 'true');
  await expect(field).toHaveCSS('cursor', 'none');
  const firstRadius = await radius(cursor);
  await page.clock.runFor(1700);
  expect(await radius(cursor)).toBeLessThan(firstRadius - 25);
  await page.keyboard.press('Escape');
  await expect(field).not.toHaveAttribute('data-captured');
  await expect(field).not.toHaveCSS('cursor', 'none');
  await moveToField(page, 390, 225);
  await expect(field).not.toHaveAttribute('data-captured');
  await page.mouse.move(0, 0);
  await moveToField(page, 405, 230);
  await expect(field).toHaveAttribute('data-captured', 'true');
  const slider = page.getByRole('slider');
  await slider.hover();
  await expect(field).not.toHaveAttribute('data-captured');
  await slider.focus();
  await page.keyboard.press('End');
  await expect(slider).toHaveValue('180');
  await expect(page.locator('.accretion-system')).toHaveAttribute(
    'transform',
    'rotate(180 250 230)',
  );
});

test('солнце движется по орбите, вытягивается и исчезает за горизонтом', async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.locator('.gravity-field').scrollIntoViewIfNeeded();
  await waitForEvent(page);
  const field = page.locator('.gravity-field');
  const body = page.locator('.gravity-body');
  await expect(field).toHaveAttribute('data-event', 'sun');
  await page.clock.runFor(1200);
  expect(Number(await body.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.8);
  const firstRadius = await radius(body);
  await page.clock.runFor(3000);
  expect(await radius(body)).toBeLessThan(firstRadius - 30);
  const stretch = await body.evaluate((element: SVGGElement) => {
    const matrix = element.transform.baseVal.consolidate()!.matrix;
    return Math.hypot(matrix.a, matrix.b) / Math.hypot(matrix.c, matrix.d);
  });
  expect(stretch).toBeGreaterThan(2);
  await page.clock.runFor(3500);
  await expect(field).not.toHaveAttribute('data-event');
  await expect(body).toHaveCSS('opacity', '0');
  await waitForEvent(page, 26);
  await expect(field).toHaveAttribute('data-event', /planet|comet/);
});

test('эффекты выключаются при уменьшении движения и уходе со сцены', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const field = page.locator('.gravity-field');
  await moveToField(page, 405, 230);
  await page.clock.runFor(10000);
  await expect(field).not.toHaveAttribute('data-captured');
  await expect(field).not.toHaveAttribute('data-event');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await waitForEvent(page);
  await moveToField(page, 405, 230);
  await expect(field).toHaveAttribute('data-captured', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(field).not.toHaveAttribute('data-captured');
  await expect(field).not.toHaveAttribute('data-event');
  await expect(field).not.toHaveCSS('cursor', 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await moveToField(page, 405, 230);
  await expect(field).toHaveAttribute('data-captured', 'true');
  await page
    .locator('#contact')
    .evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('.black-hole-scene')).toHaveAttribute('data-active', 'false');
  await expect(field).not.toHaveAttribute('data-captured');
  await page.clock.runFor(15000);
  await expect(field).not.toHaveAttribute('data-event');
  await expect(page.locator('.gravity-body')).toHaveCSS('opacity', '0');
});

test.describe('сцена на телефоне', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('случайные события работают без подмены сенсорного указателя', async ({ page }) => {
    await page.clock.install();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const field = page.locator('.gravity-field');
    await field.scrollIntoViewIfNeeded();
    await field.tap();
    await expect(field).not.toHaveAttribute('data-captured');
    await waitForEvent(page);
    await expect(field).toHaveAttribute('data-event', 'sun');
    await expect(field).not.toHaveCSS('cursor', 'none');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });
});
