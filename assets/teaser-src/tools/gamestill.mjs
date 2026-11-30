// Renders one game frame to a JPEG file: node gamestill.mjs <out> <layout> <script> <t> <w> <h>
import { launch } from './cdp.mjs';
import { writeFileSync } from 'node:fs';
const [, , out, layout, script, t, w, h] = process.argv;
const b = await launch(9340);
try {
  await b.goto(new URL('../blank.html', import.meta.url).href);
  const data = await b.eval(`(async () => {
    await document.fonts.ready;
    await Promise.all(['700 12px Cinzel','900 12px Inter','500 12px "JetBrains Mono"','600 12px Inter'].map(f => document.fonts.load(f)));
    const c = document.createElement('canvas'); c.width = ${w} * 2; c.height = ${h} * 2;
    GrimoireGame.create(c, { layout: '${layout}', script: '${script}', dpr: 2 }).draw(${t});
    return c.toDataURL('image/jpeg', 0.9);
  })()`);
  writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
  console.log('ok', out);
} finally { b.close(); }
