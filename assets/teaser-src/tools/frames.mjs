// Renders the teaser frame by frame: node frames.mjs <url> <outdir> <fps> [t1,t2,... for previews]
import { launch } from './cdp.mjs';
import { mkdirSync } from 'node:fs';
const [, , url, out, fpsArg, list] = process.argv;
mkdirSync(out, { recursive: true });
const b = await launch(9335);
try {
  await b.size(1920, 1080, 1);
  await b.goto(url);
  await b.eval('window.ready');
  await new Promise((r) => setTimeout(r, 600));
  const dur = await b.eval('window.DURATION');
  const fps = +fpsArg;
  const F0 = +(process.env.F0 || 0), F1 = +(process.env.F1 || Math.round(dur * fps));
  const times = list ? list.split(',').map(Number) : Array.from({ length: F1 - F0 }, (_, i) => (i + F0) / fps);
  let i = 0;
  for (const t of times) {
    await b.eval(`window.seek(${t})`);
    const ext = process.env.FMT === "png" ? "png" : "jpg"; // FMT=png pour le master sans perte
    const name = list ? `t-${String(t).padStart(5, "0")}.${ext}` : `f-${String(i + F0).padStart(5, "0")}.${ext}`;
    await b.shot(`${out}/${name}`);
    if (++i % 300 === 0) console.log(i, '/', times.length);
  }
  console.log('done', times.length);
} finally { b.close(); }
