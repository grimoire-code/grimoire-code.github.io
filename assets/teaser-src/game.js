// Grimoire — "Les Archives" : deterministic isometric dungeon-crawler scene for the teaser.
// GrimoireGame.create(canvas, { layout: 'full' | 'panel' | 'cine', script: 'lose' | 'win' | 'cine' | 'live', dpr })
// .draw(t) renders the frame at time t (seconds). Everything derives from t: no hidden state.
(function () {
  const TW = 64, TH = 32;
  const Y = '#F2E35B';
  const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (k) => (k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k));
  const easeOut = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const noise1 = (x, s = 0) => { const i = Math.floor(x), f = x - i; return lerp(hash(i, s), hash(i + 1, s), f * f * (3 - 2 * f)); };

  // ---------- scripts ----------
  const P0 = { x: 5.6, y: 6.2 };
  function makeScript(name) {
    if (name === 'live') {
      // endless loop for the prototype: one room per cycle, the caller owns the clock (pause = stop advancing t)
      return Object.assign({}, makeScript('win'), { gameTime: (t) => t, paused: () => false, pauseRange: null, cycle: 8.4 });
    }
    if (name === 'lose') {
      return {
        gameTime: (t) => t, paused: () => false,
        enemies: [
          { type: 'wraith', x: 8.8, y: 8.4, hp: 300, start: 0, speed: 0.55, stop: 1.15 },
          { type: 'wraith', x: 8.6, y: 3.4, hp: 300, start: 0, speed: 0.5, stop: 1.2 },
          { type: 'wraith', x: 2.6, y: 9.4, hp: 300, start: 0.6, speed: 0.75, stop: 1.1 },
          { type: 'elite', x: 4.0, y: 2.2, hp: 1800, start: 0.4, speed: 0.55, stop: 1.45 }
        ],
        casts: [
          { t: 0.25, target: 0, dmg: 142 }, { t: 0.85, target: 0, dmg: 188, crit: true },
          { t: 1.45, target: 1, dmg: 131 }, { t: 2.05, target: 1, dmg: 126 }
        ],
        hits: [
          { t: 3.35, e: 3, dmg: 92 }, { t: 3.7, e: 1, dmg: 64 }, { t: 4.0, e: 2, dmg: 71 },
          { t: 4.3, e: 3, dmg: 98 }, { t: 4.55, e: 1, dmg: 58 }, { t: 4.85, e: 3, dmg: 104 }
        ],
        stopCasting: 2.6, gameOver: 5.05, maxHp: 520, hp0: 487
      };
    }
    if (name === 'win') {
      // local time L: fight until 1.2, auto-pause while the player answers, resume at 5.4
      const PA = 1.2, PB = 5.4;
      return {
        gameTime: (t) => (t < PA ? t : t < PB ? PA : t - (PB - PA)),
        paused: (t) => t >= PA && t < PB,
        pauseRange: [PA, PB],
        enemies: [
          { type: 'wraith', x: 8.4, y: 4.0, hp: 260, start: -2, speed: 0.4, stop: 1.3 },
          { type: 'wraith', x: 3.0, y: 9.0, hp: 260, start: -2, speed: 0.4, stop: 1.3 },
          { type: 'elite', x: 5.3, y: 2.5, hp: 2200, start: -2, speed: 0.35, stop: 1.6 }
        ],
        casts: [
          { t: 0.15, target: 0, dmg: 151 }, { t: 0.7, target: 0, dmg: 214, crit: true },
          { t: 1.25, target: 2, dmg: 168 },
          { t: 2.05, target: 1, dmg: 162 }, { t: 2.45, target: 1, dmg: 176 },
          { t: 2.9, target: 2, dmg: 1240, crit: true, nova: true },
          { t: 3.6, target: 2, dmg: 412, crit: true }, { t: 4.05, target: 2, dmg: 486, crit: true }
        ],
        hits: [], stopCasting: 99, gameOver: 99, maxHp: 520, hp0: 446,
        lootAt: 4.7, floorAt: 5.6
      };
    }
    return { // cine: exploration, no fight
      gameTime: (t) => t, paused: () => false,
      enemies: [{ type: 'wraith', x: 7.4, y: 3.9, hp: 300, start: 0, speed: 0, stop: 0 }, { type: 'wraith', x: 3.2, y: 8.9, hp: 300, start: 0, speed: 0, stop: 0 }],
      casts: [], hits: [], stopCasting: 0, gameOver: 99, maxHp: 520, hp0: 520
    };
  }

  // ---------- simulation (pure function of game time) ----------
  function simulate(S, g) {
    const BOLT = 0.32;
    const enemies = S.enemies.map((e, i) => ({ ...e, i, taken: 0, death: null, lastHit: -9, kb: 0 }));
    const impacts = [];
    for (const c of S.casts) {
      const ti = c.t + (c.nova ? 0.25 : BOLT);
      const en = enemies[c.target];
      if (en.death !== null && en.death <= c.t) continue;
      impacts.push({ ...c, ti });
      en.taken += c.dmg;
      if (en.taken >= en.hp && en.death === null) en.death = ti;
    }
    // recompute per-time hp
    for (const en of enemies) {
      let taken = 0;
      for (const im of impacts) if (im.target === en.i && im.ti <= g) { taken += im.dmg; en.lastHit = Math.max(en.lastHit, im.ti); }
      en.hpNow = Math.max(0, en.hp - taken);
      en.dead = en.death !== null && g >= en.death;
    }
    // positions
    for (const en of enemies) {
      const dx = P0.x - en.x, dy = P0.y - en.y, d0 = Math.hypot(dx, dy) || 1;
      const tt = Math.max(0, Math.min(g, en.death ?? 1e9) - en.start);
      const trav = Math.min(en.speed * tt, Math.max(0, d0 - en.stop));
      const kb = Math.max(0, 1 - (g - en.lastHit) / 0.25) * 0.18;
      en.px = en.x + (dx / d0) * (trav - kb);
      en.py = en.y + (dy / d0) * (trav - kb);
      en.visible = g >= en.start - 0.01;
      en.flash = Math.max(0, 1 - (g - en.lastHit) / 0.16);
      // attacks
      en.lunge = 0;
      for (const h of S.hits) if (h.e === en.i) { const k = (g - h.t + 0.18) / 0.36; if (k > 0 && k < 1) en.lunge = Math.sin(k * Math.PI); }
    }
    // player
    let hp = S.hp0, lastHurt = -9;
    for (const h of S.hits) if (h.t <= g) { hp -= h.dmg; lastHurt = h.t; }
    hp = Math.max(0, hp);
    let castK = 0, facing = 1, target = null;
    for (const c of S.casts) { const k = (g - c.t + 0.12) / 0.4; if (k > 0 && k < 1) { castK = Math.sin(k * Math.PI); target = enemies[c.target]; } }
    if (!target) { const alive = enemies.filter((e) => !e.dead && e.visible); target = alive.sort((a, b) => Math.hypot(a.px - P0.x, a.py - P0.y) - Math.hypot(b.px - P0.x, b.py - P0.y))[0]; }
    if (target) facing = (target.px - target.py) >= (P0.x - P0.y) ? 1 : -1;
    const mana = clamp(0.92 - S.casts.filter((c) => c.t <= g).length * 0.07 + g * 0.012, 0.15, 1);
    return { g, enemies, impacts, hp, lastHurt, castK, facing, mana, target };
  }

  // ---------- pre-rendered textures ----------
  function makeTiles(dpr) {
    const tiles = [];
    for (let v = 0; v < 6; v++) {
      const c = document.createElement('canvas'); c.width = TW * dpr * 2; c.height = TH * dpr * 2;
      const x = c.getContext('2d'); x.scale(dpr * 2, dpr * 2);
      x.beginPath(); x.moveTo(TW / 2, 0); x.lineTo(TW, TH / 2); x.lineTo(TW / 2, TH); x.lineTo(0, TH / 2); x.closePath(); x.clip();
      const base = 34 + v * 3;
      const gr = x.createLinearGradient(0, 0, TW, TH);
      gr.addColorStop(0, `rgb(${base + 10},${base + 5},${base})`); gr.addColorStop(1, `rgb(${base - 6},${base - 8},${base - 10})`);
      x.fillStyle = gr; x.fillRect(0, 0, TW, TH);
      for (let i = 0; i < 260; i++) { const a = hash(i, v * 7 + 1), b = hash(i, v * 7 + 2), s = hash(i, v * 7 + 3); x.fillStyle = s > 0.5 ? 'rgba(255,240,220,0.05)' : 'rgba(0,0,0,0.12)'; x.fillRect(a * TW, b * TH, 1 + s * 1.5, 1 + s); }
      if (v % 2 === 0) { x.strokeStyle = 'rgba(0,0,0,0.45)'; x.lineWidth = 0.7; x.beginPath(); let px = TW * (0.3 + hash(v, 9) * 0.3), py = TH * 0.3; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += 6 + hash(k, v) * 6; py += (hash(k, v + 3) - 0.3) * 6; x.lineTo(px, py); } x.stroke(); }
      x.strokeStyle = 'rgba(0,0,0,0.55)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(TW / 2, 0); x.lineTo(TW, TH / 2); x.lineTo(TW / 2, TH); x.lineTo(0, TH / 2); x.closePath(); x.stroke();
      x.strokeStyle = 'rgba(255,235,210,0.06)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, TH / 2); x.lineTo(TW / 2, 1); x.lineTo(TW, TH / 2); x.stroke();
      tiles.push(c);
    }
    return tiles;
  }
  function makeGrain() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'); const im = x.createImageData(256, 256);
    for (let i = 0; i < im.data.length; i += 4) { const v = hash(i, 4.2) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0); return c;
  }

  function create(canvas, opts) {
    const layout = opts.layout || 'full';
    const script = makeScript(opts.script || 'cine');
    const dpr = opts.dpr || 2;
    const W = canvas.width / dpr, H = canvas.height / dpr;
    const ctx = canvas.getContext('2d');
    const tiles = makeTiles(dpr);
    const grain = makeGrain();
    const dark = document.createElement('canvas'); dark.width = canvas.width; dark.height = canvas.height;
    const dctx = dark.getContext('2d');
    const tmp = document.createElement('canvas'); tmp.width = canvas.width; tmp.height = canvas.height;
    const zoom = opts.zoom || (layout === 'panel' ? 1.0 : layout === 'cine' ? 1.55 : 1.3);
    const hs = W / 390; // hud scale

    const LOOT = [['Grimoire des Échos', 'LÉGENDAIRE · Mage'], ['Cape de l’Archiviste', 'ÉPIQUE · Cosmétique'], ['Plume runique', 'RARE · Mage'], ['Sceau du Gardien', 'ÉPIQUE · Relique']];
    let room = 0; // live script: index of the current cycle
    let cam = { x: 0, y: 0, z: zoom, ox: W / 2, oy: H * (layout === 'panel' ? 0.56 : 0.54) };
    const S = (wx, wy, h = 0) => [cam.ox + cam.z * ((wx - wy) * TW / 2 - cam.x), cam.oy + cam.z * ((wx + wy) * TH / 2 - h - cam.y)];

    // ---------- world drawing ----------
    function drawFloor() {
      for (let gx = 0; gx < 11; gx++) for (let gy = 0; gy < 11; gy++) {
        const [x, y] = S(gx, gy);
        const v = Math.floor(hash(gx * 13 + gy, 2) * 6);
        ctx.drawImage(tiles[v], x - (TW / 2) * cam.z, y, TW * cam.z, TH * cam.z);
      }
    }
    function wallTransform(axis) { // axis 'ne' (gy=0) or 'nw' (gx=0); local x: 32 units per tile, y: px up
      const [ox, oy] = S(0, 0);
      const k = cam.z;
      if (axis === 'ne') ctx.setTransform(dpr * (TW / 2) / 32 * k, dpr * (TH / 2) / 32 * k, 0, -dpr * k, dpr * ox, dpr * oy);
      else ctx.setTransform(dpr * -(TW / 2) / 32 * k, dpr * (TH / 2) / 32 * k, 0, -dpr * k, dpr * ox, dpr * oy);
    }
    function drawWalls(t) {
      const WH = 150, L = 11 * 32;
      for (const axis of ['nw', 'ne']) {
        ctx.save(); wallTransform(axis);
        const gr = ctx.createLinearGradient(0, 0, 0, WH);
        gr.addColorStop(0, axis === 'ne' ? '#2c2520' : '#221c18'); gr.addColorStop(1, '#120f0d');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, L, WH);
        ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1;
        for (let r = 0; r < WH; r += 13) {
          ctx.beginPath(); ctx.moveTo(0, r); ctx.lineTo(L, r); ctx.stroke();
          for (let c = (r / 13) % 2 ? 0 : 14; c < L; c += 28) { ctx.beginPath(); ctx.moveTo(c, r); ctx.lineTo(c, r + 13); ctx.stroke(); }
        }
        for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(255,230,200,${0.02 + hash(i, axis === 'ne' ? 5 : 6) * 0.04})`; ctx.fillRect(hash(i, 8) * L, hash(i, 9) * WH, 6 + hash(i, 10) * 14, 2); }
        // base trim
        ctx.fillStyle = '#0d0b0a'; ctx.fillRect(0, 0, L, 8);
        ctx.fillStyle = 'rgba(242,227,91,0.08)'; ctx.fillRect(0, 8, L, 1.5);
        if (axis === 'nw') drawShelves(); else drawArch(t);
        ctx.restore();
      }
      // top edge
      ctx.save(); ctx.strokeStyle = 'rgba(255,220,180,0.10)'; ctx.lineWidth = 1.2 * cam.z;
      const a = S(0, 11, 150), b = S(0, 0, 150), c = S(11, 0, 150);
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.stroke(); ctx.restore();
    }
    function drawShelves() {
      const units = [[30, 140], [196, 300]];
      const cols = ['#5a1f22', '#2b4a3a', '#5b3b1d', '#2b2f57', '#6e5326', '#3d2338', '#1f3d4d'];
      units.forEach(([a, b], u) => {
        ctx.fillStyle = '#1a120c'; ctx.fillRect(a - 4, 10, b - a + 8, 118);
        ctx.fillStyle = '#0b0806'; ctx.fillRect(a, 14, b - a, 110);
        for (let s = 0; s < 4; s++) {
          const y0 = 16 + s * 27;
          let x = a + 2, i = 0;
          while (x < b - 4) {
            const w = 4 + hash(i + s * 40 + u * 200, 3) * 5, h = 15 + hash(i + s * 40 + u * 200, 4) * 8;
            const glow = hash(i + s * 41 + u * 7, 12) > 0.94;
            ctx.fillStyle = glow ? Y : cols[Math.floor(hash(i + s * 33 + u * 99, 5) * cols.length)];
            const tilt = hash(i, s + u) > 0.9 ? 2 : 0;
            ctx.save(); ctx.translate(x, y0); ctx.transform(1, 0, tilt * 0.1, 1, 0, 0); ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = 'rgba(255,220,150,0.18)'; ctx.fillRect(0, h * 0.25, w, 1.2); ctx.fillRect(0, h * 0.7, w, 1);
            ctx.restore();
            x += w + 0.8; i++;
          }
          ctx.fillStyle = '#2a1b10'; ctx.fillRect(a, y0 - 2, b - a, 3);
        }
      });
    }
    function drawArch(t) {
      const a = 148, b = 210, top = 104;
      ctx.save();
      ctx.beginPath(); ctx.moveTo(a, 0); ctx.lineTo(a, top - 22); ctx.quadraticCurveTo((a + b) / 2, top + 14, b, top - 22); ctx.lineTo(b, 0); ctx.closePath();
      const gr = ctx.createLinearGradient(0, 0, 0, top);
      gr.addColorStop(0, '#17243f'); gr.addColorStop(1, '#070a12');
      ctx.fillStyle = gr; ctx.fill();
      ctx.clip();
      for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(110,160,255,${0.05 + 0.03 * Math.sin(t * 1.3 + i)})`; ctx.fillRect(a + i * 12, 0, 6, top); }
      ctx.restore();
      ctx.strokeStyle = '#3a312a'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(a - 3, 0); ctx.lineTo(a - 3, top - 22); ctx.quadraticCurveTo((a + b) / 2, top + 18, b + 3, top - 22); ctx.lineTo(b + 3, 0); ctx.stroke();
      ctx.fillStyle = 'rgba(242,227,91,0.55)'; ctx.font = '700 9px Cinzel, serif'; ctx.textAlign = 'center';
      ctx.save(); ctx.translate((a + b) / 2, top + 10); ctx.scale(1, -1); ctx.fillText('ᚱ ᛟ ᚷ', 0, 0); ctx.restore();
    }
    const TORCHES = [{ axis: 'ne', u: 2.6, h: 78 }, { axis: 'ne', u: 8.6, h: 78 }, { axis: 'nw', u: 5.2, h: 92 }];
    function torchPos(tc) { return tc.axis === 'ne' ? S(tc.u, 0, tc.h) : S(0, tc.u, tc.h); }
    function flicker(t, i) { return 0.82 + 0.18 * noise1(t * 9 + i * 10, i) + 0.06 * Math.sin(t * 23 + i); }
    function drawTorch(tc, i, t) {
      const [x, y] = torchPos(tc); const k = cam.z; const f = flicker(t, i);
      ctx.fillStyle = '#2b2219'; ctx.fillRect(x - 3 * k, y - 2 * k, 6 * k, 16 * k);
      ctx.fillStyle = '#4a3a2a'; ctx.fillRect(x - 6 * k, y - 4 * k, 12 * k, 4 * k);
      const fh = 20 * k * f, fw = 7 * k;
      const sway = (noise1(t * 4, i + 9) - 0.5) * 4 * k;
      const gr = ctx.createRadialGradient(x, y - 6 * k, 1, x, y - 10 * k, fh);
      gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(0.3, 'rgba(255,200,90,0.95)'); gr.addColorStop(0.7, 'rgba(255,110,30,0.55)'); gr.addColorStop(1, 'rgba(255,80,20,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(x - fw, y - 4 * k); ctx.quadraticCurveTo(x - fw, y - fh * 0.6, x + sway, y - fh - 4 * k); ctx.quadraticCurveTo(x + fw, y - fh * 0.6, x + fw, y - 4 * k); ctx.closePath(); ctx.fill();
    }
    function drawRune(t, st) {
      const [x, y] = S(P0.x, P0.y);
      let pulse = 0.18 + 0.06 * Math.sin(t * 2);
      for (const im of st.impacts) if (im.nova) { const k = (st.g - im.t) / 1.2; if (k > -0.3 && k < 1) pulse += Math.max(0, 1 - Math.abs(k - 0.15) * 2) * 0.9; }
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.5);
      const R = 2.05 * 45.25 * cam.z;
      ctx.strokeStyle = `rgba(242,227,91,${pulse})`; ctx.lineWidth = 2 * cam.z;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1 * cam.z; ctx.beginPath(); ctx.arc(0, 0, R * 0.86, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i <= 7; i++) { const a = (i * 3 * Math.PI * 2) / 7 + t * 0.1; const px = Math.cos(a) * R * 0.84, py = Math.sin(a) * R * 0.84; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke();
      ctx.font = `${10 * cam.z}px Cinzel, serif`; ctx.fillStyle = `rgba(242,227,91,${pulse * 1.3})`; ctx.textAlign = 'center';
      const glyphs = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ';
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 - t * 0.08; ctx.save(); ctx.translate(Math.cos(a) * R * 0.93, Math.sin(a) * R * 0.93); ctx.rotate(a + Math.PI / 2); ctx.fillText(glyphs[i], 0, 4 * cam.z); ctx.restore(); }
      ctx.restore();
    }
    function drawPillar(wx, wy, h) {
      const [x, y] = S(wx, wy); const k = cam.z, r = 15 * k;
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(x + 6 * k, y + 3 * k, r * 1.6, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      const gr = ctx.createLinearGradient(x - r, 0, x + r, 0);
      gr.addColorStop(0, '#1c1814'); gr.addColorStop(0.45, '#4a4038'); gr.addColorStop(1, '#16120f');
      ctx.fillStyle = gr; ctx.fillRect(x - r, y - h * k, r * 2, h * k);
      ctx.fillStyle = '#2a241f'; ctx.fillRect(x - r * 1.25, y - 8 * k, r * 2.5, 8 * k);
      ctx.fillStyle = '#5a4f45';
      ctx.beginPath(); ctx.moveTo(x - r, y - h * k); for (let i = 0; i <= 6; i++) ctx.lineTo(x - r + (i * r) / 3, y - h * k - (hash(i, wx) * 9 + 2) * k); ctx.lineTo(x + r, y - h * k); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - r + (i * r) / 2, y - 8 * k); ctx.lineTo(x - r + (i * r) / 2, y - h * k); ctx.stroke(); }
    }
    function drawChest(wx, wy, t) {
      const [x, y] = S(wx, wy); const k = cam.z;
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(x, y, 26 * k, 11 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3b2414'; ctx.beginPath(); ctx.moveTo(x - 24 * k, y - 6 * k); ctx.lineTo(x, y + 6 * k); ctx.lineTo(x + 24 * k, y - 6 * k); ctx.lineTo(x + 24 * k, y - 26 * k); ctx.lineTo(x, y - 14 * k); ctx.lineTo(x - 24 * k, y - 26 * k); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5a3a1f'; ctx.beginPath(); ctx.moveTo(x - 24 * k, y - 26 * k); ctx.lineTo(x, y - 14 * k); ctx.lineTo(x + 24 * k, y - 26 * k); ctx.lineTo(x, y - 38 * k); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#c9a54a'; ctx.lineWidth = 1.6 * k; ctx.beginPath(); ctx.moveTo(x - 24 * k, y - 26 * k); ctx.lineTo(x, y - 14 * k); ctx.lineTo(x + 24 * k, y - 26 * k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 14 * k); ctx.lineTo(x, y + 6 * k); ctx.stroke();
      ctx.fillStyle = Y; ctx.fillRect(x - 2.5 * k, y - 16 * k, 5 * k, 6 * k);
    }
    function drawDebris() {
      for (let i = 0; i < 26; i++) {
        const wx = 0.6 + hash(i, 21) * 9.8, wy = 0.6 + hash(i, 22) * 9.8;
        if (Math.hypot(wx - P0.x, wy - P0.y) < 2.4) continue;
        const [x, y] = S(wx, wy); const k = cam.z; const kind = hash(i, 23);
        if (kind < 0.4) { ctx.fillStyle = 'rgba(210,200,180,0.55)'; ctx.save(); ctx.translate(x, y); ctx.rotate(hash(i, 24) * 3); ctx.fillRect(-7 * k, -1.2 * k, 14 * k, 2.4 * k); ctx.beginPath(); ctx.arc(-7 * k, 0, 2 * k, 0, 7); ctx.arc(7 * k, 0, 2 * k, 0, 7); ctx.fill(); ctx.restore(); }
        else if (kind < 0.75) { ctx.fillStyle = 'rgba(225,205,160,0.5)'; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.5); ctx.rotate(hash(i, 25) * 3); ctx.fillRect(-8 * k, -6 * k, 16 * k, 12 * k); ctx.fillStyle = 'rgba(80,60,40,0.5)'; for (let l = 0; l < 3; l++) ctx.fillRect(-6 * k, (-3 + l * 3) * k, 12 * k, 0.8 * k); ctx.restore(); }
        else { ctx.fillStyle = 'rgba(30,26,22,0.9)'; ctx.beginPath(); ctx.ellipse(x, y, 5 * k, 3 * k, 0, 0, 7); ctx.fill(); }
      }
    }
    function drawCandles(wx, wy, t) {
      const k = cam.z;
      for (let i = 0; i < 4; i++) {
        const [x, y] = S(wx + (i % 2) * 0.35, wy + Math.floor(i / 2) * 0.3); const h = (10 + hash(i, 31) * 12) * k;
        ctx.fillStyle = '#d9cbb0'; ctx.fillRect(x - 2.2 * k, y - h, 4.4 * k, h);
        const f = flicker(t, 20 + i);
        ctx.fillStyle = `rgba(255,210,120,${0.9 * f})`; ctx.beginPath(); ctx.ellipse(x, y - h - 4 * k, 2 * k, 4.5 * k * f, 0, 0, 7); ctx.fill();
      }
    }

    // ---------- characters ----------
    function drawPlayer(st, t) {
      const [x, y0] = S(P0.x, P0.y); const k = cam.z;
      const dead = script.gameOver < st.g ? ease((st.g - script.gameOver) / 0.6) : 0;
      const bob = Math.sin(t * 2.2) * 1.6 * k * (1 - dead);
      const hurt = Math.max(0, 1 - (st.g - st.lastHurt) / 0.25);
      const y = y0 - bob + hurt * 3 * k;
      const f = st.facing;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.ellipse(x, y0 + 2 * k, 20 * k, 8 * k, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(x, y); if (dead) { ctx.rotate(f * dead * 1.2); ctx.translate(0, dead * 12 * k); }
      // staff (behind or front depending facing)
      const castLift = st.castK * 10 * k;
      const sx = f * 15 * k, sy = -26 * k;
      const drawStaff = () => {
        ctx.strokeStyle = '#3a2716'; ctx.lineWidth = 3.2 * k; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sx - f * 2 * k, 8 * k); ctx.lineTo(sx + f * 3 * k, -70 * k - castLift); ctx.stroke();
        const cx = sx + f * 3.5 * k, cy = -76 * k - castLift;
        ctx.fillStyle = '#8a6a2a'; ctx.beginPath(); ctx.arc(cx, cy + 5 * k, 4 * k, 0, 7); ctx.fill();
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, (10 + st.castK * 10) * k);
        g.addColorStop(0, 'rgba(255,255,235,1)'); g.addColorStop(0.35, 'rgba(242,227,91,0.95)'); g.addColorStop(1, 'rgba(242,227,91,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, (10 + st.castK * 10) * k, 0, 7); ctx.fill();
        ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.moveTo(cx, cy - 6 * k); ctx.lineTo(cx + 3.5 * k, cy); ctx.lineTo(cx, cy + 6 * k); ctx.lineTo(cx - 3.5 * k, cy); ctx.closePath(); ctx.fill();
      };
      // cloak
      const gr = ctx.createLinearGradient(-18 * k, 0, 18 * k, 0);
      gr.addColorStop(0, '#0c1024'); gr.addColorStop(0.55, '#1b2246'); gr.addColorStop(1, '#2f3c78');
      ctx.fillStyle = gr;
      const sw = Math.sin(t * 2.2) * 2 * k;
      ctx.beginPath();
      ctx.moveTo(-17 * k + sw, 4 * k);
      ctx.quadraticCurveTo(-18 * k, -24 * k, -9 * k, -44 * k);
      ctx.quadraticCurveTo(0, -52 * k, 9 * k, -44 * k);
      ctx.quadraticCurveTo(18 * k, -24 * k, 17 * k + sw, 4 * k);
      for (let i = 0; i < 6; i++) ctx.lineTo((17 - i * 6.8) * k + sw * 0.5, (4 + (i % 2) * 5) * k);
      ctx.closePath(); ctx.fill();
      // rim light (yellow magic side)
      ctx.strokeStyle = `rgba(242,227,91,${0.35 + st.castK * 0.4})`; ctx.lineWidth = 1.4 * k;
      ctx.beginPath(); ctx.moveTo(f * 17 * k + sw, 3 * k); ctx.quadraticCurveTo(f * 18 * k, -24 * k, f * 9 * k, -44 * k); ctx.stroke();
      // sash
      ctx.fillStyle = Y; ctx.beginPath(); ctx.moveTo(-11 * k, -30 * k); ctx.lineTo(11 * k, -34 * k); ctx.lineTo(11 * k, -29 * k); ctx.lineTo(-11 * k, -25 * k); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-f * 6 * k, -27 * k); ctx.lineTo(-f * 13 * k + sw, -6 * k); ctx.lineTo(-f * 8 * k + sw, -7 * k); ctx.lineTo(-f * 3 * k, -26 * k); ctx.closePath(); ctx.fill();
      // hood
      const hg = ctx.createRadialGradient(f * 3 * k, -56 * k, 2, 0, -52 * k, 15 * k);
      hg.addColorStop(0, '#2c3770'); hg.addColorStop(1, '#0d1129');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.moveTo(-11 * k, -42 * k); ctx.quadraticCurveTo(-13 * k, -62 * k, f * 4 * k, -68 * k); ctx.quadraticCurveTo(13 * k, -60 * k, 11 * k, -42 * k); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#05060c'; ctx.beginPath(); ctx.ellipse(f * 3 * k, -51 * k, 6.5 * k, 7.5 * k, 0, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(242,227,91,${0.8 * (1 - dead)})`; ctx.fillRect(f * 1 * k, -52 * k, 1.8 * k, 1.6 * k); ctx.fillRect(f * 5 * k, -52 * k, 1.8 * k, 1.6 * k);
      drawStaff();
      // floating grimoire
      const bx = -f * 26 * k, by = -58 * k + Math.sin(t * 1.7) * 4 * k;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-f * 0.15 + Math.sin(t * 1.3) * 0.06);
      ctx.fillStyle = '#3a1d14'; ctx.fillRect(-11 * k, -7 * k, 22 * k, 14 * k);
      const pg = ctx.createLinearGradient(0, -6 * k, 0, 6 * k); pg.addColorStop(0, '#fff6cc'); pg.addColorStop(1, '#e8d58a');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(-10 * k, -5 * k); ctx.quadraticCurveTo(-5 * k, -8 * k, 0, -5 * k); ctx.quadraticCurveTo(5 * k, -8 * k, 10 * k, -5 * k); ctx.lineTo(10 * k, 5 * k); ctx.quadraticCurveTo(5 * k, 2 * k, 0, 5 * k); ctx.quadraticCurveTo(-5 * k, 2 * k, -10 * k, 5 * k); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(90,60,20,0.55)'; for (let l = 0; l < 3; l++) { ctx.fillRect(-8 * k, (-2 + l * 2.4) * k, 6 * k, 0.7 * k); ctx.fillRect(2 * k, (-2 + l * 2.4) * k, 6 * k, 0.7 * k); }
      ctx.restore();
      if (hurt > 0) { ctx.globalCompositeOperation = 'lighter'; const hg2 = ctx.createRadialGradient(0, -34 * k, 0, 0, -34 * k, 40 * k); hg2.addColorStop(0, `rgba(255,60,40,${hurt * 0.6})`); hg2.addColorStop(1, 'rgba(255,60,40,0)'); ctx.fillStyle = hg2; ctx.fillRect(-40 * k, -74 * k, 80 * k, 80 * k); ctx.globalCompositeOperation = 'source-over'; }
      ctx.restore();
      return { bx: x + bx, by: y + by };
    }
    function drawWraith(en, t, st) {
      const k = cam.z * 0.95;
      const dying = en.death !== null && st.g >= en.death ? clamp((st.g - en.death) / 0.7, 0, 1) : 0;
      if (dying >= 1) return;
      const lunge = en.lunge * 0.35;
      const [x, y0] = S(en.px + (P0.x - en.px) * lunge * 0.3, en.py + (P0.y - en.py) * lunge * 0.3);
      const y = y0 - 14 * k - Math.sin(t * 2.5 + en.i) * 4 * k - dying * 20 * k;
      const a = (1 - dying) * 0.92;
      ctx.fillStyle = `rgba(0,0,0,${0.35 * (1 - dying)})`; ctx.beginPath(); ctx.ellipse(x, y0 + 2 * k, 16 * k, 6 * k, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
      const gr = ctx.createLinearGradient(0, -46 * k, 0, 18 * k);
      gr.addColorStop(0, 'rgba(160,190,215,0.95)'); gr.addColorStop(0.55, 'rgba(70,95,125,0.75)'); gr.addColorStop(1, 'rgba(40,60,90,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(-15 * k, 14 * k);
      ctx.quadraticCurveTo(-20 * k, -20 * k, -8 * k, -40 * k); ctx.quadraticCurveTo(0, -50 * k, 8 * k, -40 * k); ctx.quadraticCurveTo(20 * k, -20 * k, 15 * k, 14 * k);
      for (let i = 0; i < 7; i++) ctx.lineTo((15 - i * 5) * k, (14 + (i % 2 ? -6 : 4) + Math.sin(t * 6 + i + en.i) * 3) * k);
      ctx.closePath(); ctx.fill();
      // arms
      ctx.strokeStyle = 'rgba(150,180,210,0.6)'; ctx.lineWidth = 3 * k; ctx.lineCap = 'round';
      const reach = en.lunge * 10 * k;
      ctx.beginPath(); ctx.moveTo(-10 * k, -24 * k); ctx.quadraticCurveTo(-22 * k - reach, -14 * k, -18 * k - reach, -2 * k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10 * k, -24 * k); ctx.quadraticCurveTo(22 * k + reach, -14 * k, 18 * k + reach, -2 * k); ctx.stroke();
      ctx.fillStyle = '#05070c'; ctx.beginPath(); ctx.ellipse(0, -33 * k, 7 * k, 8 * k, 0, 0, 7); ctx.fill();
      const eg = ctx.createRadialGradient(0, -34 * k, 0, 0, -34 * k, 9 * k); eg.addColorStop(0, 'rgba(120,230,255,0.9)'); eg.addColorStop(1, 'rgba(120,230,255,0)');
      ctx.fillStyle = eg; ctx.fillRect(-9 * k, -43 * k, 18 * k, 18 * k);
      ctx.fillStyle = '#dff9ff'; ctx.fillRect(-4 * k, -35 * k, 2.4 * k, 2 * k); ctx.fillRect(1.6 * k, -35 * k, 2.4 * k, 2 * k);
      if (en.flash > 0) { ctx.globalCompositeOperation = 'lighter'; const fg = ctx.createRadialGradient(0, -22 * k, 0, 0, -22 * k, 34 * k); fg.addColorStop(0, `rgba(255,255,240,${en.flash * 0.75})`); fg.addColorStop(1, 'rgba(255,255,240,0)'); ctx.fillStyle = fg; ctx.fillRect(-34 * k, -56 * k, 68 * k, 68 * k); }
      ctx.restore();
      drawEnemyBar(en, x, y - 54 * k, 34);
    }
    function drawElite(en, t, st) {
      const k = cam.z * 1.15;
      const dying = en.death !== null && st.g >= en.death ? clamp((st.g - en.death) / 0.9, 0, 1) : 0;
      if (dying >= 1) return;
      const [x, y0] = S(en.px, en.py);
      const y = y0 + dying * 6 * k;
      const breath = Math.sin(t * 1.6) * 1.2 * k;
      ctx.fillStyle = `rgba(0,0,0,${0.55 * (1 - dying)})`; ctx.beginPath(); ctx.ellipse(x, y0 + 3 * k, 30 * k, 11 * k, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.globalAlpha = 1 - dying * 0.9; ctx.translate(x, y);
      const lunge = en.lunge * 8 * k;
      // legs
      ctx.fillStyle = '#2b2722'; ctx.fillRect(-14 * k, -22 * k, 10 * k, 22 * k); ctx.fillRect(4 * k, -22 * k, 10 * k, 22 * k);
      // torso
      const tg = ctx.createLinearGradient(-24 * k, 0, 24 * k, 0); tg.addColorStop(0, '#1f1b17'); tg.addColorStop(0.5, '#5a5048'); tg.addColorStop(1, '#221e1a');
      ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(-22 * k, -22 * k); ctx.lineTo(-26 * k, -62 * k - breath); ctx.lineTo(26 * k, -62 * k - breath); ctx.lineTo(22 * k, -22 * k); ctx.closePath(); ctx.fill();
      // shoulders
      ctx.fillStyle = '#4a423b'; ctx.beginPath(); ctx.ellipse(-26 * k, -62 * k - breath, 11 * k, 8 * k, -0.3, 0, 7); ctx.ellipse(26 * k, -62 * k - breath, 11 * k, 8 * k, 0.3, 0, 7); ctx.fill();
      // glowing cracks
      ctx.strokeStyle = 'rgba(255,110,50,0.95)'; ctx.lineWidth = 1.6 * k; ctx.shadowColor = 'rgba(255,110,50,0.9)'; ctx.shadowBlur = 8 * k;
      ctx.beginPath(); ctx.moveTo(-8 * k, -56 * k); ctx.lineTo(-2 * k, -44 * k); ctx.lineTo(-9 * k, -34 * k); ctx.lineTo(-3 * k, -26 * k); ctx.moveTo(10 * k, -58 * k); ctx.lineTo(5 * k, -46 * k); ctx.lineTo(12 * k, -38 * k); ctx.stroke();
      ctx.shadowBlur = 0;
      // head
      ctx.fillStyle = '#3a342e'; ctx.beginPath(); ctx.moveTo(-10 * k, -64 * k); ctx.lineTo(-11 * k, -84 * k); ctx.lineTo(0, -90 * k); ctx.lineTo(11 * k, -84 * k); ctx.lineTo(10 * k, -64 * k); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff7a3d'; ctx.shadowColor = '#ff7a3d'; ctx.shadowBlur = 10 * k; ctx.fillRect(-7 * k, -77 * k, 14 * k, 2.4 * k); ctx.shadowBlur = 0;
      // greatsword
      ctx.save(); ctx.translate(30 * k + lunge, -40 * k); ctx.rotate(-0.5 + en.lunge * 1.1);
      ctx.fillStyle = '#6d6a66'; ctx.fillRect(-3 * k, -64 * k, 6 * k, 64 * k);
      ctx.fillStyle = '#9b958e'; ctx.fillRect(-1 * k, -62 * k, 2 * k, 60 * k);
      ctx.fillStyle = '#2b2219'; ctx.fillRect(-10 * k, 0, 20 * k, 4 * k); ctx.fillRect(-2.5 * k, 4 * k, 5 * k, 14 * k);
      ctx.restore();
      if (en.flash > 0) { ctx.globalCompositeOperation = 'lighter'; const fg = ctx.createRadialGradient(0, -48 * k, 0, 0, -48 * k, 60 * k); fg.addColorStop(0, `rgba(255,240,220,${en.flash * 0.7})`); fg.addColorStop(1, 'rgba(255,240,220,0)'); ctx.fillStyle = fg; ctx.fillRect(-60 * k, -108 * k, 120 * k, 120 * k); }
      ctx.restore();
    }
    function drawEnemyBar(en, x, y, w) {
      if (en.hpNow >= en.hp || en.dead) return;
      const k = cam.z; w *= k;
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 5 * k);
      ctx.fillStyle = '#e2483a'; ctx.fillRect(x - w / 2, y, w * (en.hpNow / en.hp), 3 * k);
    }

    // ---------- effects ----------
    function boltPos(c, g) {
      const tgt = st_cache.enemies[c.target];
      const k = clamp((g - c.t) / 0.32, 0, 1);
      const [sx, sy] = S(P0.x, P0.y, 76); const [tx, ty] = S(tgt.px, tgt.py, 30);
      return { x: lerp(sx, tx, easeOut(k)), y: lerp(sy, ty, easeOut(k)) - Math.sin(k * Math.PI) * 26 * cam.z, k };
    }
    let st_cache = null;
    function drawBolts(st) {
      for (const c of script.casts) {
        if (c.nova) continue;
        const k = (st.g - c.t) / 0.32; if (k < 0 || k > 1) continue;
        for (let i = 6; i >= 0; i--) {
          const p = boltPos(c, st.g - i * 0.018);
          const r = (7 - i * 0.8) * cam.z;
          const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.4);
          gr.addColorStop(0, `rgba(255,255,235,${1 - i * 0.12})`); gr.addColorStop(0.4, `rgba(242,227,91,${0.8 - i * 0.1})`); gr.addColorStop(1, 'rgba(242,227,91,0)');
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.4, 0, 7); ctx.fill();
        }
      }
    }
    function drawImpacts(st) {
      for (const im of st.impacts) {
        const k = (st.g - im.ti) / 0.5; if (k < 0 || k > 1) continue;
        const tgt = st.enemies[im.target];
        const [x, y] = im.nova ? S(P0.x, P0.y, 10) : S(tgt.px, tgt.py, 30);
        if (im.nova) {
          const R = easeOut(k) * 230 * cam.z;
          ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.5);
          ctx.strokeStyle = `rgba(255,248,200,${1 - k})`; ctx.lineWidth = (14 * (1 - k) + 2) * cam.z; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke();
          ctx.strokeStyle = `rgba(242,227,91,${(1 - k) * 0.8})`; ctx.lineWidth = 4 * cam.z; ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, 7); ctx.stroke();
          ctx.restore();
          continue;
        }
        ctx.strokeStyle = `rgba(255,250,210,${1 - k})`; ctx.lineWidth = 2 * cam.z;
        ctx.beginPath(); ctx.arc(x, y, easeOut(k) * 26 * cam.z, 0, 7); ctx.stroke();
        for (let i = 0; i < 10; i++) {
          const a = hash(i, im.t * 10) * Math.PI * 2, d = easeOut(k) * (18 + hash(i, im.t * 11) * 26) * cam.z;
          ctx.fillStyle = `rgba(242,227,91,${1 - k})`; ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 - k * 10 * cam.z, 2.2 * cam.z, 2.2 * cam.z);
        }
      }
    }
    function drawDeathDust(st) {
      for (const en of st.enemies) {
        if (en.death === null) continue;
        const k = (st.g - en.death) / 1.1; if (k < 0 || k > 1) continue;
        const [x, y] = S(en.px, en.py, en.type === 'elite' ? 50 : 30);
        const n = en.type === 'elite' ? 46 : 24;
        for (let i = 0; i < n; i++) {
          const a = hash(i, en.i + 40) * Math.PI * 2, d = easeOut(k) * (10 + hash(i, en.i + 41) * (en.type === 'elite' ? 70 : 40)) * cam.z;
          ctx.fillStyle = en.type === 'elite' ? `rgba(255,${120 + i * 2},60,${1 - k})` : `rgba(160,225,255,${1 - k})`;
          ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6 - k * 40 * cam.z * hash(i, 3), 2.4 * cam.z, 2.4 * cam.z);
        }
      }
    }
    function drawEmbers(t) {
      TORCHES.forEach((tc, ti) => {
        const [x, y] = torchPos(tc);
        for (let i = 0; i < 9; i++) {
          const life = 1.6, ph = (t + hash(i, ti) * life) % life / life;
          const ex = x + (noise1(t * 0.7 + i, ti + 3) - 0.5) * 26 * cam.z * ph, ey = y - 14 * cam.z - ph * 70 * cam.z;
          ctx.fillStyle = `rgba(255,${150 + 80 * (1 - ph)},80,${(1 - ph) * 0.85})`; ctx.fillRect(ex, ey, 1.6 * cam.z, 1.6 * cam.z);
        }
      });
      for (let i = 0; i < 40; i++) { // dust motes
        const x = (hash(i, 61) * W + t * (6 + hash(i, 62) * 8)) % W, y = (hash(i, 63) * H - t * (3 + hash(i, 64) * 5) + H) % H;
        ctx.fillStyle = `rgba(255,240,210,${0.05 + 0.08 * hash(i, 65)})`; ctx.fillRect(x, y, 1.2, 1.2);
      }
    }
    function drawGrimoireSparks(t, b) {
      for (let i = 0; i < 8; i++) {
        const ph = (t * 0.6 + hash(i, 71)) % 1;
        ctx.fillStyle = `rgba(242,227,91,${(1 - ph) * 0.9})`;
        ctx.fillRect(b.bx + (hash(i, 72) - 0.5) * 20 * cam.z, b.by - ph * 26 * cam.z, 1.6 * cam.z, 1.6 * cam.z);
      }
    }

    // ---------- lighting ----------
    function lights(st, t) {
      const L = [];
      TORCHES.forEach((tc, i) => { const [x, y] = torchPos(tc); const f = flicker(t, i); L.push({ x, y: y - 6 * cam.z, r: 200 * cam.z * f, c: [255, 150, 60], a: 0.42 * f }); });
      { const [x, y] = S(5.5, 0, 50); L.push({ x, y, r: 170 * cam.z, c: [90, 140, 255], a: 0.32 }); }
      { const [x, y] = S(P0.x, P0.y, 70); L.push({ x, y, r: (150 + st.castK * 60) * cam.z, c: [242, 227, 91], a: 0.3 + st.castK * 0.25 }); }
      { const [x, y] = S(0.9, 4.9, 22); L.push({ x, y, r: 80 * cam.z, c: [255, 190, 110], a: 0.25 }); }
      { const [x, y] = S(9, 8.4, 14); L.push({ x, y, r: 70 * cam.z, c: [242, 227, 91], a: 0.18 }); }
      for (const c of script.casts) {
        if (c.nova) { const k = (st.g - c.t) / 1.0; if (k > 0 && k < 1) { const [x, y] = S(P0.x, P0.y, 20); L.push({ x, y, r: (260 + 200 * k) * cam.z, c: [255, 245, 180], a: 0.7 * (1 - k) }); } continue; }
        const k = (st.g - c.t) / 0.32; if (k > 0 && k < 1) { const p = boltPos(c, st.g); L.push({ x: p.x, y: p.y, r: 90 * cam.z, c: [242, 227, 91], a: 0.45 }); }
      }
      if (script.lootAt && st.g > script.lootAt) { const e = st.enemies[2]; const [x, y] = S(e.px, e.py, 40); L.push({ x, y, r: 160 * cam.z, c: [242, 227, 91], a: 0.45 }); }
      return L;
    }
    function applyLighting(st, t) {
      const L = lights(st, t);
      dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dctx.globalCompositeOperation = 'source-over';
      dctx.clearRect(0, 0, W, H);
      dctx.fillStyle = 'rgba(6,6,14,0.86)'; dctx.fillRect(0, 0, W, H);
      dctx.globalCompositeOperation = 'destination-out';
      for (const l of L) {
        const g = dctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
        g.addColorStop(0, 'rgba(0,0,0,0.95)'); g.addColorStop(0.5, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        dctx.fillStyle = g; dctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(dark, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      for (const l of L) {
        const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 0.75);
        g.addColorStop(0, `rgba(${l.c[0]},${l.c[1]},${l.c[2]},${l.a * 0.55})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    // ---------- HUD ----------
    const font = (w, s, fam = 'Inter') => `${w} ${s * hs}px ${fam}${fam === 'Cinzel' ? ', serif' : ', sans-serif'}`;
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
    function bar(x, y, w, h, v, c1, c2, label) {
      rr(x, y, w, h, h / 2); ctx.fillStyle = 'rgba(8,8,12,0.78)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,200,0.18)'; ctx.lineWidth = 1; ctx.stroke();
      if (v > 0) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2); rr(x + 1.5, y + 1.5, Math.max(h - 3, (w - 3) * v), h - 3, (h - 3) / 2); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + 3, y + 2, Math.max(0, (w - 6) * v), 1.2); }
      if (label) { ctx.font = font(700, 8.5); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x + w / 2, y + h / 2 + 0.5); }
    }
    function icon(kind, x, y, s) {
      ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#F4F0E0'; ctx.fillStyle = '#F4F0E0'; ctx.lineWidth = 1.8 * s / 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (kind === 'staff') { ctx.beginPath(); ctx.moveTo(-s * 0.5, s * 0.6); ctx.lineTo(s * 0.35, -s * 0.45); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * 0.45, -s * 0.85); ctx.lineTo(s * 0.7, -s * 0.5); ctx.lineTo(s * 0.45, -s * 0.15); ctx.lineTo(s * 0.2, -s * 0.5); ctx.closePath(); ctx.fillStyle = Y; ctx.fill(); }
      if (kind === 'flame') { ctx.beginPath(); ctx.moveTo(0, s * 0.6); ctx.quadraticCurveTo(-s * 0.6, s * 0.2, -s * 0.1, -s * 0.7); ctx.quadraticCurveTo(0, -s * 0.2, s * 0.3, -s * 0.3); ctx.quadraticCurveTo(s * 0.6, s * 0.2, 0, s * 0.6); ctx.fillStyle = '#ffb35a'; ctx.fill(); }
      if (kind === 'shield') { ctx.beginPath(); ctx.moveTo(0, -s * 0.65); ctx.lineTo(s * 0.55, -s * 0.4); ctx.lineTo(s * 0.45, s * 0.2); ctx.lineTo(0, s * 0.65); ctx.lineTo(-s * 0.45, s * 0.2); ctx.lineTo(-s * 0.55, -s * 0.4); ctx.closePath(); ctx.stroke(); }
      if (kind === 'dash') { for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.5 + i * s * 0.45, -s * 0.45); ctx.lineTo(-s * 0.05 + i * s * 0.45, 0); ctx.lineTo(-s * 0.5 + i * s * 0.45, s * 0.45); ctx.stroke(); } }
      if (kind === 'nova') { ctx.beginPath(); ctx.arc(0, 0, s * 0.3, 0, 7); ctx.fillStyle = Y; ctx.fill(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 0.45, Math.sin(a) * s * 0.45); ctx.lineTo(Math.cos(a) * s * 0.7, Math.sin(a) * s * 0.7); ctx.strokeStyle = Y; ctx.stroke(); } }
      if (kind === 'potion') { rr(-s * 0.3, -s * 0.15, s * 0.6, s * 0.75, s * 0.2); ctx.fillStyle = '#e2483a'; ctx.fill(); ctx.fillStyle = '#d9cbb0'; ctx.fillRect(-s * 0.15, -s * 0.45, s * 0.3, s * 0.3); }
      ctx.restore();
    }
    function skillBtn(x, y, r, kind, cd, label, ready) {
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
      const g = ctx.createRadialGradient(x, y - r * 0.4, 0, x, y, r); g.addColorStop(0, 'rgba(60,52,40,0.95)'); g.addColorStop(1, 'rgba(14,12,10,0.95)');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = ready ? Y : 'rgba(201,165,74,0.75)'; ctx.stroke();
      icon(kind, x, y, r * 0.95);
      if (cd > 0) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cd); ctx.closePath(); ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fill();
        ctx.font = font(800, r > 22 ? 12 : 10); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, y + 1);
      }
      if (ready) { ctx.shadowColor = Y; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 7); ctx.strokeStyle = 'rgba(242,227,91,0.8)'; ctx.stroke(); }
      ctx.restore();
    }
    function minimap(x, y, s, st) {
      rr(x, y, s, s, 10 * hs); ctx.fillStyle = 'rgba(8,8,12,0.72)'; ctx.fill(); ctx.strokeStyle = 'rgba(242,227,91,0.35)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.save(); rr(x, y, s, s, 10 * hs); ctx.clip();
      ctx.translate(x + s / 2, y + s / 2);
      const u = s / 9;
      ctx.strokeStyle = 'rgba(215,200,170,0.55)'; ctx.lineWidth = 1.2; ctx.fillStyle = 'rgba(215,200,170,0.12)';
      const rooms = [[-1.5, -1.5, 3, 3], [-1, -4.2, 2, 2], [2.2, -1, 2.4, 2], [-4.6, -0.8, 2.4, 2.2], [1.8, 2.2, 2, 2]];
      for (const r of rooms) { ctx.fillRect(r[0] * u, r[1] * u, r[2] * u, r[3] * u); ctx.strokeRect(r[0] * u, r[1] * u, r[2] * u, r[3] * u); }
      ctx.beginPath(); ctx.moveTo(0, -1.5 * u); ctx.lineTo(0, -2.2 * u); ctx.moveTo(1.5 * u, 0); ctx.lineTo(2.2 * u, 0); ctx.moveTo(-1.5 * u, 0); ctx.lineTo(-2.2 * u, 0); ctx.moveTo(1 * u, 1.5 * u); ctx.lineTo(2 * u, 2.2 * u); ctx.stroke();
      for (const en of st.enemies) { if (en.dead || !en.visible) continue; ctx.fillStyle = en.type === 'elite' ? '#ff7a3d' : '#e2483a'; ctx.beginPath(); ctx.arc((en.px - P0.x) * u * 0.28, (en.py - P0.y) * u * 0.28, en.type === 'elite' ? 2.8 : 2, 0, 7); ctx.fill(); }
      ctx.fillStyle = Y; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(3.2, 3); ctx.lineTo(0, 1.6); ctx.lineTo(-3.2, 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c9a54a'; ctx.fillRect(2.6 * u, 2.6 * u, 3, 3);
      ctx.restore();
    }
    function drawHUD(st, t) {
      if (layout === 'cine') return;
      const full = layout === 'full';
      const pad = 12 * hs;
      // portrait + bars
      const pr = (full ? 24 : 17) * hs, px = pad + pr, py = (full ? 16 : 10) * hs + pr;
      ctx.save();
      ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); const pg = ctx.createRadialGradient(px, py - pr * 0.5, 0, px, py, pr); pg.addColorStop(0, '#2c3770'); pg.addColorStop(1, '#0b0e22'); ctx.fillStyle = pg; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#c9a54a'; ctx.stroke();
      ctx.fillStyle = '#05060c'; ctx.beginPath(); ctx.ellipse(px, py + pr * 0.1, pr * 0.42, pr * 0.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = Y; ctx.fillRect(px - pr * 0.22, py, pr * 0.1, pr * 0.08); ctx.fillRect(px + pr * 0.12, py, pr * 0.1, pr * 0.08);
      ctx.beginPath(); ctx.arc(px + pr * 0.78, py + pr * 0.72, 9 * hs, 0, 7); ctx.fillStyle = Y; ctx.fill(); ctx.strokeStyle = '#121212'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = font(800, 9); ctx.fillStyle = '#121212'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('12', px + pr * 0.78, py + pr * 0.72 + 0.5);
      const bx = px + pr + 10 * hs, bw = (full ? 150 : 112) * hs;
      ctx.font = font(700, full ? 12 : 10, 'Cinzel'); ctx.fillStyle = '#F4ECD0'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText('Archiviste', bx, py - pr * 0.42);
      ctx.font = font(500, full ? 9 : 8); ctx.fillStyle = 'rgba(244,236,208,0.65)'; ctx.fillText(full ? 'Mage · Les Archives' : 'Mage', bx + (full ? 76 : 62) * hs, py - pr * 0.42);
      const hp = st.hp / script.maxHp;
      bar(bx, py - pr * 0.25, bw, (full ? 11 : 9) * hs, hp, '#ff6a52', '#a8231a', `${st.hp} / ${script.maxHp}`);
      bar(bx, py + pr * 0.32, bw * 0.86, (full ? 7 : 6) * hs, st.mana, '#5cb6ff', '#2453c6', '');
      if (full) {
        // buffs
        for (let i = 0; i < 2; i++) { const x = bx + i * 22 * hs, y = py + pr * 0.32 + 12 * hs; rr(x, y, 18 * hs, 18 * hs, 4 * hs); ctx.fillStyle = 'rgba(8,8,12,0.8)'; ctx.fill(); ctx.strokeStyle = i ? 'rgba(92,182,255,0.8)' : 'rgba(242,227,91,0.8)'; ctx.stroke(); icon(i ? 'shield' : 'nova', x + 9 * hs, y + 9 * hs, 9 * hs); }
        // quests
        const qy = py + pr + 50 * hs;
        ctx.textAlign = 'left'; ctx.font = font(700, 10, 'Cinzel'); ctx.fillStyle = '#F4ECD0'; ctx.fillText('Quêtes', pad, qy);
        ctx.font = font(500, 10); ctx.fillStyle = 'rgba(244,236,208,0.85)';
        const killed = st.enemies.filter((e) => e.dead && e.type === 'wraith').length;
        ctx.fillStyle = Y; ctx.fillRect(pad, qy + 9 * hs, 5 * hs, 5 * hs); ctx.fillStyle = 'rgba(244,236,208,0.85)'; ctx.fillText(`Purger la crypte  ${2 + killed}/5`, pad + 10 * hs, qy + 15 * hs);
        ctx.strokeStyle = 'rgba(244,236,208,0.6)'; ctx.strokeRect(pad, qy + 24 * hs, 5 * hs, 5 * hs); ctx.fillText('Retrouver le Grimoire des Échos', pad + 10 * hs, qy + 30 * hs);
      }
      // minimap + floor + orbs
      const ms = (full ? 92 : 66) * hs, mx = W - pad - ms, my = (full ? 16 : 10) * hs;
      minimap(mx, my, ms, st);
      ctx.textAlign = 'right'; ctx.font = font(700, full ? 10 : 8.5, 'Cinzel'); ctx.fillStyle = '#F4ECD0';
      ctx.fillText('Archives · Étage ' + (3 + room + (st.floor4 ? 1 : 0)), W - pad, my + ms + 14 * hs);
      if (full) {
        ctx.font = font(500, 9, 'JetBrains Mono'); ctx.fillStyle = 'rgba(244,236,208,0.7)'; ctx.fillText(`03:${String(42 + Math.floor(st.g)).padStart(2, '0')}`, W - pad, my + ms + 27 * hs);
        const ox = W - pad - 64 * hs, oy = my + ms + 36 * hs;
        rr(ox, oy, 64 * hs, 20 * hs, 10 * hs); ctx.fillStyle = 'rgba(8,8,12,0.78)'; ctx.fill(); ctx.strokeStyle = 'rgba(242,227,91,0.4)'; ctx.stroke();
        const og = ctx.createRadialGradient(ox + 10 * hs, oy + 8 * hs, 0, ox + 11 * hs, oy + 10 * hs, 7 * hs); og.addColorStop(0, '#fffbe0'); og.addColorStop(0.5, Y); og.addColorStop(1, '#8a6a2a');
        ctx.fillStyle = og; ctx.beginPath(); ctx.arc(ox + 11 * hs, oy + 10 * hs, 6.5 * hs, 0, 7); ctx.fill();
        ctx.font = font(800, 10); ctx.fillStyle = '#F4ECD0'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(st.orbes.toLocaleString('fr-FR'), ox + 22 * hs, oy + 10.5 * hs); ctx.textBaseline = 'alphabetic';
      }
      // elite bar
      const elite = st.enemies.find((e) => e.type === 'elite');
      if (elite && !elite.dead && elite.visible && st.g > 0.6) {
        const ew = (full ? 220 : 170) * hs, ex = W / 2 - ew / 2, ey = full ? H * 0.205 : 70 * hs;
        ctx.textAlign = 'center'; ctx.font = font(700, full ? 12 : 10, 'Cinzel'); ctx.fillStyle = '#ffcfb0'; ctx.fillText('Gardien des Archives', W / 2, ey - 6 * hs);
        bar(ex, ey, ew, (full ? 9 : 7) * hs, elite.hpNow / elite.hp, '#ff8a4d', '#a8301a', '');
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; for (let i = 1; i < 4; i++) ctx.fillRect(ex + (ew * i) / 4, ey + 1, 1, (full ? 9 : 7) * hs - 2);
      }
      // controls
      const sc = full ? 1 : 0.7;
      const ax = W - (full ? 64 : 48) * hs, ay = H - (full ? 92 : 50) * hs;
      const cdOf = (kind, period) => { let last = -9; for (const c of script.casts) if (c.t <= st.g && (kind === 'nova' ? c.nova : !c.nova)) last = c.t; const k = (st.g - last) / period; return k >= 1 ? 0 : 1 - k; };
      const novaCd = cdOf('nova', 8);
      skillBtn(ax, ay, 36 * hs * sc, 'staff', 0, '', false);
      skillBtn(ax - 76 * hs * sc, ay + 6 * hs * sc, 21 * hs * sc, 'flame', (0.5 + 0.5 * Math.sin(st.g * 0.7)) * 0.6, `${Math.ceil(3 * (0.5 + 0.5 * Math.sin(st.g * 0.7)) * 0.6)}`, false);
      skillBtn(ax - 62 * hs * sc, ay - 54 * hs * sc, 21 * hs * sc, 'shield', 0, '', false);
      skillBtn(ax - 10 * hs * sc, ay - 78 * hs * sc, 21 * hs * sc, 'dash', 0.35, '2', false);
      skillBtn(ax - 104 * hs * sc, ay - 52 * hs * sc, 24 * hs * sc, 'nova', novaCd, `${Math.ceil(novaCd * 8)}`, novaCd === 0);
      if (full) {
        // potion + joystick
        skillBtn(pad + 26 * hs, H - 190 * hs, 18 * hs, 'potion', 0, '', false);
        ctx.font = font(800, 9); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('×3', pad + 40 * hs, H - 176 * hs);
        const jx = pad + 58 * hs, jy = H - 96 * hs;
        ctx.beginPath(); ctx.arc(jx, jy, 46 * hs, 0, 7); ctx.fillStyle = 'rgba(8,8,12,0.35)'; ctx.fill(); ctx.strokeStyle = 'rgba(244,236,208,0.25)'; ctx.lineWidth = 2; ctx.stroke();
        const ka = st.g * 0.8, kr = st.g < script.stopCasting ? 14 * hs : 0;
        ctx.beginPath(); ctx.arc(jx + Math.cos(ka) * kr, jy + Math.sin(ka) * kr * 0.6, 20 * hs, 0, 7); ctx.fillStyle = 'rgba(244,236,208,0.28)'; ctx.fill(); ctx.strokeStyle = 'rgba(244,236,208,0.5)'; ctx.stroke();
      }
      // xp bar
      ctx.fillStyle = 'rgba(8,8,12,0.8)'; ctx.fillRect(0, H - 4 * hs, W, 4 * hs);
      ctx.fillStyle = Y; ctx.fillRect(0, H - 4 * hs, W * st.xp, 4 * hs);
      ctx.restore();
    }
    function drawDamageNumbers(st) {
      for (const im of st.impacts) {
        const k = (st.g - im.ti) / 0.95; if (k < 0 || k > 1) continue;
        const tgt = st.enemies[im.target];
        const [x, y] = S(tgt.px, tgt.py, tgt.type === 'elite' ? 110 : 64);
        const dx = (hash(im.t * 10, 5) - 0.5) * 30 * cam.z;
        const s = im.crit ? 1.45 : 1; const pop = k < 0.15 ? 1 + (1 - k / 0.15) * 0.5 : 1;
        ctx.save(); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
        ctx.translate(x + dx, y - easeOut(k) * 34 * cam.z); ctx.scale(s * pop, s * pop);
        ctx.font = `900 ${15 * hs}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        const txt = String(im.dmg);
        ctx.strokeText(txt, 0, 0); ctx.fillStyle = im.crit ? Y : '#FFFFFF'; ctx.fillText(txt, 0, 0);
        if (im.crit) { ctx.font = `900 ${7 * hs}px Inter, sans-serif`; ctx.strokeText('CRITIQUE', 0, -14 * hs); ctx.fillStyle = '#ffb35a'; ctx.fillText('CRITIQUE', 0, -14 * hs); }
        ctx.restore();
      }
      for (const h of script.hits) {
        const k = (st.g - h.t) / 0.9; if (k < 0 || k > 1) continue;
        const [x, y] = S(P0.x, P0.y, 92);
        ctx.save(); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; ctx.translate(x + (hash(h.t, 2) - 0.5) * 30, y - easeOut(k) * 30);
        ctx.font = `900 ${14 * hs}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.strokeText(`-${h.dmg}`, 0, 0); ctx.fillStyle = '#ff5a4a'; ctx.fillText(`-${h.dmg}`, 0, 0); ctx.restore();
      }
      // combo
      const recent = st.impacts.filter((im) => im.ti <= st.g && st.g - im.ti < 2.2).length;
      if (recent >= 2 && layout === 'full') {
        ctx.save(); ctx.textAlign = 'right'; ctx.font = `900 ${30 * hs}px Inter, sans-serif`; ctx.fillStyle = Y; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 4;
        ctx.strokeText(`×${recent + 3}`, W - 14 * hs, H * 0.42); ctx.fillText(`×${recent + 3}`, W - 14 * hs, H * 0.42);
        ctx.font = font(800, 9); ctx.fillStyle = '#F4ECD0'; ctx.fillText('COMBO', W - 14 * hs, H * 0.42 + 13 * hs); ctx.restore();
      }
    }
    function drawLoot(st) {
      if (!script.lootAt || st.g < script.lootAt) return;
      const k = clamp((st.g - script.lootAt) / 0.5, 0, 1);
      const e = st.enemies[2];
      const [x, y] = S(e.px, e.py, 0);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const lyMin = (layout === 'panel' ? 100 : 150) * hs;
      const bh = Math.min(170 * cam.z, y - lyMin - 12 * hs) * easeOut(k);
      const g = ctx.createLinearGradient(0, y, 0, y - bh); g.addColorStop(0, 'rgba(242,227,91,0.85)'); g.addColorStop(1, 'rgba(242,227,91,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 7 * cam.z, y - bh, 14 * cam.z, bh);
      ctx.globalCompositeOperation = 'source-over';
      // book on the ground
      ctx.fillStyle = '#3a1d14'; ctx.fillRect(x - 9 * cam.z, y - 6 * cam.z, 18 * cam.z, 8 * cam.z); ctx.fillStyle = Y; ctx.fillRect(x - 8 * cam.z, y - 6 * cam.z, 16 * cam.z, 2 * cam.z);
      // label
      ctx.globalAlpha = k;
      const [lootName, lootTier] = LOOT[room % LOOT.length];
      ctx.font = font(700, 11, 'Cinzel'); const tw = ctx.measureText(lootName).width;
      const lx = x - tw / 2 - 10 * hs, ly = y - bh - 12 * hs;
      rr(lx, ly - 30 * hs, tw + 20 * hs, 36 * hs, 6 * hs); ctx.fillStyle = 'rgba(10,9,8,0.86)'; ctx.fill(); ctx.strokeStyle = Y; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillStyle = Y; ctx.fillText(lootName, x, ly - 13 * hs);
      ctx.font = font(700, 8.5); ctx.fillStyle = '#ffcf7a'; ctx.fillText(lootTier, x, ly - 1 * hs);
      ctx.restore();
    }
    function banner(text, sub, k, y) {
      if (k <= 0 || k >= 1) return;
      const a = k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1;
      ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
      ctx.font = font(700, layout === 'full' ? 22 : 17, 'Cinzel'); ctx.fillStyle = '#F4ECD0'; ctx.shadowColor = 'rgba(242,227,91,0.7)'; ctx.shadowBlur = 14;
      const sp = (1 - easeOut(k * 3)) * 8;
      ctx.fillText(text.split('').join(String.fromCharCode(8202).repeat(1 + Math.round(sp))), W / 2, y);
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(242,227,91,0.7)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(W / 2 - 120 * hs, y + 10 * hs); ctx.lineTo(W / 2 + 120 * hs, y + 10 * hs); ctx.stroke();
      if (sub) { ctx.font = font(600, 10); ctx.fillStyle = 'rgba(244,236,208,0.8)'; ctx.fillText(sub, W / 2, y + 26 * hs); }
      ctx.restore();
    }

    // ---------- frame ----------
    function draw(tAbs) {
      let tReal = tAbs;
      if (script.cycle) { room = Math.floor(tAbs / script.cycle); tReal = tAbs - room * script.cycle; }
      const g = script.gameTime(tReal);
      const paused = script.paused(tReal);
      const st = simulate(script, g);
      st_cache = st;
      st.xp = 0.58 + Math.min(0.3, st.impacts.filter((i) => i.ti <= g).length * 0.03) + (script.floorAt && g > script.floorAt ? 0.1 : 0);
      st.orbes = 1240 + 150 * room + (script.lootAt && g > script.lootAt ? 150 : 0);
      st.floor4 = !!(script.floorAt && g > script.floorAt + 0.4);
      const t = g; // ambient time follows game time (freezes on pause)
      // camera
      const shake = (() => { let s = 0; for (const h of script.hits) { const k = (g - h.t) / 0.25; if (k > 0 && k < 1) s = Math.max(s, (1 - k) * 5); } for (const c of script.casts) if (c.nova) { const k = (g - c.t - 0.2) / 0.4; if (k > 0 && k < 1) s = Math.max(s, (1 - k) * 7); } return s; })();
      const [pxs, pys] = [(P0.x - P0.y) * TW / 2, (P0.x + P0.y) * TH / 2 - 40];
      cam.x = pxs + Math.sin(g * 1.3) * (layout === 'cine' ? 14 : 2) + (hash(Math.floor(g * 40), 1) - 0.5) * shake;
      cam.y = pys + (layout === 'cine' ? -10 + Math.cos(g * 0.9) * 6 : 0) + (hash(Math.floor(g * 40), 2) - 0.5) * shake;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.filter = 'none';
      ctx.fillStyle = '#07060a'; ctx.fillRect(0, 0, W, H);
      drawFloor();
      drawWalls(t);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawDebris();
      drawRune(t, st);
      // sorted sprites
      const sprites = [];
      TORCHES.forEach((tc, i) => sprites.push({ d: -1, f: () => drawTorch(tc, i, t) }));
      sprites.push({ d: 0.9 + 9.2, f: () => drawPillar(0.9, 9.2, 120) });
      sprites.push({ d: 9.3 + 1.0, f: () => drawPillar(9.3, 1.0, 130) });
      sprites.push({ d: 9 + 8.4, f: () => drawChest(9, 8.4, t) });
      sprites.push({ d: 0.9 + 4.6, f: () => drawCandles(0.7, 4.6, t) });
      let bookPos = null;
      sprites.push({ d: P0.x + P0.y, f: () => { bookPos = drawPlayer(st, t); } });
      for (const en of st.enemies) if (en.visible) sprites.push({ d: en.px + en.py, f: () => (en.type === 'elite' ? drawElite(en, t, st) : drawWraith(en, t, st)) });
      sprites.sort((a, b) => a.d - b.d).forEach((s) => s.f());
      applyLighting(st, t);
      ctx.globalCompositeOperation = 'lighter';
      drawBolts(st); drawImpacts(st); drawDeathDust(st); drawEmbers(t); if (bookPos) drawGrimoireSparks(t, bookPos);
      ctx.globalCompositeOperation = 'source-over';
      drawLoot(st);
      // vignette + grade
      const vg = ctx.createRadialGradient(W / 2, H * 0.52, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.75)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      const hurt = Math.max(0, 1 - (g - st.lastHurt) / 0.4);
      if (hurt > 0 || st.hp < script.maxHp * 0.3) {
        const a = Math.max(hurt * 0.55, st.hp < script.maxHp * 0.3 ? 0.25 + 0.15 * Math.sin(g * 6) : 0);
        const rg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
        rg.addColorStop(0, 'rgba(160,20,10,0)'); rg.addColorStop(1, `rgba(160,20,10,${a})`); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
      }
      ctx.save(); ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay';
      const go = Math.floor(tReal * 24);
      for (let gx = -(hash(go, 1) * 256); gx < W; gx += 256) for (let gy = -(hash(go, 2) * 256); gy < H; gy += 256) ctx.drawImage(grain, gx, gy);
      ctx.restore();
      drawDamageNumbers(st);
      drawHUD(st, t);
      if (script.floorAt && !script.cycle) banner('ÉTAGE ' + (4 + room) + ' DÉBLOQUÉ', 'Les Archives s’enfoncent plus profond', (g - script.floorAt) / 2.4, layout === 'full' ? H * 0.3 : H * 0.36);
      // game over
      if (g > script.gameOver) {
        const k = clamp((g - script.gameOver) / 0.9, 0, 1);
        tmp.getContext('2d').clearRect(0, 0, tmp.width, tmp.height);
        tmp.getContext('2d').drawImage(canvas, 0, 0);
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `grayscale(${k}) brightness(${1 - 0.55 * k})`; ctx.drawImage(tmp, 0, 0); ctx.filter = 'none'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const rg = ctx.createLinearGradient(0, H * 0.35, 0, H * 0.65); rg.addColorStop(0, 'rgba(60,0,0,0)'); rg.addColorStop(0.5, `rgba(70,6,4,${0.75 * k})`); rg.addColorStop(1, 'rgba(60,0,0,0)');
        ctx.fillStyle = rg; ctx.fillRect(0, H * 0.35, W, H * 0.3);
        ctx.save(); ctx.globalAlpha = ease((g - script.gameOver - 0.2) / 0.6); ctx.textAlign = 'center';
        ctx.font = font(700, 26, 'Cinzel'); ctx.fillStyle = '#e8d8c0'; ctx.shadowColor = 'rgba(200,30,20,0.9)'; ctx.shadowBlur = 18;
        ctx.fillText('VOUS ÊTES TOMBÉ', W / 2, H * 0.49); ctx.shadowBlur = 0;
        ctx.font = font(600, 10); ctx.fillStyle = 'rgba(232,216,192,0.8)'; ctx.fillText('Étage 3 · progression perdue', W / 2, H * 0.49 + 22 * hs);
        ctx.restore();
      }
      // live script: fade through black between rooms
      if (script.cycle) {
        const C = script.cycle;
        const f = Math.max(ease((tReal - (C - 0.45)) / 0.45), 1 - ease(tReal / 0.5));
        if (f > 0) { ctx.fillStyle = `rgba(4,4,6,${f})`; ctx.fillRect(0, 0, W, H); }
      }
      // pause
      if (paused) {
        const [a, b] = script.pauseRange; const k = clamp((tReal - a) / 0.25, 0, 1) * clamp((b - tReal) / 0.2, 0, 1);
        ctx.fillStyle = `rgba(6,6,10,${0.5 * k})`; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.globalAlpha = k;
        const bw = 196 * hs, bh = 52 * hs, bx = W / 2 - bw / 2, by = H * 0.44 - bh / 2;
        rr(bx, by, bw, bh, 12 * hs); ctx.fillStyle = 'rgba(12,11,10,0.92)'; ctx.fill(); ctx.strokeStyle = 'rgba(242,227,91,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = Y; ctx.fillRect(bx + 18 * hs, by + 16 * hs, 5 * hs, 20 * hs); ctx.fillRect(bx + 27 * hs, by + 16 * hs, 5 * hs, 20 * hs);
        ctx.textAlign = 'left'; ctx.font = font(700, 13, 'Cinzel'); ctx.fillStyle = '#F4ECD0'; ctx.fillText('En pause', bx + 44 * hs, by + 24 * hs);
        ctx.font = font(500, 9.5); ctx.fillStyle = 'rgba(244,236,208,0.75)'; ctx.fillText('Message reçu · partie sauvegardée', bx + 44 * hs, by + 39 * hs);
        ctx.restore();
      }
    }
    return { draw };
  }
  window.GrimoireGame = { create };
})();
