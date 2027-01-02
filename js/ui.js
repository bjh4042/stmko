// 화면 도구: 입력, 대화창, 고르기, 소리
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const nightHas = (n) => !!window.NIMG?.has(n) && (!window.PKE_ON || !!window.PKE_D); // 따로 있는 밤 그림(묶음 d를 다 읽은 뒤에만)
const U = (q0) => { const tp = window.TMPP && /^img\/(bg_[a-z_]+|i_bd_[a-z]+)\.webp$/.exec(q0), p0 = tp && TMPP[tp[1]] ? 'img/' + TMPP[tp[1]] + '.webp' : q0, p = window.AL?.[p0] || p0; return window.PK?.[p] || window.PK?.[p0] || (window.PKE_ON && !window.PKE_OK && /^img\/e\d/.test(p) ? p.replace(/e(\d+)_\d(b?)\.webp/, (m, n, b) => 'm' + n + (b ? '_b' : '_f') + '.webp') : p); } // 묶음에 든 것은 묶음에서. 진화 그림 묶음이 아직 안 왔으면 잠깐 첫 단계 그림
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstElementChild; e.remove(); return e; };
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; if (c < 0 || c > 11171) return w + b; const j = c % 28; return w + (j && !(a === '으로' && j === 8) ? a : b); }; // 받침에 맞는 조사
const OPT = { snd: 1, bgm: 1, fast: 0, sky: 1 }, isRun = () => !!Input.run !== !!OPT.run; // 늘 달리기를 켜면 누르는 동안 걷는다
try { Object.assign(OPT, JSON.parse(localStorage.getItem('eco-kr-opt') || '{}')); } catch { /* 저장을 못 쓰는 브라우저 */ }
const saveOpt = () => { try { localStorage.setItem('eco-kr-opt', JSON.stringify(OPT)); } catch { /* 없음 */ } };

const Sound = {
  cache: {}, bgm: null, name: '', want: '', live: false,
  // 생태몬 울음: 갈래마다 같은 소리라도 종마다 높낮이를 달리해 저마다의 목소리로 들리게 한다
  cry(m) { const n = cryOf(m), f = m.f || m; if (!OPT.snd || !this.live) return; let h = 7; for (const c of f) h = (h * 31 + c.charCodeAt(0)) >>> 0; const a = new Audio(U(`snd/${n}.mp3`)); a.preservesPitch = false; a.playbackRate = Math.max(.6, .86 + (h % 29) / 100 - (m.sg || 0) * .08); a.volume = .6; a.play().catch(() => {}); this.last = n; },
  // 아이폰은 누르는 순간이 아닌 때(타이머) 낸 소리를 막는 일이 있다. 처음 누를 때 연 소리판(WebAudio)으로 내고, 못 쓰면 예전처럼 낸다
  ctx: null, buf: {}, open() { try { const C = window.AudioContext || window.webkitAudioContext; if (!C || location.protocol === 'file:') return; if (!this.ctx) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* 없는 기기 */ } this.ctx = new C(); } if (this.ctx.state !== 'running') this.ctx.resume?.()?.catch?.(() => {}); } catch { this.ctx = null; } },
  pre(n) { if (!this.ctx || this.buf[n]) return; this.buf[n] = 1; fetch(U(`snd/${n}.mp3`)).then((r) => r.arrayBuffer()).then((b) => new Promise((ok, no) => this.ctx.decodeAudioData(b, ok, no))).then((b) => { this.buf[n] = b; }).catch(() => { this.buf[n] = 0; }); },
  fx(n) { if (!OPT.snd || !this.live) return; const B = this.buf[n]; if (this.ctx?.state === 'running' && B && B !== 1) { const q = this.ctx.createBufferSource(), v = this.ctx.createGain(); q.buffer = B; v.gain.value = .5; q.connect(v); v.connect(this.ctx.destination); q.start(); return; } this.pre(n); const a = (this.cache[n] ||= new Audio(U(`snd/${n}.mp3`))); const b = a.paused ? a : a.cloneNode(); b.volume = 0.5; b.currentTime = 0; b.play().catch(() => {}); },
  music(n) { this.want = n; if (!this.live) return; if (this.name === n && this.bgm && !this.bgm.paused) return; this.name = n; const old = this.bgm; if (old) { let v = old.volume; const t = setInterval(() => { v -= 0.06; if (v <= 0) { old.pause(); clearInterval(t); } else old.volume = v; }, 40); } if (!n || !OPT.bgm) { this.bgm = null; return; } const a = new Audio(U(`snd/bgm_${n}.mp3`)); a.loop = true; a.volume = 0.32; a.play().catch(() => {}); this.bgm = a; },
  wake() { this.open(); if (this.live) return; this.live = true; this.music(this.want); },
};
document.addEventListener('visibilitychange', () => { if (Sound.bgm) document.hidden ? Sound.bgm.pause() : OPT.bgm && Sound.bgm.play().catch(() => {}); });

// 입력: 맨 위 창이 먼저 받는다. 창이 없으면 들판이 받는다
const Input = { dir: null, run: false, stack: [], held: [] };
const KEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyZ: 'A', Enter: 'A', Space: 'A', KeyX: 'B', Escape: 'B', KeyM: 'M' };
const DIRS = ['up', 'down', 'left', 'right'];
// PC 화면인지 보고, 큰 화면에서는 창과 글자를 함께 키운다
const isPC = () => document.body.classList.contains('pc');
function setScale() { const w = GS.w, h = GS.h, pc = matchMedia('(pointer:fine)').matches && w >= 1000 && h >= 560; document.body.classList.toggle('pc', pc); document.documentElement.style.setProperty('--z', pc ? Math.max(1, Math.min(2.2, w / 1280, h / 720)).toFixed(3) : 1); }
addEventListener('resize', setScale); setScale();
function press(k) { Sound.wake(); const top = Input.stack[Input.stack.length - 1]; if (top) top(k); else if (window.Field) Field.key(k); }
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') { if (e.code === 'Enter') { e.preventDefault(); press('A'); } return; }
  if (/^(Digit|Numpad)[1-9]$/.test(e.code) && Input.stack.length) { press(e.code.slice(-1)); return; } if (!Input.stack.length && !e.repeat && window.Field?.hot(e.code)) { e.preventDefault(); return; }
  if (e.key === 'Shift') Input.run = true; const k = KEY[e.code]; if (!k) return; e.preventDefault();
  if (DIRS.includes(k)) { if (!Input.held.includes(k)) Input.held.push(k); Input.dir = k; if (e.repeat && !Input.stack.length) return; } else if (e.repeat) return;
  press(k);
});
addEventListener('keyup', (e) => { if (e.key === 'Shift') Input.run = false; const k = KEY[e.code]; if (DIRS.includes(k)) { Input.held = Input.held.filter((x) => x !== k); Input.dir = Input.held[Input.held.length - 1] || null; } });
addEventListener('blur', () => { Input.held = []; Input.dir = null; Input.run = false; });
addEventListener('pointerdown', () => Sound.wake(), true); for (const t of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(t, () => Sound.live && Sound.open(), true);
function setupPad() {
  const pad = $('#pad'), d = $('#dpad'), knob = $('#dpad i'); const show = () => { pad.hidden = false; };
  if (matchMedia('(pointer:coarse)').matches) show(); addEventListener('touchstart', show, { once: true, passive: true });
  const move = (e) => { const r = GS.rect(d), q = GS.pt(e), x = q.x - r.left - r.width / 2, y = q.y - r.top - r.height / 2, l = Math.hypot(x, y); const n = l < 14 ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'; const k = Math.min(1, 34 / (l || 1)); knob.style.transform = `translate(${x * k}px,${y * k}px)`; if (n !== Input.dir) { Input.dir = n; if (n && Input.stack.length) press(n); } };
  const end = () => { Input.dir = null; knob.style.transform = ''; };
  d.addEventListener('pointerdown', (e) => { e.preventDefault(); d.setPointerCapture(e.pointerId); move(e); }); d.addEventListener('pointermove', (e) => { if (e.buttons || e.pressure) move(e); }); d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);
  $$('#ab button').forEach((b) => { b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (b.dataset.k === 'B' && !Input.stack.length) Input.run = true; else press(b.dataset.k); }); const up = () => { Input.run = false; }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); });
  // 아이폰에서 길게 누르면 뜨는 그림 저장 차림표를 막는다
  [d, $('#ab')].forEach((el) => ['touchstart', 'touchmove', 'touchend'].forEach((t) => el.addEventListener(t, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false })));
  $('#menuBtn').addEventListener('click', () => { if (!Input.stack.length) press('M'); });
  document.addEventListener('contextmenu', (e) => { e.preventDefault(); if (isPC() && Input.stack.length) press('B'); }); // PC에서는 오른쪽 단추가 취소
  document.addEventListener('click', (e) => { if (talkBox && e.target.matches?.('#view,.scene,#battle')) press('A'); });
  $('#view').addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && !Input.stack.length) { const q = GS.pt(e); window.Field?.goTo(q.x, q.y); }; });
}
const push = (f) => { Input.stack.push(f); return () => { const i = Input.stack.indexOf(f); if (i >= 0) Input.stack.splice(i, 1); }; };

let toastT; function toast(t, ms = 1900) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); }
async function fade(on, ms = 280) { $('#fade').classList.toggle('on', on); await wait(ms); }

// 대화창. who는 사람 이름, face는 얼굴 그림 이름
let talkBox = null;
function closeTalk() { talkBox?.remove(); talkBox = null; document.body.classList.remove('is-talk'); }
async function say(who, text, o = {}) {
  who = DATA.people.names[who] || who;
  closeTalk(); document.body.classList.add('is-talk');
  const f = o.face; talkBox = el(`<div class="talk ${f ? 'face' : ''}">${f ? `<div class="pic"><img src="${f}" alt="" style="width:100%;display:block"></div>` : ''}${who ? `<div class="who">${esc(who)}</div>` : ''}<div class="tx" aria-live="polite"></div></div>`);
  $('#layer').append(talkBox); const tx = $('.tx', talkBox), box = talkBox; let done = false, res; const p = new Promise((r) => (res = r)); let i = 0;
  const finish = () => { done = true; tx.textContent = text; if (!o.keep) box.append(el('<div class="next"></div>')); if (o.keep) { off(); res(); } };
  const t = setInterval(() => { if (done) return clearInterval(t); i += OPT.fast ? 4 : 1; tx.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(t); finish(); } }, 26);
  const go = (k) => { if (k !== 'A' && k !== 'B') return; if (!done) { clearInterval(t); finish(); } else if (!o.keep) { Sound.fx('ok'); off(); res(); } };
  const off = push(go); box.addEventListener('click', () => go('A')); await p; if (!o.keep && !o.stay) closeTalk();
}
// 고르기: 글자 단추 목록. 돌려주는 값은 차례, 취소는 -1
function pick(items, o = {}) {
  return new Promise((res) => {
    const host = o.host || el(`<div class="${o.cls || 'pick'}"></div>`), own = !o.host; if (own) $('#layer').append(host);
    const btns = items.map((it, i) => { const b = typeof it === 'string' ? el(`<button type="button">${esc(it)}</button>`) : it.el || el(`<button type="button" class="${it.cls || ''}">${it.html}</button>`); if (it.off) b.classList.add('dim'); b.addEventListener('click', (e) => { e.stopPropagation(); cur = i; mark(); choose(); }); b.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && cur !== i) { cur = i; mark(); } }); if (!b.parentNode) (o.into || host).append(b); return b; });
    let cur = Math.max(0, Math.min(o.at || 0, btns.length - 1)); const mark = (k) => { btns.forEach((b, i) => b.classList.toggle('on', i === cur)); if (k) btns[cur]?.scrollIntoView({ block: 'nearest' }); o.focus?.(cur); };
    const end = (v) => { off(); if (own) host.remove(); res(v); };
    const choose = () => { if (items[cur]?.off) { Sound.fx('error'); if (typeof items[cur].off === 'string') toast(items[cur].off); return; } Sound.fx('ok'); end(cur); };
    const go = (k) => { if (k === 'A') return btns.length && choose(); if (k >= '1' && k <= '9') { if (btns[k - 1]) { cur = k - 1; mark(true); choose(); } return; } if (k === 'B' || k === 'M') { if (o.cancel === false) return; Sound.fx('cancel'); return end(-1); }
      if (!btns.length) return; const R = btns.map((b) => GS.rect(b)), c = R[cur], cx = c.left + c.width / 2, cy = c.top + c.height / 2; let best = -1, bd = 1e9;
      R.forEach((r, i) => { if (i === cur) return; const x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy; const [m, s] = k === 'up' ? [-y, x] : k === 'down' ? [y, x] : k === 'left' ? [-x, y] : [x, y]; if (m > 6) { const d = m + Math.abs(s) * 2.5; if (d < bd) { bd = d; best = i; } } });
      if (best < 0 && (k === 'up' || k === 'down')) best = k === 'down' ? 0 : btns.length - 1; if (best >= 0 && best !== cur) { cur = best; Sound.fx('cursor'); mark(true); } };
    const off = push(go); if (o.onclose) o.onclose(() => end(-1)); mark(true);
  });
}
// 온 화면 창. build(body, close)로 내용을 채운다
function sheet(title, o = {}) {
  const s = el(`<section class="sheet"><header><h2>${esc(title)}</h2><button type="button" class="btn">닫기</button></header><div class="body"><div class="wrap"></div></div></section>`);
  $('#layer').append(s); document.body.classList.add('is-sheet'); s.w = $('.wrap', s); s.closeBtn = $('header .btn', s); if (o.noclose) s.closeBtn.hidden = true;
  s.closeBtn.addEventListener('click', () => press('B')); s.end = () => { s.remove(); if (!$('.sheet')) document.body.classList.remove('is-sheet'); }; return s;
}
async function ask(text, a = '응', b = '아니') { await say('', text, { keep: true }); const r = await pick([a, b]); closeTalk(); return r === 0; }

// 이야기 장면 그림을 화면 가득 보여 주고, 돌려준 함수로 거둔다
async function scene(n) { await fade(true); const v = el(`<div class="scene" style="background-image:url(${U(`img/art_${n}.webp`)})"></div>`); $('#layer').prepend(v); document.body.classList.add('is-sheet'); await fade(false); return async () => { await fade(true); v.remove(); document.body.classList.remove('is-sheet'); await fade(false); }; }

// 화면을 키운 동안에는 어디서든 다시 줄일 수 있게
window.visualViewport?.addEventListener('resize', () => document.documentElement.classList.toggle('zoomed', visualViewport.scale > 1.02));
