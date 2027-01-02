// 움직이는 지도: 바람개비, 흩날리는 꽃잎, 분수, 기차와 건널목, 걸어 다니는 사람, 흔들리는 나무
const Live = {
  TREES: new Set(['cherry', 'zelkova', 'redpine', 'fir', 'willow', 'camellia', 'reed']),
  cfg(F) { return F.map.live || {}; },
  enter(F) { const c = this.cfg(F); this.train = c.train ? { x: F.map.w * T + 400, v: 0, st: 'wait', t: 6 } : null; this.gate = 0; },
  // 바람개비 한 개: 가운데 (x, y), 반지름 r
  pin(g, x, y, r, cols, a) {
    g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = 'round'; g.lineWidth = Math.max(.8, r * .07); g.strokeStyle = '#5a4450';
    for (let i = 0; i < 4; i++) { const c = cols[i % cols.length]; g.rotate(Math.PI / 2); g.fillStyle = c[0]; g.beginPath(); g.moveTo(0, 0); g.lineTo(r, 0); g.quadraticCurveTo(r * .78, r * .5, r * .42, r * .5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = c[1]; g.beginPath(); g.moveTo(0, 0); g.lineTo(r * .42, r * .5); g.quadraticCurveTo(r * .1, r * .42, 0, 0); g.fill(); g.stroke(); }
    g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(0, 0, r * .13, 0, 7); g.fill(); g.stroke(); g.restore();
  },
  spins(g, key, x, y, w, h, F, seed) { const L = DATA.layers.spin?.[key]; if (!L) return; const wind = 2.2 + Math.sin(F.t * .23 + seed) * .9; L.forEach(([fx, fy, fr, cols], i) => this.pin(g, x + fx * w, y + fy * h, fr * w, cols, (F.t * wind + i * 1.3 + seed) * (i % 2 ? -1 : 1))); },
  big(g, q, x, y, w, h, F) {
    this.spins(g, 'big_' + q.img, x, y, w, h, F, q.x);
    if (q.img === 'fountain') { const cx = x + w / 2, top = y + h * .16, t = F.t; g.fillStyle = '#eaf8ffcc'; for (let i = 0; i < 16; i++) { const u = ((t * .9 + i / 16) % 1), s = (i % 2 ? 1 : -1) * (.1 + (i % 5) * .035); const px = cx + s * w * u, py = top - Math.sin(u * Math.PI) * h * .14 + u * h * .42; g.globalAlpha = .9 * (1 - u * .5); g.beginPath(); g.arc(px, py, 1.6 + (i % 3) * .5, 0, 7); g.fill(); } g.strokeStyle = '#ffffffaa'; g.lineWidth = 1.4; for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; g.globalAlpha = (1 - u) * .8; g.beginPath(); g.ellipse(cx, y + h * .66, w * (.1 + u * .26), h * (.03 + u * .07), 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  },
  deco(g, d, x, y, w, h, F) {
    this.spins(g, 'o_' + d.n, x, y, w, h, F, d.x * 1.7);
    if (d.n === 'crossing' && this.gate) { const on = ((F.t * 2.4) | 0) % 2; [[.205, .415], [.833, .415]].forEach(([a, b], i) => { if ((i === 0) !== !!on) return; const X = x + a * w, Y = y + b * h, q = g.createRadialGradient(X, Y, 1, X, Y, w * .32); q.addColorStop(0, '#ff5a3cff'); q.addColorStop(.35, '#ff3a2a99'); q.addColorStop(1, '#ff3a2a00'); g.fillStyle = q; g.fillRect(X - w * .4, Y - w * .4, w * .8, w * .8); }); }
  },
  tree(g, d, i, x, y, w, h, t) { if (!this.TREES.has(d.n)) { g.drawImage(i, x - w / 2, y - h, w, h); return; } const a = Math.sin(t * 1.1 + d.x * .9 + d.y * .6) * .014 + Math.sin(t * 2.3 + d.x) * .006; g.save(); g.translate(x, y); g.transform(1, 0, -a * 2.2, 1, 0, 0); g.drawImage(i, -w / 2, -h, w, h); g.restore(); },
  // 기차: 오른쪽에서 들어와 역에 섰다가 왼쪽으로 나간다
  update(F, dt) {
    const tr = this.train, c = this.cfg(F); if (tr) {
      const W = DATA.layers.size.train.w, stop = c.train.stop * T - (W - 640) / 2, [c0, c1] = c.train.cross, L = c0 * T - 30, R = (c1 + 1) * T + 30, p = F.p, on = p && p.y >= c.train.y && p.y <= c.train.y + 1 && p.x >= c0 && p.x <= c1;
      if (tr.st === 'wait') { tr.t -= dt; if (tr.t <= 0 && !F.busy) { tr.st = 'in'; tr.x = F.map.w * T + 60; tr.v = 300; } }
      else if (tr.st === 'in') { const d = tr.x - stop; tr.v = Math.max(40, Math.min(300, d * 1.1)); if (on && tr.x > R && tr.x < R + 500) tr.v = Math.min(tr.v, Math.max(0, (tr.x - R - 40) * 2)); tr.x -= tr.v * dt; if (d < 2) { tr.x = stop; tr.st = 'stop'; tr.t = c.train.dwell || 7; } }
      else if (tr.st === 'stop') { tr.t -= dt; if (tr.t <= 0) { tr.st = 'out'; tr.v = 20; } }
      else { tr.v = Math.min(320, tr.v + 160 * dt); tr.x -= tr.v * dt; if (tr.x < -W - 80) { tr.st = 'wait'; tr.t = c.train.every || 28; } }
      const mv = tr.st === 'in' || tr.st === 'out'; this.gate = mv && tr.x < R + 420 && tr.x + W > L - 60 ? 1 : 0; this.shut = mv && tr.x < R + 150 && tr.x + W > L ? 1 : 0;
    }
    if (!F.busy && !Battle.on) for (const e of F.ents) if (e.roam) this.roam(F, e, dt);
  },
  blocks(F, x, y) { const c = this.cfg(F).train; return !!(c && this.shut && !window.BOT && y >= c.y && y <= c.y + 1 && x >= c.cross[0] && x <= c.cross[1]); },
  roam(F, e, dt) {
    if (e.hx == null) { e.hx = e.x; e.hy = e.y; e.wt = 1 + rnd() * 3; }
    if (e.mv) { const sp = 1.5 * T * dt, tx = e.x * T, ty = e.y * T, dx = tx - e.px, dy = ty - e.py; if (Math.abs(dx) + Math.abs(dy) <= sp) { e.px = tx; e.py = ty; e.mv = 0; } else { e.px += Math.sign(dx) * sp; e.py += Math.sign(dy) * sp; } return; }
    const p = F.p; if (Math.abs(p.x - e.x) + Math.abs(p.y - e.y) <= 2) return; e.wt -= dt; if (e.wt > 0) return; e.wt = 1.4 + rnd() * 4.5; const d = DIRS[(rnd() * 4) | 0], [a, b] = VEC[d], x = e.x + a, y = e.y + b; e.face = d;
    if (Math.abs(x - e.hx) > e.roam || Math.abs(y - e.hy) > e.roam || !'.,'.includes(F.tile(x, y)) || F.blocked(x, y) || F.monAt(x, y) || (p.x === x && p.y === y) || (p.mv && Math.abs(p.x - x) + Math.abs(p.y - y) <= 1) || F.map.warps.some((w) => w.cells.some(([i, j]) => Math.abs(i - x) + Math.abs(j - y) <= 1))) return;
    e.x = x; e.y = y; e.mv = 1; e.foot = (e.foot || 0) + 1;
  },
  layer(F, L, g) { const tr = this.train; if (!tr || tr.st === 'wait') return; const c = this.cfg(F).train, i = img(U('img/o_train.webp')); if (!i.width) return; const w = DATA.layers.size.train.w, h = w * i.height / i.width, y = (c.y + 2) * T - 8, bob = tr.v > 5 ? Math.sin(F.t * 22) * .6 : 0; L.push([y - 20, () => { g.fillStyle = '#1a241c40'; g.fillRect(tr.x + 6, y - 6, w - 12, 8); g.drawImage(i, tr.x, y - h + bob, w, h); }]); },
  // 물결: 물 칸 위로 반짝이는 물결 무늬 두 겹이 서로 다른 쪽으로 천천히 흐른다(그림은 한 장, 움직임은 코드)
  ripTile() { if (this._rip) return this._rip; const c = document.createElement('canvas'), n = 256; c.width = c.height = n; const g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineCap = 'round'; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) { const x = r() * n, y = r() * n, w = 14 + r() * 26, b = 2 + r() * 4; g.lineWidth = 1.2 + r() * 1.6; g.globalAlpha = .35 + r() * .55; for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + w / 2, y + oy - b, x + ox + w, y + oy); g.stroke(); } } return (this._rip = c); },
  waterMask(F) { const k = F.map.id; if (this._wm?.k === k) return this._wm.c; const c = document.createElement('canvas'), q = 4, m = F.map; c.width = m.w * T / q; c.height = m.h * T / q; const g = c.getContext('2d'); let any = 0; g.fillStyle = '#fff'; g.filter = 'blur(2px)'; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const t = F.tile(x, y); if (t === 'W' || t === 'w') { any = 1; g.fillRect(x * T / q + 1, y * T / q + 1, T / q - 2, T / q - 2); } } this._wm = { k, c: any ? c : null }; return this._wm.c; },
  waterFx(F, g, cx, cy, vw, vh) {
    const M = this.waterMask(F); if (!M || OPT.fx === 0) return; let see = 0; for (let y = Math.max(0, (cy / T) | 0); y < Math.min(F.map.h, (cy + vh) / T + 1) && !see; y++) for (let x = Math.max(0, (cx / T) | 0); x < Math.min(F.map.w, (cx + vw) / T + 1); x++) { const q = F.grid[y][x]; if (q === 'W' || q === 'w') { see = 1; break; } } if (!see) return; const w = Math.ceil(vw / 2), h = Math.ceil(vh / 2); let c = this._wv; if (!c || c.width !== w || c.height !== h) { c = this._wv = document.createElement('canvas'); c.width = w; c.height = h; } const x = c.getContext('2d'), R = this.ripTile(), t = F.t, sea = kindOf(F.map.id) === 'coast';
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); for (const [sp, sy, a, ph] of [[9, 3, 1, 0], [-6, 5, .7, 97]]) { const ox = ((cx + t * sp + ph) % 256 + 256) % 256, oy = ((cy + t * sy + Math.sin(t * .6 + ph) * (sea ? 7 : 3) + ph) % 256 + 256) % 256; x.globalAlpha = a; for (let j = -oy / 2; j < h; j += 128) for (let i = -ox / 2; i < w; i += 128) x.drawImage(R, i, j, 128, 128); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(M, cx / 4, cy / 4, vw / 4, vh / 4, 0, 0, w, h); g.save(); g.globalAlpha = isNight() ? .16 : sea ? .5 : .34; g.drawImage(c, cx, cy, vw, vh); g.restore();
  },
  // 지도마다 다른 움직임: 숲은 떨어지는 잎과 빛, 늪은 물안개(되살린 뒤에는 반짝임), 들판은 억새 씨, 바닷가는 물거품. 실제 동물은 그리지 않는다
  amb(F, g, cx, cy, vw, vh) {
    const id = kindOf(F.map.id), t = F.t; if (!Sky.outdoor(F.map.id) || id === 'town' || F.map.id === 'busan' || F.map.id === 'ulsan' || F.map.id === 'gyeongju' || F.map.id === 'daegu' || F.map.id === 'daejeon' || F.map.id === 'sejong' || (window.NSPEC && NSPEC.some((r) => r.town[0] === F.map.id))) return; const wx = Sky.now(F.map.id).k, wet = wx === 'rain' || wx === 'heavy' || wx === 'snow', W = vw + 80, H = vh + 80, md = (v, m) => ((v % m) + m) % m;
    const bird = (x, y, s, col, a) => { const f = Math.sin(t * 7 + x * .01) * s * .55; g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = Math.max(1.4, s * .16); g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s, y - f); g.quadraticCurveTo(x - s * .4, y - s * .35 - f * .3, x, y); g.quadraticCurveTo(x + s * .4, y - s * .35 - f * .3, x + s, y - f); g.stroke(); };
    g.save();
    if (id === 'forest' && !wet) { for (let i = 0; i < 14; i++) { const s = i * 71.7, x = cx - 40 + md(s * 5.1 + Math.sin(t * .7 + i) * 30 + t * (6 + i % 4 * 3), W), y = cy - 40 + md(s * 3.3 + t * (14 + i % 5 * 5), H), r = t * (1 + i % 3 * .4) + i; g.save(); g.translate(x, y); g.rotate(r); g.scale(1, .5 + Math.sin(r * 1.6) * .4); g.globalAlpha = .8; g.fillStyle = ['#8fbf5a', '#c9b24e', '#6fa24c'][i % 3]; g.beginPath(); g.ellipse(0, 0, 4.6, 2.2, 0, 0, 7); g.fill(); g.restore(); }
      if (!isNight()) for (let i = 0; i < 9; i++) { const x = cx + md(i * 173.3 + Math.sin(t * .23 + i) * 40, vw), y = cy + md(i * 97.1 + Math.cos(t * .19 + i * 2) * 30, vh); g.globalAlpha = .1 + .1 * Math.sin(t * .9 + i * 1.7); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(x, y, 9 + (i % 3) * 4, 0, 7); g.fill(); } }
    if (id === 'wetland') { const fog = S.flags.wetland_restored ? .05 : .09; g.fillStyle = '#eef6f4'; for (let i = 0; i < 7; i++) { const x = cx - 200 + md(i * 263.1 + t * (5 + i % 3 * 2), vw + 400), y = cy + md(i * 131.7, vh) + Math.sin(t * .2 + i) * 10; g.globalAlpha = fog + .03 * Math.sin(t * .4 + i); g.beginPath(); g.ellipse(x, y, 170 + (i % 3) * 50, 26 + (i % 2) * 10, 0, 0, 7); g.fill(); }
      if (S.flags.wetland_restored && !isNight()) for (let i = 0; i < 16; i++) { const x = cx + md(i * 197.3 + Math.sin(i * 3.1) * 60, vw), y = cy + md(i * 113.9, vh), k = Math.sin(t * 2.2 + i * 1.9); if (k < .2) continue; g.globalAlpha = (k - .2) * .9; g.fillStyle = '#fffbe0'; g.beginPath(); g.ellipse(x, y, 5 * k, 1.2, 0, 0, 7); g.ellipse(x, y, 1.2, 5 * k, 0, 0, 7); g.fill(); } }
    if (id === 'field' && !wet) for (let i = 0; i < 18; i++) { const s = i * 83.9, x = cx - 40 + md(s * 6.1 + t * (30 + i % 5 * 8), W), y = cy - 40 + md(s * 2.9 + Math.sin(t * .8 + i) * 24 + t * 4, H); g.globalAlpha = .75; g.fillStyle = '#fff8e4'; g.beginPath(); g.arc(x, y, 1.6 + (i % 3) * .5, 0, 7); g.fill(); g.strokeStyle = '#fff8e4aa'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y - 2 + Math.sin(t * 2 + i) * 1.5); g.stroke(); }
    if (['coast', 'igidae', 'gampo', 'dokdo', 'sinduri', 'daejeong', 'baengnyeong', 'ganghwa', 'sea_s', 'sea_j', 'sea_e', 'sea_w'].includes(id)) {
      g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.lineCap = 'round'; const x0 = Math.max(0, (cx / T) | 0), x1 = Math.min(F.map.w, (cx + vw) / T + 1), y0 = Math.max(1, (cy / T) | 0), y1 = Math.min(F.map.h, (cy + vh) / T + 1);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = F.tile(x, y); if (c !== 'W' && c !== 'w') continue; const up = F.tile(x, y - 1), dn = y + 1 >= F.map.h ? null : F.tile(x, y + 1), e = up !== 'W' && up !== 'w' ? 0 : dn !== 'W' && dn !== 'w' && dn != null ? 1 : -1; if (e < 0) continue; const ph = Math.sin(t * 1.1 + x * .9), yy = e ? (y + 1) * T - 5 - ph * 4 : y * T + 5 + ph * 4; g.globalAlpha = .35 + .3 * (ph * .5 + .5); g.beginPath(); g.moveTo(x * T + 2, yy); g.quadraticCurveTo(x * T + 24, yy + (e ? -5 : 5), x * T + 46, yy); g.stroke(); } }
    g.restore();
  },
  // 화면 위로 흩날리는 꽃잎
  over(F, g, cx, cy, vw, vh) {
    this.amb(F, g, cx, cy, vw, vh);
    if (!this.cfg(F).petals || !Sky.outdoor(F.map.id) || seasonNow() !== '봄') return; const t = F.t, n = 26, wx = Sky.now(F.map.id).k; if (wx === 'rain' || wx === 'heavy' || wx === 'snow') return;
    for (let i = 0; i < n; i++) { const s = i * 97.13, x = cx - 30 + ((s * 7.3 + t * (16 + (i % 5) * 5) + Math.sin(t * .8 + i) * 26) % (vw + 60) + vw + 60) % (vw + 60), y = cy - 30 + ((s * 3.7 + t * (20 + (i % 4) * 7)) % (vh + 60)), r = t * (1.2 + (i % 3) * .5) + i; g.save(); g.translate(x, y); g.rotate(r); g.scale(1, .55 + Math.sin(r * 1.7) * .35); g.fillStyle = i % 3 ? '#fbd0dc' : '#f7b3c6'; g.globalAlpha = .88; g.beginPath(); g.ellipse(0, 0, 4.2, 2.6, 0, 0, 7); g.fill(); g.restore(); }
  },
};
