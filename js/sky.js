// 하늘: 마을마다 실제 날씨를 받아 오고, 해 뜨고 지는 때에 맞춰 낮과 밤을 바꾼다
const Sky = {
  KEY: 'eco-kr-sky', data: null, at: 0, busy: null, drops: [], w: 0, h: 0, mapId: null,
  NAME: { clear: '맑음', cloud: '흐림', fog: '안개', rain: '비', heavy: '큰비', snow: '눈' },
  places: DATA.weather.maps,
  outdoor(id) { return !!this.places[id]; },
  kind(c) { // WMO 날씨 번호를 여섯 가지로 묶는다
    const n = +c.weather_code; if ((n >= 71 && n <= 77) || n === 85 || n === 86 || +c.snowfall > 0) return 'snow'; if ([65, 67, 82].includes(n) || n >= 95 || +c.precipitation >= 5) return 'heavy';
    if ((n >= 51 && n <= 67) || (n >= 80 && n <= 82) || +c.precipitation >= .1) return 'rain'; if (n === 45 || n === 48) return 'fog'; if (n === 3 || (n !== 0 && n !== 1 && +c.cloud_cover >= 80)) return 'cloud'; return 'clear';
  },
  init() { try { const s = JSON.parse(localStorage.getItem(this.KEY) || 'null'); if (s && s.at <= Date.now() && Date.now() - s.at < 108e5) { this.data = s.data; this.at = s.at; } } catch { /* 저장을 못 쓰는 브라우저 */ } this.refresh(); setInterval(() => this.refresh(), 6e5); },
  refresh() { // 30분에 한 번. 좌표는 정해진 마을 것만 보낸다
    if (OPT.sky === 0 || this.busy || Date.now() - this.at < 18e5) return this.busy; const ids = Object.keys(this.places), P = ids.map((i) => this.places[i]);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${P.map((p) => p[1])}&longitude=${P.map((p) => p[2])}&current=weather_code,precipitation,snowfall,cloud_cover&hourly=precipitation&past_hours=6&forecast_hours=1&timezone=Asia%2FSeoul`;
    const c = new AbortController(), t = setTimeout(() => c.abort(), 6000);
    this.busy = fetch(url, { signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }).then((r) => { if (!r.ok) throw 0; return r.json(); }).then((j) => {
      const L = Array.isArray(j) ? j : [j], d = {}; ids.forEach((id, i) => { const c = L[i]?.current; if (c && Number.isFinite(+c.weather_code)) d[id] = { k: this.kind(c), wet: (L[i].hourly?.precipitation || []).reduce((a, b) => a + (+b || 0), 0) >= .3 }; }); if (!Object.keys(d).length) throw 0;
      this.data = d; this.at = Date.now(); try { localStorage.setItem(this.KEY, JSON.stringify({ at: this.at, data: d })); } catch { /* 없음 */ } if (window.Field?.map) Field.label();
    }).catch(() => {}).finally(() => { clearTimeout(t); this.busy = null; }); return this.busy;
  },
  now(id) { // {k: 날씨, live: 실제 날씨인가}
    if (!this.outdoor(id)) return { k: 'clear', live: false }; if (S?.wx) return { k: S.wx, live: false }; const v = OPT.sky !== 0 && Date.now() - this.at < 108e5 && this.data?.[id]; if (v) return { k: v.k, live: true };
    // 받지 못했을 때는 여섯 시간마다 바뀌는 놀이 날씨. 모두에게 같은 날씨가 나온다
    const h = Math.floor((Date.now() + 324e5) / 216e5); let x = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0; x = ((x ^ (x >>> 16)) >>> 0) % 100; const wt = seasonNow(id) === '겨울' && !/^sea_|^dokdo|^jeju$|^daejeong|^gotjawal/.test(id); return { k: x < 65 ? 'clear' : x < 88 ? 'cloud' : wt ? 'snow' : 'rain', live: false };
  },
  wet(id) { const n = this.now(id); if (n.k === 'rain' || n.k === 'heavy') return true; return !!(n.live && this.data[id].wet) || rnd() < .1; },
  // 해 뜨고 지는 때(한국 시각, 시간). 날짜와 자리로 셈한다
  sun(id) {
    const p = this.places[id] || this.places.town, t = new Date(Date.now() + 324e5), day = Math.floor((t - Date.UTC(t.getUTCFullYear(), 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (day - 1), r = Math.PI / 180;
    const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g)), de = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
    const ha = Math.acos(Math.cos(90.833 * r) / (Math.cos(p[1] * r) * Math.cos(de)) - Math.tan(p[1] * r) * Math.tan(de)) / r, noon = 720 - 4 * p[2] - eq + 540; return { rise: (noon - 4 * ha) / 60, set: (noon + 4 * ha) / 60 };
  },
  hour() { const t = new Date(Date.now() + 324e5); return t.getUTCHours() + t.getUTCMinutes() / 60; },
  dark(id) { // 0 한낮 ~ 1 한밤. 해 뜰 녘과 해 질 녘에는 천천히 바뀐다
    if (S && S.night != null) return S.night ? 1 : 0; const h = this.hour(), { rise, set } = this.sun(id), q = (x) => Math.max(0, Math.min(1, x)); return h < 12 ? 1 - q((h - rise + .75) / 1.1) : q((h - set + .45) / 1.2);
  },
  part(id) { const d = this.dark(id); return d >= .9 ? '밤' : d <= .05 ? '낮' : this.hour() < 12 ? '새벽' : '저녁'; },
  tint(id) { // 화면에 곱할 색
    const d = this.dark(id), am = this.hour() < 12, K = [[0, [255, 255, 255]], [.4, am ? [255, 218, 206] : [255, 205, 160]], [.7, am ? [172, 164, 214] : [190, 150, 190]], [1, [118, 132, 200]]]; let i = 1; while (K[i][0] < d) i++; const [a, A] = K[i - 1], [b, B] = K[i], t = (d - a) / (b - a); let c = A.map((v, j) => v + (B[j] - v) * t);
    const m = { clear: [1, 1, 1], cloud: [.88, .9, .94], fog: [.93, .95, .97], rain: [.76, .82, .9], heavy: [.66, .72, .82], snow: [.8, .86, .96] }[this.now(id).k]; c = c.map((v, j) => Math.round(v * (d > .6 ? 1 - (1 - m[j]) * .5 : m[j]))); return c.every((v) => v > 252) ? null : `rgb(${c})`;
  },
  // 비와 눈. 들판과 대결 화면이 함께 쓴다. cx, cy는 화면이 움직인 만큼 알갱이도 따라 움직이게 한다
  draw(g, id, w, h, dt, r = 1, cx = 0, cy = 0) {
    const k = this.now(id).k; if (k === 'clear' || k === 'cloud') return; const t = performance.now() / 1000, mod = (a, n) => ((a % n) + n) % n;
    if (k === 'fog') { for (let i = 0; i < 4; i++) { const y = h * (.15 + i * .25), x = mod(t * 14 * r * (1 + i * .3) + i * w * .37 - cx * .5, w * 1.8) - w * .4, R = w * .5, q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, '#f2f6f799'); q.addColorStop(1, '#f2f6f700'); g.save(); g.translate(x, y); g.scale(1, .36); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#eef3f433'; g.fillRect(0, 0, w, h); return; }
    const N = Math.min(k === 'heavy' ? 190 : k === 'rain' ? 110 : 210, Math.round(w * h / (r * r) / (k === 'rain' ? 6200 : 3600))); while (this.drops.length < N) this.drops.push([rnd(), rnd(), .6 + rnd() * .8, rnd() * 6.3]);
    if (k === 'snow') { g.fillStyle = '#eef5ff2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < N; i++) { const [a, b, s, q] = this.drops[i], x = mod(a * w + Math.sin(t * 1.1 + q) * 22 * r - cx * (.6 + s * .3) + t * 10 * r, w + 20) - 10, y = mod(b * h + t * 58 * s * r - cy * (.6 + s * .3), h + 20) - 10; g.globalAlpha = .55 + s * .3; g.beginPath(); g.arc(x, y, 3 * s * r, 0, 7); g.fill(); } g.globalAlpha = 1; return; }
    const v = k === 'heavy' ? 1150 : 860, len = k === 'heavy' ? 26 : 18; g.lineCap = 'round'; g.lineWidth = 1.7 * r; g.strokeStyle = '#dcecf7'; g.globalAlpha = .62; g.beginPath(); for (let i = 0; i < N; i++) { const [a, b, s] = this.drops[i], y = mod(b * h + t * v * s * r - cy, h + 60 * r) - 30 * r, x = mod(a * w - t * v * .16 * s * r - cx, w + 40 * r) - 20 * r; g.moveTo(x, y); g.lineTo(x - len * .16 * s * r, y + len * s * r); } g.stroke();
    g.lineWidth = 1.4 * r; for (let i = 0; i < N / 3; i++) { const [a, b, s, q] = this.drops[i], p = mod(t * 1.7 * s + q, 1), n = Math.floor(t * 1.7 * s + q), x = mod(a * w * 7.3 + n * 131 * r - cx, w), y = mod(b * h * 5.1 + n * 89 * r - cy, h); g.globalAlpha = .5 * (1 - p); g.beginPath(); g.ellipse(x, y, (2 + p * 8) * r, (1 + p * 3.4) * r, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
  },
  // 대결 화면 위의 하늘
  battle(id) { const c = $('#battle canvas.sky'); if (!c || !this.outdoor(id)) return; let last = 0; const step = (n) => { if (!c.isConnected || !Battle.on) return; requestAnimationFrame(step); if (n - last < 30) return; last = n; const r = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.clearRect(0, 0, w, h); this.draw(g, id, w, h, 0, r); }; requestAnimationFrame(step); },
};
