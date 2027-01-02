// 물길과 일을 마친 뒤의 모습(사용자 2027-01-02 21:02)
// 물꼬를 열면 논에 물이 그쪽부터 번지며 차고, 닫으면 아래 물길이 마른다. 그림은 모두 지피티(o_sluice, o_ditch, u_paddywater, o_…_ok)
{ const W = { janggun: { fields: [[2, 2, 8, 4, 9, 3, 0], [12, 2, 8, 4, 12, 3, 1.2], [2, 8, 8, 5, 9, 8, 1.2], [12, 8, 8, 5, 13, 8, 2], [22, 2, 8, 4, 22, 3, 2.2], [22, 8, 5, 5, 22, 9, 2.8], [12, 15, 8, 5, 13, 15, 2.8]],
      level: () => (F('set_gate1') || F('badge_sj') ? 1 : 0), ditch: [[26, 15, () => F('set_gate2') || F('badge_sj')], [25, 20, () => !(F('set_gate3') || F('badge_sj'))]],
      open: (id) => ({ gate1: F('set_gate1') || F('badge_sj'), gate2: F('set_gate2') || F('badge_sj'), gate3: !(F('set_gate3') || F('badge_sj')) }[id]) },
    yeoju: { fields: [[19, 10, 7, 3, 20, 10, 0], [11, 16, 9, 2, 19, 16, .3], [11, 21, 9, 2, 13, 21, .3]], level: (i) => lv()[i], ditch: [[19, 15, () => lv()[1] > 0], [13, 20, () => lv()[2] > 0], [13, 24, () => hot('gga4')]], open: (id) => hot(id) } };
  const lv = () => ([1, 2, 3, 4].every((i) => F('ok_gga' + i)) || F('badge_gg') ? [1, 1, 1] : S?.nz?.gga || [0, 0, 0]);
  const run = {}, when = {}; let was = '', lastId = null, seen = null; const hot = (id) => (when[id] || 0) > Field.t;
  const see = () => { const k = lv().join(); if (k !== was) { if (was && lastId) when[lastId] = Field.t + 2.6; was = k; } };
  const tk = Story.talk; Story.talk = async function (e) { if (/^gga\d$/.test(e?.id || '')) lastId = e.id; return tk.call(this, e); };
  const fx = Live.waterFx; Live.waterFx = function (Fd, g, cx, cy, vw, vh) {
    fx.call(this, Fd, g, cx, cy, vw, vh); const id = Fd.map.id, c = W[id]; if (!c) return; see(); const t = Fd.t, dt = Math.min(.1, Math.max(0, t - (run._t ?? t))); run._t = t; const wat = img(U('img/u_paddywater.webp')), fresh = seen !== S || run._m !== id; seen = S; run._m = id;
    for (const [x, y, ok] of c.ditch) { const k = id + x + ',' + y, v = ok() ? 1 : 0; run[k] = fresh ? v : Math.max(0, Math.min(1, (run[k] ?? v) + (v ? dt : -dt) / 1.4)); const X = x * T - 3, Y = y * T - 1; for (const [n, a] of [['dry', 1], ['wet', run[k]]]) { const i = img(U(`img/o_ditch_${n}.webp`)); if (i.width && a > .01) { g.globalAlpha = a; g.drawImage(i, X, Y, T + 6, T + 2); } } g.globalAlpha = 1; }
    c.fields.forEach(([x, y, w, h, sx, sy, late], i) => { const k = id + 'f' + i, v = c.level(i) || 0, r = run[k] ||= { p: v ? 1 : 0, a: v, wait: 0 }; if (fresh) { r.p = v ? 1 : 0; r.a = v; }
      if (v && r.p < 1) { if (r.wait < late) r.wait += dt; else r.p = Math.min(1, r.p + dt / 4); } else if (!v) { r.wait = 0; r.p = Math.max(0, r.p - dt / 2.5); } if (v) r.a += Math.sign(v - r.a) * Math.min(Math.abs(v - r.a), dt); if (r.p <= 0 || !wat.width) return;
      const X = x * T, Y = y * T, ww = w * T, hh = h * T; if (X > cx + vw || X + ww < cx || Y > cy + vh || Y + hh < cy) return; const R = Math.hypot(ww, hh) * r.p * 1.05; g.save(); g.beginPath(); g.roundRect(X + 4, Y + 4, ww - 8, hh - 8, 8); g.clip(); if (r.p < 1) { g.beginPath(); for (let a = 0; a <= 40; a++) { const q = a / 40 * Math.PI * 2, z = R * (1 + Math.sin(q * 5 + t * 1.5) * .04); g.lineTo((sx + .5) * T + Math.cos(q) * z, (sy + .2) * T + Math.sin(q) * z); } g.clip(); }
      g.globalAlpha = Math.min(.8, .4 + r.a * .16); const pt = run._pt ||= g.createPattern(wat, 'repeat'), ox = Math.sin(t * .25) * 6; pt.setTransform(new DOMMatrix([.5, 0, 0, .5, X + ox, Y])); g.fillStyle = pt; g.fillRect(X, Y, ww, hh);
      g.globalAlpha = .7; g.strokeStyle = '#e9fbff'; g.lineWidth = 1.6; for (let a = 0; a < w * h / 5; a++) { const q = (t * .35 + a * .37) % 1, px = X + ((a * 97.3) % (ww - 50)) + 20, py = Y + ((a * 53.9) % (hh - 24)) + 14; g.globalAlpha = .55 * Math.sin(q * Math.PI); g.beginPath(); g.ellipse(px, py, 4 + q * 11, 1.5 + q * 3.6, 0, 0, 7); g.stroke(); } g.restore(); });
  };
  // 일을 마친 물건은 마친 뒤 그림으로
  const KW = {"cnpb": 1.75, "jbpb": 1.04, "jnpa": 0.92, "jnpb": 1.0, "jjpb": 1, "gwpb": 1, "icpa": 0.9, "sepa": 1.0, "sepb": 1.01, "ggpb": 1.0, "cbpa": 1, "cbpb": 1.31, "jbpa": 1.15}, OK = new Set(Object.keys(KW)), P2 = { cn: 1, jb: 1, jn: 1, jj: 1, ic: 1, se: 1, gg: 1, gw: 1, cb: 1 };
  const pl = window.propLive; window.propLive = (n, x, y) => { const m = Field.map?.id, e = (OK.has(n) || n === 'sluice' || n === 'gwpa') && mapOf(m)?.entities.find((q) => q.x === x && q.y === y); if (!e) return pl?.(n, x, y);
    if (n === 'sluice') return { live: (d) => (W[m]?.open(e.id) ? { ...d, n: 'sluice_on' } : d) }; const p = e.id.slice(0, 2), fin = () => F('ok_' + e.id) || (P2[p] && F('badge_' + p)); if (n === 'gwpa') return { live: (d) => (fin() ? null : d) }; return { live: (d) => (fin() ? { ...d, n: n + '_ok', s: { ...d.s, w: d.s.w * KW[n] } } : d) }; };
}
