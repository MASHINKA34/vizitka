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

async function proportions(element: Locator) {
  return element.evaluate((group: SVGGElement) => {
    const matrix = group.transform.baseVal.consolidate()?.matrix;
    if (!matrix) throw new Error('Нет преобразования объекта');
    return Math.hypot(matrix.a, matrix.b) / Math.hypot(matrix.c, matrix.d);
  });
}

async function waitForEvent(page: Page, maxSeconds = 10) {
  for (let second = 0; second < maxSeconds; second++) {
    if (await page.locator('.gravity-field').getAttribute('data-event')) return;
    // В паузе между событиями интересует только время появления следующего тела.
    await page.clock.fastForward(1000);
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
  expect(await proportions(cursor)).toBeCloseTo(1, 5);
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

test('солнце сохраняет пропорции на орбите и исчезает за горизонтом', async ({ page }) => {
  const start = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 2000));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.locator('.gravity-field').scrollIntoViewIfNeeded();
  await page.locator('.black-hole-scene[data-active="true"]').waitFor();
  await waitForEvent(page);
  const field = page.locator('.gravity-field');
  const body = page.locator('.gravity-body');
  await expect(field).toHaveAttribute('data-event', 'sun');
  await page.clock.runFor(1200);
  expect(Number(await body.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.8);
  const firstRadius = await radius(body);
  expect(await proportions(body)).toBeCloseTo(1, 5);
  await page.clock.runFor(3000);
  expect(await radius(body)).toBeLessThan(firstRadius - 30);
  expect(await proportions(body)).toBeCloseTo(1, 5);
  const trail = page.locator('.gravity-body-trail');
  await expect(trail).toHaveAttribute('d', /^M.+L.+L/);
  await page.clock.runFor(1100);
  expect(await proportions(body)).toBeCloseTo(1, 5);
  await page.clock.runFor(2400);
  await expect(field).not.toHaveAttribute('data-event');
  await expect(body).toHaveCSS('opacity', '0');
  await expect(trail).toHaveCSS('opacity', '0');
  await expect(page.locator('.gravity-flare')).toHaveCSS('opacity', '0');
  await waitForEvent(page, 26);
  await expect(field).toHaveAttribute('data-event', /planet|comet/);
  await page.clock.runFor(4200);
  expect(await proportions(body)).toBeCloseTo(1, 5);
});

test('солнце, планета и комета распадаются на частицы до вспышки на горизонте', async ({
  page,
}) => {
  const start = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 2000));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const field = page.locator('.gravity-field');
  const body = field.locator('.gravity-body');
  const particles = field.locator('.gravity-dust use[transform]');
  const flare = field.locator('.gravity-flare');
  await field.scrollIntoViewIfNeeded();
  await expect(page.locator('.black-hole-scene')).toHaveAttribute('data-active', 'true');
  // Задаём порядок событий, оставляя траектории частиц случайными.
  await field.evaluate((element) => {
    const random = Math.random;
    Math.random = () => (element.hasAttribute('data-event') ? random() : 0.3);
  });
  await page.clock.runFor(64);
  for (const kind of ['sun', 'planet', 'comet']) {
    await waitForEvent(page, 26);
    await expect(field).toHaveAttribute('data-event', kind);
    await page.clock.fastForward(1200);
    expect(await proportions(body)).toBeCloseTo(1, 5);
    await expect(particles).toHaveCount(0);
    await expect(flare).toHaveCSS('opacity', '0');
    await page.clock.fastForward(3650);
    expect(await proportions(body)).toBeCloseTo(1, 5);
    expect(await particles.count()).toBeGreaterThan(30);
    const paths = await particles.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('transform')),
    );
    expect(new Set(paths).size).toBe(paths.length);
    await page.clock.fastForward(1050);
    await expect(body).toHaveCSS('opacity', '0');
    await expect(flare).toHaveCSS('opacity', '1');
    expect(await particles.count()).toBeGreaterThan(0);
    await page.clock.fastForward(1150);
    await expect(field).not.toHaveAttribute('data-event');
    await expect(particles).toHaveCount(0);
    await expect(flare).toHaveCSS('opacity', '0');
  }
});

test('на сайте у четырёх курсоров сохранены точки нажатия и системные замены', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('cursor', /^url\(.+\) 4 3, default$/);
  await expect(page.locator('h1')).toHaveCSS('cursor', /^url\(.+\) 16 16, text$/);
  await expect(page.locator('.button-primary')).toHaveCSS('cursor', /^url\(.+\) 12 4, pointer$/);
  await expect(page.getByRole('slider')).toHaveCSS('cursor', /^url\(.+\) 16 16, ew-resize$/);
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'no-preference' });
  await moveToField(page, 405, 230);
  await expect(page.locator('.gravity-field')).not.toHaveAttribute('data-captured');
  await expect(page.locator('html')).not.toHaveCSS('cursor', /url\(/);
  await expect(page.locator('.horizon-current').first()).toHaveCSS('animation-name', 'none');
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
  await page.clock.fastForward(4200);
  const particles = field.locator('.gravity-dust use[transform]');
  expect(await particles.count()).toBeGreaterThan(0);
  await moveToField(page, 405, 230);
  await expect(field).toHaveAttribute('data-captured', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(field).not.toHaveAttribute('data-captured');
  await expect(field).not.toHaveAttribute('data-event');
  await expect(particles).toHaveCount(0);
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
