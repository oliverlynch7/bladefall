import { protectTestBrowser } from './qa-browser.cjs';
export async function focus(browser, url, capture) {
  const runs = [];
  for (const [width, height] of [
    [1366, 768],
    [1280, 720],
  ]) {
    const context = await protectTestBrowser(browser).newContext({ viewport: { width, height } });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)));
      const press = (k) => page.keyboard.press(k);
      const read = () =>
        page.evaluate(() => {
          const e = document.activeElement;
          return e === document.body
            ? 'body'
            : e.innerText?.trim().split('\n')[0] || e.getAttribute('aria-label') || e.title || e.tagName;
        });
      const tabTo = async (name) => {
        const trace = [];
        for (let i = 0; i < 52; i++) {
          await press('Tab');
          const next = await read();
          trace.push(next);
          if (next === name) return trace;
        }
        throw Error('Tab could not reach ' + name + ' after ' + trace.join(', '));
      };
      await page.goto(url);
      await page
        .getByText(/PRESS TO ENTER/i)
        .last()
        .waitFor();
      const version = await page.evaluate(() => document.body.innerText.match(/v[\d.]+-[a-z]+/)?.[0]);
      await press('Enter');
      for (const label of ['New Game', 'Mage', 'Customize appearance']) {
        await page.getByText(label, { exact: true }).first().click();
      }
      await page.getByText('Make it yours', { exact: true }).waitFor();
      const checks = [];
      const options = await page
        .locator('#ccPane button[aria-pressed]')
        .evaluateAll((list) =>
          list
            .filter((e) => e.getClientRects().length)
            .map((e) => e.innerText.trim() || e.getAttribute('aria-label')),
        );
      if (!options.length) throw Error('No appearance options found');
      for (const option of options) {
        if ((await read()) !== option) await tabTo(option);
        await press('Tab');
        const baseline = await read();
        await press('Shift+Tab');
        if ((await read()) !== option || !baseline)
          throw Error('Unexpected control order ' + option + ' / ' + baseline);
        await press('Enter');
        await page.waitForTimeout(130);
        const after = await read();
        const selected = await page
          .locator('#ccPane button[aria-pressed]')
          .evaluateAll(
            (list, name) =>
              list
                .find((e) => (e.innerText.trim() || e.getAttribute('aria-label')) === name)
                ?.getAttribute('aria-pressed'),
            option,
          );
        const path = await tabTo(baseline);
        checks.push({
          option,
          selected,
          baseline,
          after,
          nextTab: path[0],
          tabs: path.length,
          extra: path.length - 1,
        });
      }
      await capture(page, 'appearance-' + width);
      runs.push({ version, width, height, checks, errors });
    } finally {
      await context.close();
    }
  }
  const errors = runs.flatMap((r) => r.errors);
  const losses = runs.flatMap((r) =>
    r.checks.filter((c) => c.extra || c.selected !== 'true' || c.after !== c.option),
  );
  return { runs, errors, losses };
}
