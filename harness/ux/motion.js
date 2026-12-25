// The runner installs this pure function in the isolated page. An ordinary pan
// moves an edge through several pixels. Follow that edge before calling a
// brightness reversal suspicious. All values use 8-bit luma.
export function compareMotion(frames, width, radius = 3) {
  const h = frames[0].length / width;
  let raw = 0,
    outside = 0,
    peak = 0,
    region = null;
  const repeats = new Uint8Array(frames[0].length);
  const pad = radius + 1;
  for (let k = 2; k < frames.length; k++) {
    const a = frames[k - 2],
      b = frames[k - 1],
      c = frames[k];
    let changed = 0;
    for (let y = pad; y < h - pad; y++)
      for (let x = pad; x < width - pad; x++) {
        const i = y * width + x;
        if (Math.abs(a[i] - c[i]) >= 12 || Math.abs(a[i] - b[i]) <= 40) continue;
        raw++;
        let moved = false,
          low = a[i],
          high = a[i];
        for (let dy = -radius; dy <= radius && !moved; dy++)
          for (let dx = -radius; dx <= radius; dx++) {
            const delta = dy * width + dx;
            const from = a[i - delta],
              to = c[i + delta];
            low = Math.min(low, from, to);
            high = Math.max(high, from, to);
            if (Math.abs(from - b[i]) < 24 && Math.abs(to - b[i]) < 24) {
              moved = true;
              break;
            }
          }
        if (moved) continue;
        // Reject subpixel blends on disoccluded edges. Both adjacent frames
        // have to lack the new colour before a pixel counts as a candidate.
        if (b[i] >= low - 16 && b[i] <= high + 16) continue;
        if (!region) region = [x, y, x, y];
        region[0] = Math.min(region[0], x);
        region[1] = Math.min(region[1], y);
        region[2] = Math.max(region[2], x);
        region[3] = Math.max(region[3], y);
        repeats[i]++;
        outside++;
        changed++;
      }
    peak = Math.max(peak, changed);
  }
  const count = (width - pad * 2) * (h - pad * 2);
  return {
    raw,
    outside,
    peak,
    pct: +((100 * peak) / count).toFixed(3),
    repeated: repeats.reduce((n, k) => n + (k >= 2), 0),
    region,
  };
}
export async function installMotion(page) {
  await page.addInitScript({ content: 'window.__bfMeasureMotion = ' + compareMotion.toString() });
}
