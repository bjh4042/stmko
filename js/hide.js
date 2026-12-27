// 연구소에서 놀란 생태몬 넷: 내가 다가가면 달아난다. 걸어가면 두 번쯤 달아나다 멈춰 서서 기다리고, 뛰어가면 더 멀리 여러 번 달아난다(사용자 12-26 08:18)
// 달아나는 횟수에 끝이 있어 언제나 찾을 수 있다. 가구·사람·나가는 문은 지나가지 않는다
{ const rf = Field.refresh, up = Field.update, on = () => !window.BOT || window.FLEE; const WALK = 2, RUN = 5; let tip = 0;
  const run = () => F('searching') && !F('opening_done') && Field.map?.id === labId();
  const sync = () => { for (const o of Field.extra) if (o.flee) { const e = Field.ents.find((q) => q.id === o.hid); if (e) { e.x = o.x; e.y = o.y; } } };
  Field.refresh = function () { rf.call(this); if (run()) sync(); };
  const free = (o, x, y) => { const F1 = Field; return !F1.solid(x, y) && !(F1.p.x === x && F1.p.y === y) && !F1.map.warps.some((w) => w.cells.some((c) => c[0] === x && c[1] === y)) && !F1.ents.some((e) => e.kind !== 'event' && e.x === x && e.y === y) && !F1.extra.some((n) => n !== o && n.x === x && n.y === y); };
  const flood = (o, sx, sy) => { const D = { [sx + ',' + sy]: 0 }, B = {}, q = [[sx, sy]]; while (q.length) { const [x, y] = q.shift(); for (const d of DIRS) { const [a, b] = VEC[d], k = (x + a) + ',' + (y + b); if (k in D || !free(o, x + a, y + b)) continue; D[k] = D[x + ',' + y] + 1; B[k] = [x + ',' + y, d]; q.push([x + a, y + b]); } } return [D, B]; };
  // 나보다 먼저 닿을 수 있는 칸 가운데 나에게서 가장 먼 곳으로
  const away = (o, n) => { const p = Field.p, [M, B] = flood(o, o.x, o.y), [P] = flood({}, p.x, p.y); const dp = (k) => P[k] ?? (Math.abs(k.split(',')[0] - p.x) + Math.abs(k.split(',')[1] - p.y)); let best = null, bs = dp(o.x + ',' + o.y); for (const k in M) { if (!M[k] || M[k] > n) continue; const s = dp(k) - M[k] * .1; if (s <= bs + .5 && best === null) continue; if (best !== null && s <= bs) continue; const L = []; let c = k, ok = 1; while (B[c]) { L.unshift(B[c][1]); if (dp(c) <= 1) ok = 0; c = B[c][0]; } if (ok) { best = L; bs = s; } } return best; };
  const step = (o) => { const d = o.leg.shift(); if (!d) return; const [a, b] = VEC[d]; if (!free(o, o.x + a, o.y + b)) { o.leg = []; return; } o.face = d; o.x += a; o.y += b; o.fv = o.mv = 1; o.dist = 0; sync(); };
  Field.update = function (dt) { up.call(this, dt); if (!this.p || !on() || !run()) return; const p = this.p, fast = Input.run && p.mv;
    for (const o of this.extra) { if (!o.flee) continue;
      if (o.fv) { const [a, b] = VEC[o.face], sp = o.sp * T * dt; o.px += a * sp; o.py += b * sp; o.dist += sp; if (o.dist < T) continue; o.px = o.x * T; o.py = o.y * T; o.fv = o.mv = 0; if (o.leg.length && !this.busy) step(o); if (!o.fv) { o.leg = []; o.rest = .45; } continue; }
      if (this.busy) continue; if ((o.rest = (o.rest || 0) - dt) > 0) continue; const d = Math.abs(p.x - o.x) + Math.abs(p.y - o.y), r = fast && (o.r || 0) < RUN;
      if (d > (r ? 4 : 2)) continue; if (!r && (o.w || 0) >= WALK) { o.calm = 1; continue; }
      const L = away(o, r ? 6 : 3); if (r) o.r = (o.r || 0) + 1; else o.w = (o.w || 0) + 1; o.calm = 0; if (!L) { o.rest = .5; continue; }
      if (r && tip < 2) { tip = 2; toast('뛰니까 더 놀라 멀리 달아나요. 천천히 걸어 볼까요?'); } else if (!tip) { tip = 1; toast('놀라서 달아났어요. 천천히 걸어가면 멈춰 서서 기다려요.'); }
      o.sp = r ? 8 : 4.4; o.leg = L; Sound.fx('hide'); step(o); } };
}
