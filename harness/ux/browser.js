import { protectTestBrowser, protectTestContext } from './qa-browser.cjs';
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat, realpath } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.mjs': 'application/javascript',
  '.wasm': 'application/wasm',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};
export async function browserSession(run) {
  const root = await realpath(resolve(import.meta.dirname, '../../public'));
  const server = createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (path.endsWith('/')) path += 'index.html';
      const file = await realpath(resolve(root, '.' + path));
      if (!file.startsWith(root + sep)) throw Error();
      const info = await stat(file);
      if (!info.isFile()) throw Error();
      res.writeHead(200, {
        'content-type': mime[extname(file)] || 'application/octet-stream',
        'content-length': info.size,
      });
      createReadStream(file)
        .on('error', () => res.destroy())
        .pipe(res);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise((ok, fail) => server.once('error', fail).listen(0, '127.0.0.1', ok));
  let browser;
  try {
    const opts = { headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader'] };
    // Keep Playwright's existing feature settings. Scope the two Autofill
    // exclusions to this test browser, never the user's normal profile.
    if (process.argv[1]?.endsWith('benchmark.js') || process.argv[1]?.endsWith('test-pointer-lock.mjs')) {
      const defaults = chromium._connection.toImpl(chromium)._innerDefaultArgs({...opts,args:[]});
      const base = defaults.find(s => s.startsWith('--disable-features='));
      if (!base) throw Error('Check Chromium launch arguments before benchmarking');
      opts.ignoreDefaultArgs = [base];
      opts.args.push(base+',AutofillAiWalletPrivatePasses,AutofillAmbientAutofill');
    }
    browser = await chromium.launch({ ...opts, channel: 'chrome' }).catch(() => chromium.launch(opts));
    const origin = 'http://127.0.0.1:' + server.address().port;
    protectTestBrowser(browser);
    await run(browser, origin + '/3d/?mute=1');
  } finally {
    await browser?.close();
    server.close();
    server.closeAllConnections();
  }
}
export async function withPage(browser, viewport, fn) {
  const context = await browser.newContext({ viewport, acceptDownloads: true });
  await protectTestContext(context); // Also covers withPage called outside browserSession.
  // A connected physical controller can steal prompts or inject movement.
  // Only the automation context is keyboard-only. The regular game stays untouched.
  await context.addInitScript(() => Object.defineProperty(navigator, 'getGamepads', { value: () => [] }));
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  try {
    return await fn(page);
  } finally {
    await context.close();
  }
}
export async function ready(page) {
  await page.waitForFunction(() => window.__BF3 && window.HERO3D?.ready, null, { timeout: 35000 });
}
export async function waitWorld(page) {
  await page.waitForFunction(
    () =>
      !window.BF_LOADING?.active &&
      !window.BFPortalTravel?.blocking &&
      window.__BF3?.mode === 'play' &&
      !!__BF3.G?.p,
    null,
    { timeout: 25000 },
  );
}
