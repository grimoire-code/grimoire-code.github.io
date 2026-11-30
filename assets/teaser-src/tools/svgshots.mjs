import { launch, sleep } from './cdp.mjs';
import { writeFileSync } from 'node:fs';
// node svgshots.mjs <html> <outdir> <prefix> : saves each <svg id="sN"> as JPEG 720x1280
const [, , file, out, prefix] = process.argv;
const b = await launch(9345); // fichier HTML en chemin absolu
try {
  await b.size(5760, 2560, 1);
  await b.goto('file://' + file);
  await sleep(600);
  const ids = await b.eval(`[...document.querySelectorAll('svg[id]')].map(s => { const r = s.getBoundingClientRect(); return [s.id, r.x, r.y, r.width, r.height]; })`);
  for (const [id, x, y, w, h] of ids) {
    const r = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip: { x, y, width: w, height: h, scale: 1 } });
    writeFileSync(`${out}/${prefix}-${id}.jpg`, Buffer.from(r.data, 'base64'));
  }
  console.log('ok', ids.length);
} finally { b.close(); }
