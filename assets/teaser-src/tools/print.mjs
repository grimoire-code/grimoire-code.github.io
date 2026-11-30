// Prints an HTML file to PDF, and optionally renders page previews.
import { launch, sleep } from './cdp.mjs';
const [, , url, out] = process.argv;
const b = await launch(9334);
try {
  await b.goto(url);
  await b.eval(`document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }))))`);
  await sleep(800);
  await b.pdf(out);
  console.log('pdf ok', out);
} finally { b.close(); }
