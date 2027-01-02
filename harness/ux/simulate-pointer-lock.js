// QA only. Keep Windows free to move the cursor, even in headless Chrome.
(() => {
  const marker = Symbol.for('bladefall.qa.pointer-lock');
  if (document[marker]) return;
  let target = null;
  const update = element => {
    if (target === element) return;
    target = element;
    setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0);
  };
  Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => target });
  Element.prototype.requestPointerLock = async function () { update(this); };
  document.exitPointerLock = () => update(null);
  Object.defineProperty(document, marker, { value: Element.prototype.requestPointerLock });
})();
