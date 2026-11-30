import assert from 'node:assert/strict';
import { chromium } from 'playwright';

let browser;
try {
  browser = await chromium.launch();
} catch {
  browser = await chromium.launch({ channel: 'chrome' });
}

try {
  const context = await browser.newContext({ offline: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(new URL('../index.html', import.meta.url).href);
  assert.match(await page.title(), /Role Radar/);

  const cards = page.getByRole('article');
  await cards.first().waitFor();
  const remoteCount = await cards.count();

  const search = page.getByRole('searchbox', { name: 'Search roles' });
  await search.fill('no-such-role-in-this-snapshot');
  await cards.first().waitFor({ state: 'hidden' });
  await search.fill('');
  await cards.first().getByRole('button', { name: /^Save / }).click();

  await page.reload();
  await page.getByRole('button', { name: 'Saved roles 1' }).click();
  const shortlist = page.getByRole('region', { name: 'Saved roles' });
  await shortlist.getByRole('button', { name: /^Unsave / }).waitFor();
  assert.equal(await shortlist.getByRole('article').count(), 1);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Discover' }).click();
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await page.getByRole('checkbox', { name: /^Remote / }).uncheck();
  await page.getByRole('button', { name: /^Show \d+ roles$/ }).click();
  assert.ok(await cards.count() > remoteCount, 'Clearing the remote filter should show more roles');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  console.log('Role Radar passed offline search, shortlist persistence and mobile filter checks.');
} finally {
  await browser.close();
}
