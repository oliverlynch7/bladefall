// Only for disposable Bladefall Playwright contexts. Never ship this in public/.
'use strict';
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const source = readFileSync(join(__dirname, 'simulate-pointer-lock.js'), 'utf8');
const installed = new WeakMap();
const browsers = new WeakSet();

function protectTestContext(context) {
  if (!installed.has(context)) {
    installed.set(context, context.addInitScript({ content: source }));
    const create = context.newPage.bind(context);
    context.newPage = async (...args) => {
      await installed.get(context);
      const page = await create(...args);
      try {
        await verifySimulation(page);
        return page;
      } catch (error) {
        await page.close().catch(() => {});
        throw error;
      }
    };
  }
  return installed.get(context);
}

// Tests also call browser.newPage() (which creates a context), and create
// separate host/guest contexts via page.context().browser(). Guard the
// disposable instance only. Install before exposing any newly created context.
function protectTestBrowser(browser) {
  if (browsers.has(browser)) return browser;
  const create = browser.newContext.bind(browser);
  browser.newContext = async (...args) => {
    const context = await create(...args);
    try {
      await protectTestContext(context);
      return context;
    } catch (error) {
      await context.close().catch(() => {});
      throw error;
    }
  };
  browsers.add(browser);
  return browser;
}

async function verifySimulation(page) {
  const ok = await page.evaluate(() =>
    document[Symbol.for('bladefall.qa.pointer-lock')] === Element.prototype.requestPointerLock &&
    typeof Element.prototype.requestPointerLock === 'function' &&
    Object.hasOwn(document, 'pointerLockElement') && Object.hasOwn(document, 'exitPointerLock'));
  if (!ok) throw Error('Missing Bladefall simulated pointer lock. Stop before game input.');
}

// Playwright CLI also hands standalone callbacks an existing page.
async function initPage({ page }) {
  const context = page.context();
  const browser = context.browser();
  if (browser) protectTestBrowser(browser);
  await protectTestContext(context);
  await page.evaluate(source);
  await verifySimulation(page);
}

// The screenshot and two-client probes use CDP without Playwright. Bind
// each target separately, while still on about:blank and before navigation.
async function protectTestTarget(cdp, sessionId) {
  const { identifier } = await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source }, sessionId);
  if (!identifier) throw Error('Unable to install simulated pointer lock on test target');
  const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', {
    expression: source + "\n!!document[Symbol.for('bladefall.qa.pointer-lock')] && document[Symbol.for('bladefall.qa.pointer-lock')] === Element.prototype.requestPointerLock",
    returnByValue: true,
  }, sessionId);
  if (exceptionDetails || result?.value !== true) throw Error('Missing simulated pointer lock on test target');
}

module.exports = { protectTestTarget, protectTestBrowser, protectTestContext, verifySimulation, default: initPage };
