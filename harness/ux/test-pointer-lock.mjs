// Run from the repository root. Only exercise the simulator. The native
// getter is read-only and lets us detect a real lock without requesting one.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { browserSession, withPage } from './browser.js';
import { verifySimulation, protectTestBrowser, protectTestTarget } from './qa-browser.cjs';

async function exercise(page) {
  await verifySimulation(page);
  const result = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    document.body.append(canvas);
    const native = Object.getOwnPropertyDescriptor(Document.prototype, 'pointerLockElement').get;
    const changes = [];
    const changed = () => changes.push(document.pointerLockElement === canvas ? 'on' : 'off');
    document.addEventListener('pointerlockchange', changed);
    const wait = () => new Promise(resolve => setTimeout(resolve, 25));
    const promise = canvas.requestPointerLock({ unadjustedMovement: true });
    const sync = changes.length;
    await promise;
    await canvas.requestPointerLock();
    await wait();
    const simulated = document.pointerLockElement === canvas;
    const real = native.call(document) !== null;
    document.exitPointerLock();
    document.exitPointerLock();
    await wait();
    document.removeEventListener('pointerlockchange', changed);
    canvas.remove();
    return { sync, simulated, real, released: document.pointerLockElement === null, changes };
  });
  assert.deepEqual(result, { sync: 0, simulated: true, real: false, released: true, changes: ['on', 'off'] });
}

async function gameTest(name, page) {
  const source = await readFile(new URL('../../scripts/qa-' + name + '.cjs', import.meta.url), 'utf8');
  const code = Buffer.from('export default ' + source).toString('base64');
  const run = (await import('data:text/javascript;base64,' + code)).default;
  return run(page);
}

export async function checkPointerSafety(browser, url) {
  const direct = await browser.newPage();
  try { await exercise(direct); } finally { await direct.close(); }
  assert.equal(protectTestBrowser(browser), browser);
  await withPage(browser, { width: 1200, height: 720 }, async page => {
    await exercise(page);
    const cdp = await page.context().newCDPSession(page);
    await protectTestTarget(cdp);
    await page.goto('data:text/html,<title>QA</title>');
    await exercise(page);
    await page.reload();
    await exercise(page);
    await page.setContent('<iframe srcdoc="<canvas></canvas>"></iframe>');
    await exercise(page.frames()[1]);
    const guest = await page.context().browser().newContext();
    try { await exercise(await guest.newPage()); } finally { await guest.close(); }
    console.log('Simulated lock, native getter, events, reload, iframe, guest and direct page passed');
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await verifySimulation(page);
    const result = await gameTest('mouse-look', page);
    assert.equal(result.cases.length, 12);
    console.log('Game camera', result.cases, result.overhead);
    await verifySimulation(page);
    const orbit = await gameTest('dialogue-orbit', page);
    console.log('Dialogue controls', orbit);
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await browserSession(checkPointerSafety);
}
