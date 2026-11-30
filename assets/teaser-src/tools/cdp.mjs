// Minimal Chrome DevTools Protocol driver (Node >= 22, no dependencies).
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch(port = 9333) {
  const profile = mkdtempSync(join(process.env.CHROME_TMP || tmpdir(), 'chrome-'));
  const proc = spawn('google-chrome', [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
    '--no-first-run', '--no-default-browser-check', '--font-render-hinting=none',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'
  ], { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 50; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; } catch { await sleep(200); }
  }
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
    } else if (msg.method) listeners.forEach((l) => l(msg));
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const i = ++id; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params }));
  });
  const waitEvent = (name) => new Promise((r) => { const l = (m) => { if (m.method === name) { listeners.splice(listeners.indexOf(l), 1); r(m.params); } }; listeners.push(l); });
  await send('Page.enable');
  await send('Runtime.enable');
  const api = {
    send,
    async size(w, h, scale = 2) { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: false }); },
    async goto(url) { const ev = waitEvent('Page.loadEventFired'); await send('Page.navigate', { url }); await ev; },
    async eval(expr) {
      const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async shot(file, clip) {
      const r = await send('Page.captureScreenshot', { format: file.endsWith('.jpg') ? 'jpeg' : 'png', quality: file.endsWith('.jpg') ? 88 : undefined, clip, captureBeyondViewport: false });
      writeFileSync(file, Buffer.from(r.data, 'base64'));
    },
    async pdf(file, opts = {}) {
      const r = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, ...opts });
      writeFileSync(file, Buffer.from(r.data, 'base64'));
    },
    close() { try { ws.close(); } catch {} proc.kill('SIGKILL'); }
  };
  return api;
}
