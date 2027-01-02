// 휴대폰과 태블릿은 언제나 가로 화면으로만 논다(사용자 12-25 22:51). 세로로 들고 있으면 화면을 90도 돌려 그린다.
// 화면 크기와 누른 자리는 innerWidth·clientX 대신 GS로 읽는다. 좁은 화면은 720×360 이상이 되게 줄여 그린다.
const GS = { w: innerWidth, h: innerHeight, s: 1, rot: false, touch: false, iw: innerWidth,
  layout() {
    if (document.activeElement?.tagName === 'INPUT' && document.activeElement.type === 'text' && this.touch && Math.abs(innerWidth - this.iw) < 2) return; // 글자판이 올라와도 눕히지 않는다
    if (window.visualViewport?.scale > 1.02) return; // 글을 키워 보는 동안에는 화면을 다시 짜지 않는다
    const w = innerWidth, h = innerHeight, t = matchMedia('(pointer:coarse)').matches, g = document.getElementById('game'), R = document.documentElement; this.iw = w; this.touch = t; this.rot = t && h > w;
    const L = this.rot ? h : w, H = this.rot ? w : h; this.s = t ? Math.min(1, L / 720, H / 360) : 1; this.w = L / this.s; this.h = H / this.s;
    g.style.cssText = t ? `inset:auto;left:0;top:0;width:${this.w}px;height:${this.h}px;transform-origin:0 0;transform:${this.rot ? `translateX(${w}px) rotate(90deg) ` : ''}scale(${this.s})` : '';
    R.style.setProperty('--vw', t ? this.w / 100 + 'px' : '1vw'); R.style.setProperty('--vh', t ? this.h / 100 + 'px' : '1vh'); document.body.classList.toggle('touch', t); document.body.classList.toggle('rot', this.rot); this.media();
  },
  // 너비·높이에 따라 바뀌는 모양도 돌린 뒤의 크기로 고른다
  media() { try { for (const sh of document.styleSheets) for (const r of sh.cssRules) { if (!r.media) continue; const q = r.q0 ??= r.media.mediaText; if (!/(min|max)-(width|height)/.test(q)) continue; const ok = [...q.matchAll(/(min|max)-(width|height):\s*(\d+)px/g)].every(([, m, d, n]) => { const v = d === 'width' ? this.w : this.h < 600 ? Math.min(this.h, 480) : this.h; return m === 'min' ? v >= +n : v <= +n; }), want = this.touch ? (ok ? 'all' : 'not all') : q; if (r.media.mediaText !== want) r.media.mediaText = want; } } catch { /* 파일로 바로 연 PC에서는 본래 모양을 쓴다 */ } },
  pt(e) { return this.rot ? { x: e.clientY / this.s, y: (this.iw - e.clientX) / this.s } : { x: e.clientX / this.s, y: e.clientY / this.s }; },
  rect(el) { const r = el.getBoundingClientRect(), s = this.s; return this.rot ? { left: r.top / s, top: (this.iw - r.right) / s, width: r.height / s, height: r.width / s } : { left: r.left / s, top: r.top / s, width: r.width / s, height: r.height / s }; } };
addEventListener('resize', () => GS.layout()); document.addEventListener('focusout', () => setTimeout(() => { GS.layout(); window.Field?.resize?.(); }, 250)); GS.layout();
