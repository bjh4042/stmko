// 겨루기 기술 효과(사용자 2027-01-01 16:47): 기술 이름에 맞는 물건과 움직임. 그림 파일 없이 코드로 그린다.
// 표(TABLE) 한 줄 = 기술 이름들 | 움직임 | 물건 | (선택) 둘째 물건. 표에 없으면 속성과 motion으로 고른다. 큰 기술(growsFrom)은 바탕 기술을 더 크고 많게.
const MvFx = (() => {
  const INK = '#3b2a22', R = Math.random, TAU = 6.2832;
  // ── 물건 그리기: (0,0)이 가운데, 반지름 r. 어두운 윤곽선으로 통일
  const pen = (g, f, r, w = .13) => { g.fillStyle = f; g.strokeStyle = INK; g.lineWidth = Math.max(1.2, r * w); g.lineJoin = g.lineCap = 'round'; g.fill(); g.stroke(); };
  const circ = (g, x, y, r, f, k) => { g.beginPath(); g.arc(x, y, r, 0, 7); k ? (g.fillStyle = f, g.fill()) : pen(g, f, r); };
  const ell = (g, x, y, a, b, f, q = 0) => { g.beginPath(); g.ellipse(x, y, a, b, q, 0, 7); pen(g, f, Math.max(a, b)); };
  const poly = (g, f, r, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i] * r, p[i + 1] * r); g.closePath(); pen(g, f, r); };
  const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const shine = (g, r, x = -.3, y = -.35) => { g.fillStyle = '#ffffffb0'; g.beginPath(); g.ellipse(x * r, y * r, r * .2, r * .12, -.7, 0, 7); g.fill(); };
  const starP = (g, f, r, n = 5, k = .45) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r * k : r, a = i * Math.PI / n - Math.PI / 2; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); pen(g, f, r, .1); };
  const fruit = (c, leaf = '#5d9a45') => (g, r) => { circ(g, 0, 0, r, c); shine(g, r); ell(g, r * .22, -r * .98, r * .36, r * .17, leaf, -.5); line(g, INK, r * .13, 0, -r * .8, 0, -r * 1.1); };
  const leafy = (c, v) => (g, r) => { g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * .85, r, 0); g.quadraticCurveTo(0, r * .85, -r, 0); pen(g, c, r, .1); line(g, v || '#ffffff66', r * .09, -r * .8, 0, r * .75, 0); };
  const petal = (c, d = '#ffffff88') => (g, r) => { g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * 1.1, r * .2, -r * .7, -r, 0, -r * .6); g.bezierCurveTo(r * .7, -r, r * 1.1, r * .2, 0, r); pen(g, c, r, .09); line(g, d, r * .1, 0, r * .6, 0, -r * .2); };
  const flower = (c, n = 5, m = '#ffd75e') => (g, r) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i * TAU / n); ell(g, 0, -r * .58, r * .36, r * .46, c); g.restore(); } circ(g, 0, 0, r * .28, m); };
  const glowBall = (c) => (g, r) => { const q = g.createRadialGradient(0, 0, r * .1, 0, 0, r * 1.5); q.addColorStop(0, '#fff'); q.addColorStop(.35, c); q.addColorStop(1, c + '00'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * 1.5, 0, 7); g.fill(); };
  const wing = (c, d) => (g, r) => { g.beginPath(); g.moveTo(-r * .9, r * .5); g.quadraticCurveTo(-r * .6, -r, r, -r * .8); g.quadraticCurveTo(r * .6, -r * .2, r * .75, 0); g.quadraticCurveTo(r * .2, .1 * r, r * .3, r * .45); g.quadraticCurveTo(-r * .2, r * .3, -r * .9, r * .5); pen(g, c, r, .09); line(g, d, r * .09, -r * .5, r * .2, r * .5, -r * .5); };
  const O = {
    leaf: leafy('#6fb04e'), leafR: leafy('#d9793a'), leafY: leafy('#efc23e'), mint: leafy('#8fd08c'), pad: (g, r) => { g.beginPath(); g.ellipse(0, 0, r * 1.2, r * .75, 0, .35, 6); g.lineTo(0, 0); g.closePath(); pen(g, '#5fa866', r); for (let i = 0; i < 5; i++) line(g, '#a7d79a', r * .07, 0, 0, Math.cos(i * 1.1 + .8) * r, Math.sin(i * 1.1 + .8) * r * .6); },
    ginkgo: (g, r) => { g.beginPath(); g.moveTo(0, r); g.quadraticCurveTo(-r * 1.2, 0, -r * .9, -r * .6); g.quadraticCurveTo(-r * .4, -r, 0, -r * .5); g.quadraticCurveTo(r * .4, -r, r * .9, -r * .6); g.quadraticCurveTo(r * 1.2, 0, 0, r); pen(g, '#f5cf49', r, .1); },
    pine: (g, r) => { for (let i = -2; i < 3; i++) line(g, i % 2 ? '#2f6e3f' : '#58a04f', r * .16, 0, r, i * r * .3, -r); circ(g, 0, r, r * .2, '#8a5a34'); },
    petal: petal('#f7a8c0'), petalW: petal('#fff6ef', '#e8c9bd'), petalR: petal('#e2504f'), petalV: petal('#a98be0'), petalY: petal('#ffd75e'), flower: flower('#f58fb0'), flowerR: flower('#e2504f'), flowerW: flower('#fffaf2'), flowerV: flower('#a98be0', 6), sunfl: flower('#f6bb2e', 11, '#7a4a25'), bud: (g, r) => { petal('#f07f9f')(g, r); poly(g, '#5d9a45', r, -.6, .4, 0, 1.15, .6, .4, 0, .65); },
    acorn: (g, r) => { ell(g, 0, r * .25, r * .62, r * .8, '#c98a46'); g.beginPath(); g.ellipse(0, -r * .35, r * .75, r * .5, 0, Math.PI, 0); g.closePath(); pen(g, '#7b4f2c', r); line(g, INK, r * .16, 0, -r * .8, r * .1, -r * 1.1); shine(g, r, -.2, .1); },
    chest: (g, r) => { g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * 1.15, -r * .2, r * .8, r * .7); g.lineTo(-r * .8, r * .7); g.quadraticCurveTo(-r * 1.15, -r * .2, 0, -r); pen(g, '#8e4b26', r); g.beginPath(); g.ellipse(0, r * .6, r * .7, r * .2, 0, 0, 7); g.fillStyle = '#e0bd8b'; g.fill(); shine(g, r); },
    burr: (g, r) => { for (let i = 0; i < 18; i++) { const a = i * TAU / 18; poly(g, '#7d9a3e', r, Math.cos(a - .15) * .75, Math.sin(a - .15) * .75, Math.cos(a) * 1.35, Math.sin(a) * 1.35, Math.cos(a + .15) * .75, Math.sin(a + .15) * .75); } circ(g, 0, 0, r * .8, '#8fae48'); },
    persim: fruit('#f0702c', '#6f8a3a'), apple: fruit('#dd3f3a'), tanger: fruit('#f79a2b'), peach: (g, r) => { circ(g, 0, 0, r, '#f9a9a0'); line(g, '#d9776f', r * .1, 0, -r * .9, -r * .15, 0, 0, r * .8); ell(g, r * .5, -r * .85, r * .5, r * .2, '#5d9a45', -.3); shine(g, r); }, plum: fruit('#7a4b97'), berry: fruit('#c8323a'), yuja: fruit('#f3cf3a'),
    melon: (g, r) => { ell(g, 0, 0, r * 1.15, r * .85, '#f7c832'); for (const y of [-.4, 0, .4]) line(g, '#fff4c4', r * .12, -r * .9, y * r * .8, r * .9, y * r * .8); }, walnut: (g, r) => { circ(g, 0, 0, r, '#b98a55'); line(g, '#7b5530', r * .12, 0, -r, 0, r); line(g, '#7b5530', r * .09, -r * .6, -r * .4, -r * .2, 0, -r * .6, r * .4); line(g, '#7b5530', r * .09, r * .6, -r * .4, r * .2, 0, r * .6, r * .4); },
    seed: (g, r) => ell(g, 0, 0, r * .55, r * .85, '#a8743f'), fluff: (g, r) => { line(g, '#8a6a45', r * .1, 0, r, 0, -r * .1); for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8; line(g, '#ffffff', r * .1, 0, 0, Math.cos(a) * r, Math.sin(a) * r); } circ(g, 0, r, r * .18, '#8a5a34'); }, pollen: (g, r) => glowBall('#f7dc6a')(g, r * .8), spore: (g, r) => glowBall('#b9e0a0')(g, r * .8),
    grain: (g, r) => { line(g, '#c79a3a', r * .12, 0, r, 0, -r * .2); for (let i = 0; i < 4; i++) { ell(g, -r * .3, -r * .1 - i * r * .28, r * .26, r * .14, '#f0c14b', .7); ell(g, r * .3, -r * .1 - i * r * .28, r * .26, r * .14, '#f0c14b', -.7); } }, straw: (g, r) => { for (let i = -1; i < 2; i++) line(g, '#dcb35a', r * .18, -r, i * r * .3, r, i * r * .15); }, log: (g, r) => { g.beginPath(); g.roundRect(-r * 1.3, -r * .5, r * 2.4, r, r * .3); pen(g, '#9a6a3e', r); ell(g, r * 1.1, 0, r * .3, r * .5, '#e0bd8b'); g.beginPath(); g.ellipse(r * 1.1, 0, r * .14, r * .25, 0, 0, 7); g.strokeStyle = '#a8743f'; g.stroke(); },
    branch: (g, r) => { line(g, INK, r * .36, -r, r * .5, r, -r * .5); line(g, '#9a6a3e', r * .22, -r, r * .5, r, -r * .5); ell(g, r * .7, -r * .9, r * .35, r * .18, '#6fb04e', -.9); ell(g, 0, -r * .55, r * .35, r * .18, '#6fb04e', -.9); }, moss: (g, r) => { for (const [x, y, k] of [[-.5, .1, .5], [.45, .1, .5], [0, -.2, .65]]) circ(g, x * r, y * r, k * r, '#7fb257'); },
    thorn: (g, r) => poly(g, '#a84f7c', r, 0, -1.35, .38, .7, -.38, .7), needle: (g, r) => { line(g, INK, r * .3, -r * 1.2, 0, r * 1.2, 0); line(g, '#f3e3ee', r * .15, -r * 1.2, 0, r * 1.2, 0); }, hair: (g, r) => line(g, '#c9a05a', r * .14, -r, -r * .2, 0, r * .1, r, -r * .1), venom: (g, r) => { circ(g, 0, 0, r, '#a356a8'); shine(g, r); }, fence: (g, r) => { for (let i = -2; i < 3; i++) poly(g, '#6d8a3a', r, i * .5 - .14, 1, i * .5, -1.1, i * .5 + .14, 1); line(g, '#c06a96', r * .14, -r * 1.2, r * .2, r * 1.2, r * .05); },
    rock: (g, r) => { poly(g, '#a79a88', r, -1, .5, -.75, -.45, -.1, -.95, .75, -.6, 1, .3, .5, .85, -.5, .9); line(g, '#d8cdbb', r * .12, -r * .5, -r * .35, 0, -r * .6, r * .45, -r * .35); line(g, '#6f6355', r * .1, r * .1, r * .1, r * .4, r * .5); }, pebble: (g, r) => { ell(g, 0, 0, r, r * .78, '#b9b4ac'); shine(g, r); }, mud: (g, r) => { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i * TAU / 9, q = r * (i % 2 ? .8 : 1.1); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); pen(g, '#7b5a3c', r); shine(g, r); }, sand: (g, r) => circ(g, 0, 0, r * .4, '#e6c98d'), dust: (g, r) => { g.fillStyle = '#c9ab7ccc'; for (const [x, y, k] of [[-.6, .1, .6], [.6, .1, .6], [0, -.3, .8]]) { g.beginPath(); g.arc(x * r, y * r, k * r, 0, 7); g.fill(); } },
    dolmen: (g, r) => { poly(g, '#8f8576', r, -.9, .1, -.6, .1, -.55, 1, -.95, 1); poly(g, '#8f8576', r, .6, .1, .9, .1, .95, 1, .55, 1); poly(g, '#ada292', r, -1.4, -.1, -1.1, -.6, 1.2, -.65, 1.45, 0, 1.1, .2, -1.2, .2); }, cairn: (g, r) => { ell(g, 0, r * .8, r, r * .35, '#9b9182'); ell(g, 0, r * .25, r * .75, r * .32, '#b3a898'); ell(g, 0, -r * .25, r * .5, r * .28, '#9b9182'); ell(g, 0, -r * .65, r * .28, r * .22, '#c2b8a8'); }, pillar: (g, r) => { poly(g, '#8d8a86', r, -.5, 1.2, -.5, -1, 0, -1.25, .5, -1, .5, 1.2); line(g, '#c8c4be', r * .1, -r * .2, -r, -r * .2, r * 1.1); line(g, '#66635f', r * .1, r * .2, -r, r * .2, r * 1.1); }, mill: (g, r) => { ell(g, 0, r * .35, r * 1.1, r * .5, '#8f8a82'); ell(g, 0, 0, r * 1.1, r * .5, '#b3aea5'); circ(g, 0, 0, r * .18, '#5f5a54'); line(g, INK, r * .22, r * .7, -r * .1, r * .9, -r * .7); line(g, '#a8743f', r * .12, r * .7, -r * .1, r * .9, -r * .7); }, peak: (g, r) => { poly(g, '#8b7c68', r, -1.2, 1, 0, -1.1, 1.2, 1); poly(g, '#a9cf8a', r, -.45, -.3, 0, -1.1, .45, -.3, .1, -.1, -.15, -.3); },
    drop: (g, r) => { g.beginPath(); g.moveTo(0, -r * 1.25); g.bezierCurveTo(r * .4, -r * .5, r * .85, 0, r * .8, r * .35); g.arc(0, r * .35, r * .8, 0, Math.PI); g.bezierCurveTo(-r * .85, 0, -r * .4, -r * .5, 0, -r * 1.25); pen(g, '#6cc0ec', r, .1); shine(g, r, -.3, .2); }, bubble: (g, r) => { g.fillStyle = '#bfe8fa77'; g.strokeStyle = '#ffffffdd'; g.lineWidth = Math.max(1.3, r * .12); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); shine(g, r); }, salt: (g, r) => poly(g, '#ffffff', r * .55, -.8, -.8, .8, -.8, .8, .8, -.8, .8), foam: (g, r) => { g.fillStyle = '#ffffffdd'; for (const [x, y, k] of [[-.5, 0, .55], [.5, 0, .5], [0, -.25, .6]]) { g.beginPath(); g.arc(x * r, y * r, k * r, 0, 7); g.fill(); } },
    shell: (g, r) => { g.beginPath(); g.moveTo(0, r * .9); g.bezierCurveTo(-r * 1.5, r * .2, -r, -r, 0, -r); g.bezierCurveTo(r, -r, r * 1.5, r * .2, 0, r * .9); pen(g, '#f4c9a8', r); for (const x of [-.6, -.2, .2, .6]) line(g, '#c98d6a', r * .08, 0, r * .8, x * r, -r * .75); }, conch: (g, r) => { ell(g, 0, 0, r, r * .75, '#e8b98a'); g.strokeStyle = '#a8693f'; g.lineWidth = r * .11; g.beginPath(); for (let i = 0; i < 26; i++) g.lineTo(Math.cos(i * .5) * r * (.75 - i * .027), Math.sin(i * .5) * r * (.56 - i * .02)); g.stroke(); }, sucker: (g, r) => { circ(g, 0, 0, r, '#e58a8a'); circ(g, 0, 0, r * .5, '#fbd3cf'); }, kelp: (g, r) => { g.beginPath(); g.moveTo(-r * .3, r); g.bezierCurveTo(-r, 0, r * .3, -r * .2, -r * .1, -r * 1.2); g.bezierCurveTo(r * .9, -r * .2, -r * .1, r * .1, r * .3, r); pen(g, '#4d8a5c', r); }, oar: (g, r) => { line(g, INK, r * .3, -r * 1.3, 0, r * .5, 0); line(g, '#c08a4e', r * .18, -r * 1.3, 0, r * .5, 0); ell(g, r, 0, r * .6, r * .3, '#d9a566'); }, buoy: (g, r) => { circ(g, 0, 0, r, '#f2853a'); line(g, '#fff6e2', r * .25, -r * .95, r * .05, r * .95, r * .05); }, boat: (g, r) => { poly(g, '#a8743f', r, -1.3, -.1, 1.3, -.1, .85, .6, -.85, .6); line(g, INK, r * .12, 0, -r * .1, 0, -r * 1.1); poly(g, '#fff6e2', r, .08, -1.05, .95, -.25, .08, -.25); }, light: (g, r) => { poly(g, '#fffaf0', r, -.4, 1, -.28, -.5, .28, -.5, .4, 1); poly(g, '#e2504f', r, -.38, .55, -.34, .1, .34, .1, .38, .55); circ(g, 0, -r * .75, r * .3, '#ffe27a'); },
    ice: (g, r) => { poly(g, '#b8ecf5', r, 0, -1.3, .55, -.2, .25, 1.1, -.25, 1.1, -.55, -.2); line(g, '#ffffff', r * .13, -r * .1, -r * .8, -r * .2, r * .5); }, icicle: (g, r) => { poly(g, '#c9f1f8', r, -.4, -1.1, .4, -1.1, 0, 1.4); line(g, '#fff', r * .12, -r * .12, -r * .8, -r * .02, r * .6); }, snow: (g, r) => { for (let i = 0; i < 3; i++) { const a = i * 1.047; const c = Math.cos(a), s = Math.sin(a); line(g, '#7cc4d8', r * .28, -c * r, -s * r, c * r, s * r); } for (let i = 0; i < 3; i++) { const a = i * 1.047; const c = Math.cos(a), s = Math.sin(a); line(g, '#ffffff', r * .15, -c * r, -s * r, c * r, s * r); } }, snowball: (g, r) => { circ(g, 0, 0, r, '#f4fbff'); g.fillStyle = '#cfe6f2'; g.beginPath(); g.arc(r * .2, r * .25, r * .6, 0, 2.6); g.fill(); },
    feather: (g, r) => { g.beginPath(); g.moveTo(-r * 1.1, r * .2); g.quadraticCurveTo(0, -r * .9, r * 1.1, -r * .25); g.quadraticCurveTo(r * .2, r * .6, -r * 1.1, r * .2); pen(g, '#f5f7fb', r, .09); line(g, '#8fa3c4', r * .1, -r * 1.25, r * .28, r * .9, -r * .2); }, featherB: (g, r) => { g.beginPath(); g.moveTo(-r * 1.1, r * .2); g.quadraticCurveTo(0, -r * .9, r * 1.1, -r * .25); g.quadraticCurveTo(r * .2, r * .6, -r * 1.1, r * .2); pen(g, '#54618c', r, .09); line(g, '#c7d2ee', r * .1, -r * 1.25, r * .28, r * .9, -r * .2); }, wing: wing('#f5f7fb', '#9fb2d4'), wingA: wing('#f0b058', '#fff0c8'), wingB: wing('#4c5688', '#aab6e6'), wingC: wing('#ef8f6d', '#ffe3b8'), wingBr: wing('#a9794c', '#e8c89c'), cloud: (g, r) => { g.fillStyle = '#ffffffee'; for (const [x, y, k] of [[-.8, .15, .55], [.8, .15, .55], [-.25, -.2, .7], [.35, -.1, .65], [0, .2, .6]]) { g.beginPath(); g.arc(x * r, y * r, k * r, 0, 7); g.fill(); } }, mist: (g, r) => { g.fillStyle = '#eaf4f866'; for (const [x, y, k] of [[-.8, .1, .7], [.8, .1, .7], [0, -.1, .9]]) { g.beginPath(); g.arc(x * r, y * r, k * r, 0, 7); g.fill(); } }, kite: (g, r) => { poly(g, '#fff6e2', r, -.8, -1, .8, -1, .8, 1, -.8, 1); circ(g, 0, 0, r * .36, '#e2504f'); line(g, '#3f7fd9', r * .14, -r * .8, -r * .8, r * .8, -r * .8); line(g, INK, r * .07, 0, r, -r * .3, r * 1.6, r * .2, r * 2.1); }, beak: (g, r) => poly(g, '#f3b13c', r, -1, -.5, 1.1, 0, -1, .5),
    sun: (g, r) => { starP(g, '#ffb52e', r * 1.25, 12, .72); circ(g, 0, 0, r * .75, '#ffd95a'); shine(g, r); }, glow: glowBall('#ffd24a'), heat: glowBall('#ff9a4a'), flame: (g, r) => { g.beginPath(); g.moveTo(0, -r * 1.3); g.bezierCurveTo(r * .3, -r * .6, r, -r * .1, r * .75, r * .5); g.bezierCurveTo(r * .5, r * 1.1, -r * .5, r * 1.1, -r * .75, r * .5); g.bezierCurveTo(-r, -r * .1, -r * .3, -r * .2, 0, -r * 1.3); pen(g, '#f2662b', r); g.beginPath(); g.moveTo(0, -r * .4); g.quadraticCurveTo(r * .55, r * .3, 0, r * .85); g.quadraticCurveTo(-r * .55, r * .3, 0, -r * .4); g.fillStyle = '#ffd95a'; g.fill(); }, flameB: (g, r) => { g.beginPath(); g.moveTo(0, -r * 1.3); g.bezierCurveTo(r * .3, -r * .6, r, -r * .1, r * .75, r * .5); g.bezierCurveTo(r * .5, r * 1.1, -r * .5, r * 1.1, -r * .75, r * .5); g.bezierCurveTo(-r, -r * .1, -r * .3, -r * .2, 0, -r * 1.3); pen(g, '#3f8fe0', r); circ(g, 0, r * .35, r * .35, '#d4f2ff', 1); }, star: (g, r) => starP(g, '#ffe27a', r), spark: (g, r) => starP(g, '#ffffff', r, 4, .28), twinkle: (g, r) => starP(g, '#fff0a8', r, 4, .28), moon: (g, r) => { g.beginPath(); g.arc(0, 0, r, .7, 5.58); g.arc(r * .52, 0, r * .78, 5.15, 1.13, true); g.closePath(); pen(g, '#ffe89a', r); }, fly: (g, r) => { glowBall('#d6f26a')(g, r); ell(g, 0, 0, r * .3, r * .2, '#4a3a2a'); }, shade: (g, r) => glowBall('#4b3a86')(g, r), batw: (g, r) => poly(g, '#463a5e', r, 0, -.1, .35, -.5, 1.3, -.55, 1.05, .1, .7, 0, .45, .4, 0, .15, -.45, .4, -.7, 0, -1.05, .1, -1.3, -.55, -.35, -.5), claw: (g, r) => poly(g, '#f2ead8', r, -.4, .8, .2, -1.2, .45, .8), eye: (g, r) => { g.beginPath(); g.moveTo(-r * 1.2, 0); g.quadraticCurveTo(0, -r, r * 1.2, 0); g.quadraticCurveTo(0, r, -r * 1.2, 0); pen(g, '#fff6c8', r); circ(g, 0, 0, r * .42, '#3b2a55'); circ(g, -r * .12, -r * .14, r * .12, '#fff', 1); },
    note: (g, r) => { line(g, INK, r * .22, r * .35, r * .6, r * .35, -r, r * .9, -r * .6); ell(g, 0, r * .65, r * .45, r * .32, '#f2c14b', -.3); }, drum: (g, r) => { g.beginPath(); g.roundRect(-r * .95, -r * .6, r * 1.9, r * 1.3, r * .2); pen(g, '#c5423a', r); ell(g, 0, -r * .55, r * .95, r * .34, '#fff0cf'); circ(g, 0, r * .15, r * .22, '#3f7fd9'); }, janggu: (g, r) => { poly(g, '#a84a34', r, -1.1, -.7, -.2, -.2, .2, -.2, 1.1, -.7, 1.1, .7, .2, .2, -.2, .2, -1.1, .7); ell(g, -r * 1.1, 0, r * .22, r * .75, '#fff0cf'); ell(g, r * 1.1, 0, r * .22, r * .75, '#fff0cf'); }, bell: (g, r) => { g.beginPath(); g.moveTo(-r * .8, r * .6); g.quadraticCurveTo(-r * .7, -r, 0, -r); g.quadraticCurveTo(r * .7, -r, r * .8, r * .6); g.closePath(); pen(g, '#e9b93c', r); circ(g, 0, r * .75, r * .22, '#a8743f'); line(g, '#fff3b8', r * .12, -r * .4, r * .2, -r * .3, -r * .5); }, gong: (g, r) => { circ(g, 0, 0, r, '#d9a13a'); circ(g, 0, 0, r * .6, '#f0c566'); shine(g, r); }, moktak: (g, r) => { circ(g, 0, 0, r, '#a8693f'); line(g, INK, r * .2, -r * .6, r * .2, r * .6, r * .2); shine(g, r); }, zither: (g, r) => { poly(g, '#a8693f', r, -1.4, -.35, 1.4, -.35, 1.4, .45, -1.4, .45); for (let i = 0; i < 5; i++) line(g, '#fff0cf', r * .06, -r * 1.3, -r * .22 + i * r * .14, r * 1.3, -r * .22 + i * r * .14); },
    pestle: (g, r) => { g.beginPath(); g.roundRect(-r * .2, -r * 1.4, r * .4, r * 2.1, r * .15); pen(g, '#c08a4e', r); g.beginPath(); g.roundRect(-r * .48, r * .35, r * .96, r, r * .3); pen(g, '#a8693f', r); }, cane: (g, r) => { g.strokeStyle = INK; g.lineWidth = r * .42; g.lineCap = 'round'; for (const [c, w] of [[INK, .42], ['#b07a45', .26]]) { g.strokeStyle = c; g.lineWidth = r * w; g.beginPath(); g.moveTo(0, r * 1.3); g.lineTo(0, -r * .7); g.arc(r * .35, -r * .7, r * .35, Math.PI, 0); g.stroke(); } }, broom: (g, r) => { line(g, INK, r * .28, 0, -r * 1.4, 0, r * .2); line(g, '#b07a45', r * .16, 0, -r * 1.4, 0, r * .2); poly(g, '#dcb35a', r, -.25, .1, .25, .1, .7, 1.2, -.7, 1.2); line(g, '#c0413a', r * .14, -r * .35, r * .3, r * .35, r * .3); }, brush: (g, r) => { line(g, INK, r * .36, 0, -r * 1.4, 0, r * .2); line(g, '#c9a05a', r * .22, 0, -r * 1.4, 0, r * .2); g.beginPath(); g.moveTo(-r * .25, r * .15); g.quadraticCurveTo(-r * .4, r * .7, 0, r * 1.2); g.quadraticCurveTo(r * .4, r * .7, r * .25, r * .15); pen(g, '#2c2630', r); }, ink: (g, r) => { g.fillStyle = '#25202ad9'; g.beginPath(); g.arc(0, 0, r * .8, 0, 7); g.fill(); circ(g, r, r * .4, r * .25, '#25202ad9', 1); }, bow: (g, r) => { g.strokeStyle = INK; g.lineWidth = r * .32; g.beginPath(); g.arc(-r * .5, 0, r, -1.2, 1.2); g.stroke(); g.strokeStyle = '#c0613a'; g.lineWidth = r * .18; g.stroke(); line(g, '#fff6e2', r * .06, -r * .14, -r * .93, -r * .14, r * .93); }, arrow: (g, r) => { line(g, INK, r * .22, -r * 1.4, 0, r, 0); line(g, '#c9a05a', r * .11, -r * 1.4, 0, r, 0); poly(g, '#d8dde4', r, .9, -.3, 1.6, 0, .9, .3); poly(g, '#e2504f', r, -1.5, -.35, -1, 0, -1.5, .35, -1.3, 0); }, fan: (g, r) => { g.beginPath(); g.moveTo(0, r); g.arc(0, r, r * 1.9, -2.5, -.64); g.closePath(); pen(g, '#fff0cf', r); for (let i = 0; i < 6; i++) { const a = -2.4 + i * .33; line(g, '#c0613a', r * .07, 0, r, Math.cos(a) * r * 1.8, r + Math.sin(a) * r * 1.8); } circ(g, 0, r, r * .15, '#c0613a'); }, fanL: (g, r) => { g.beginPath(); g.moveTo(0, r); g.arc(0, r, r * 1.9, -2.5, -.64); g.closePath(); pen(g, '#8fc46a', r); for (let i = 0; i < 6; i++) { const a = -2.4 + i * .33; line(g, '#4f8a45', r * .07, 0, r, Math.cos(a) * r * 1.8, r + Math.sin(a) * r * 1.8); } },
    tile: (g, r) => { g.beginPath(); g.moveTo(-r, -r * .4); g.quadraticCurveTo(0, -r * 1.2, r, -r * .4); g.lineTo(r, r * .5); g.quadraticCurveTo(0, -r * .3, -r, r * .5); g.closePath(); pen(g, '#5b6470', r); line(g, '#96a1ae', r * .1, -r * .6, -r * .5, 0, -r * .8, r * .6, -r * .5); }, shingle: (g, r) => { poly(g, '#a9794c', r, -1, -.55, 1, -.55, 1, .55, -1, .55); line(g, '#7b5530', r * .08, -r * .8, -r * .1, r * .8, -r * .1); line(g, '#7b5530', r * .08, -r * .8, r * .25, r * .8, r * .25); }, brick: (g, r) => { poly(g, '#c26a4a', r, -1, -.5, 1, -.5, 1, .5, -1, .5); circ(g, 0, 0, r * .28, '#e8a98a'); }, block: (g, r) => { poly(g, '#b9b2a6', r, -1, -.65, 1, -.65, 1, .65, -1, .65); line(g, '#e6e0d4', r * .1, -r * .8, -r * .45, r * .8, -r * .45); }, seal: (g, r) => { g.beginPath(); g.roundRect(-r, -r, r * 2, r * 2, r * .2); g.fillStyle = '#c8323acc'; g.fill(); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * 1.5708); ell(g, 0, -r * .45, r * .2, r * .3, '#fff0e6'); g.restore(); } }, sealG: (g, r) => { g.beginPath(); g.roundRect(-r, -r, r * 2, r * 2, r * .2); pen(g, '#e9b93c', r); starP(g, '#fff3b8', r * .6, 8, .6); }, sealK: (g, r) => { g.beginPath(); g.roundRect(-r, -r, r * 2, r * 2, r * .15); pen(g, '#4a4650', r); g.fillStyle = '#f2ead8'; g.font = `900 ${r * 1.3}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('가', 0, r * .05); }, cake: (g, r) => { circ(g, 0, 0, r, '#fff6ea'); for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * 1.047); ell(g, 0, -r * .5, r * .13, r * .28, '#f2b8b0'); g.restore(); } circ(g, 0, 0, r * .16, '#8fc46a'); }, dango: (g, r) => { circ(g, 0, 0, r, '#e2b56a'); g.fillStyle = '#fff3d4'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(Math.cos(i * 2.4) * r * .6, Math.sin(i * 2.4) * r * .6, r * .1, 0, 7); g.fill(); } }, jar: (g, r) => { g.beginPath(); g.moveTo(-r * .4, -r); g.lineTo(r * .4, -r); g.bezierCurveTo(r * 1.3, -r * .5, r, r * .6, r * .4, r); g.lineTo(-r * .4, r); g.bezierCurveTo(-r, r * .6, -r * 1.3, -r * .5, -r * .4, -r); pen(g, '#dfeee6', r); line(g, '#8fb8a8', r * .1, -r * .8, 0, r * .8, 0); shine(g, r); }, lantern: (g, r) => { glowBall('#ffb35a')(g, r * 1.3); ell(g, 0, 0, r * .75, r * .9, '#f26b4a'); line(g, '#ffd75e', r * .12, 0, -r * .8, 0, r * .8); line(g, INK, r * .14, 0, -r * .9, 0, -r * 1.3); }, lamp: (g, r) => { glowBall('#ffe08a')(g, r * 1.3); poly(g, '#fff0cf', r, -.6, -.7, .6, -.7, .5, .7, -.5, .7); }, rope: (g, r) => { for (let i = -3; i < 4; i++) ell(g, i * r * .38, 0, r * .28, r * .2, i % 2 ? '#dcb35a' : '#c8983f', .6); }, knot: (g, r) => { ell(g, -r * .5, -r * .2, r * .45, r * .3, '#d8455a', .6); ell(g, r * .5, -r * .2, r * .45, r * .3, '#d8455a', -.6); circ(g, 0, 0, r * .3, '#e9b93c'); line(g, '#d8455a', r * .18, -r * .1, r * .3, -r * .25, r * 1.3); line(g, '#d8455a', r * .18, r * .1, r * .3, r * .25, r * 1.3); }, weave: (g, r) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#dcb35a' : '#a84a5a'; g.fillRect(-r + i * r * .5, -r + j * r * .5, r * .5, r * .5); } g.strokeStyle = INK; g.lineWidth = r * .1; g.strokeRect(-r, -r, r * 2, r * 2); }, wheel: (g, r) => { circ(g, 0, 0, r, '#b07a45'); circ(g, 0, 0, r * .72, '#f4e3bf'); for (let i = 0; i < 4; i++) line(g, '#8a5a34', r * .16, Math.cos(i * .785) * r * .75, Math.sin(i * .785) * r * .75, -Math.cos(i * .785) * r * .75, -Math.sin(i * .785) * r * .75); circ(g, 0, 0, r * .22, '#8a5a34'); }, hat: (g, r) => { ell(g, 0, r * .35, r * 1.3, r * .35, '#dcb35a'); poly(g, '#e8c676', r, -.8, .3, 0, -.9, .8, .3); }, cap: (g, r) => { ell(g, 0, r * .4, r * 1.25, r * .32, '#3b3540'); g.beginPath(); g.ellipse(0, r * .3, r * .65, r * .95, 0, Math.PI, 0); g.closePath(); pen(g, '#4b4452', r); circ(g, 0, -r * .7, r * .2, '#d8455a'); }, spoon: (g, r) => { line(g, INK, r * .28, 0, r * 1.3, 0, -r * .2); line(g, '#e9c46a', r * .16, 0, r * 1.3, 0, -r * .2); ell(g, 0, -r * .65, r * .5, r * .65, '#f0cf7c'); }, flag: (g, r) => { line(g, INK, r * .16, -r * .9, r * 1.3, -r * .9, -r * 1.2); ['#3f7fd9', '#e2504f', '#f4c542', '#fffaf0', '#4a4650'].forEach((c, i) => { g.fillStyle = c; g.fillRect(-r * .85, -r * 1.15 + i * r * .28, r * 1.6, r * .28); }); g.strokeStyle = INK; g.lineWidth = r * .1; g.strokeRect(-r * .85, -r * 1.15, r * 1.6, r * 1.4); }, mat: (g, r) => { poly(g, '#dcc07a', r, -1.2, -.6, 1.2, -.6, 1.2, .6, -1.2, .6); for (let i = -2; i < 3; i++) line(g, '#a8693f', r * .07, i * r * .45, -r * .55, i * r * .45, r * .55); }, sled: (g, r) => { poly(g, '#b98a55', r, -1.4, .1, 1, .1, 1.5, -.4, 1.5, 0, 1.1, .45, -1.4, .45); }, spec: (g, r) => { for (const x of [-.6, .6]) { g.beginPath(); g.arc(x * r, 0, r * .5, 0, 7); g.fillStyle = '#d9f2ff99'; g.fill(); g.strokeStyle = INK; g.lineWidth = r * .14; g.stroke(); } line(g, INK, r * .14, -r * .12, 0, r * .12, 0); }, gate: (g, r) => { line(g, INK, r * .3, -r, r, -r, -r); line(g, INK, r * .3, r, r, r, -r); line(g, '#d8455a', r * .2, -r, r, -r, -r); line(g, '#d8455a', r * .2, r, r, r, -r); line(g, '#d8455a', r * .18, -r * 1.1, -r * .6, r * 1.1, -r * .6); line(g, '#d8455a', r * .18, -r * 1.1, -r * .2, r * 1.1, -r * .2); }, bars: (g, r) => { for (const y of [-.6, 0, .6]) { line(g, INK, r * .34, -r * 1.3, y * r, r * 1.3, y * r); line(g, '#b98a55', r * .2, -r * 1.3, y * r, r * 1.3, y * r); } }, jangs: (g, r) => { g.beginPath(); g.roundRect(-r * .5, -r * 1.2, r, r * 2.4, r * .25); pen(g, '#b9773f', r); circ(g, -r * .2, -r * .5, r * .15, '#fff'); circ(g, r * .2, -r * .5, r * .15, '#fff'); circ(g, -r * .2, -r * .5, r * .06, INK, 1); circ(g, r * .2, -r * .5, r * .06, INK, 1); line(g, INK, r * .1, -r * .22, r * .05, r * .22, r * .05); }, egg: (g, r) => ell(g, 0, 0, r * .75, r, '#fff6ea'), pouch: (g, r) => { circ(g, 0, r * .15, r * .9, '#d8455a'); poly(g, '#e9b93c', r, -.5, -.6, .5, -.6, .7, -1.1, -.7, -1.1); }, clod: (g, r) => circ(g, 0, 0, r, '#9a7048'), crystal: (g, r) => { poly(g, '#b98be0', r, 0, -1.2, .55, -.4, .4, .9, -.4, .9, -.55, -.4); line(g, '#f0e0ff', r * .12, -r * .15, -r * .7, -r * .15, r * .7); }, goldd: (g, r) => poly(g, '#f2c83c', r, 0, -1, .8, 0, 0, 1, -.8, 0), stripe: (g, r) => { circ(g, 0, 0, r, '#e8a24a'); g.fillStyle = INK; for (const [x, y] of [[-.4, -.3], [.4, -.2], [0, .35]]) { g.beginPath(); g.arc(x * r, y * r, r * .2, 0, 7); g.fill(); } }, print: (g, r) => { ell(g, 0, r * .3, r * .6, r * .5, '#7b5a3c'); for (const x of [-.55, 0, .55]) ell(g, x * r, -r * .45, r * .2, r * .32, '#7b5a3c'); }, heart: (g, r) => { g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * 1.6, -r * .2, -r * .7, -r * 1.2, 0, -r * .4); g.bezierCurveTo(r * .7, -r * 1.2, r * 1.6, -r * .2, 0, r); pen(g, '#f58fb0', r); }, zz: (g, r) => { line(g, INK, r * .34, -r * .6, -r * .7, r * .6, -r * .7, -r * .6, r * .7, r * .6, r * .7); line(g, '#cfc4ff', r * .18, -r * .6, -r * .7, r * .6, -r * .7, -r * .6, r * .7, r * .6, r * .7); }, sweat: (g, r) => O.drop(g, r * .7), fist: (g, r) => { circ(g, 0, 0, r, '#fff3d4'); }, scale: (g, r) => { g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.lineTo(0, -r * .8); g.closePath(); pen(g, '#9fd8ee', r); shine(g, r, 0, .2); }, hoof: (g, r) => { g.beginPath(); g.arc(0, 0, r, Math.PI * .2, Math.PI * .8, true); g.strokeStyle = INK; g.lineWidth = r * .5; g.stroke(); g.strokeStyle = '#b98a55'; g.lineWidth = r * .3; g.stroke(); }
  };

  // ── 지피티 그림(2027-01-01 18:40 "너무 단순해서 퀄리티가 떨어져보여"): 물건 판 fx_o0~5·ox, 타격 연속 그림 fx_t0~3, 움직임 fx_m, 빛 fx_g. 아직 안 받은 판은 코드 그림으로 대신한다
  const SH = { o0: [6, 168, 'sun sunfl note fan fanL grain mint yuja persim melon apple peach straw salt tanger print acorn pine leaf leafR leafY ginkgo log moss'], o1: [6, 168, 'jangs branch petal petalW petalR petalY petalV flower flowerR flowerW flowerV bud pestle claw beak fist drum janggu gong bell moktak zither plum walnut'], o2: [6, 168, 'rock pebble clod mud sand dolmen cairn pillar mill peak block brick tile shingle crystal jar gate bars wheel cane brush ink seal sealG'], o3: [6, 168, 'sealK spoon flag sled broom hat cap mat weave knot rope lantern spec pouch heart zz eye cake dango stripe hoof burr chest seed'], o4: [6, 168, 'drop bubble foam shell conch sucker kelp boat oar buoy light scale pad fluff snow snowball ice icicle needle thorn hair venom fence arrow'], o5: [6, 168, 'bow kite moon feather featherB wing wingA wingB wingC wingBr batw cloud dust mist smoke leafpile Splash Wave Tornado Jet Crack Dustring Vine Root'], ox: [4, 256, 'TeethU TeethD Pincer Stroke Silk RopeL Dial Spikes'], m: [4, 340, 'Claw3 Crescent Beam Speed Ring Flat Pillar Gust glow heat FlameX shade'], g: [4, 340, 'star twinkle spark pollen goldd fly flame flameB Milky Rainbow SmokeP Whirl'], t0: [4, 340, ''], t1: [4, 340, ''], t2: [4, 340, ''], t3: [4, 340, ''] };
  const AT = {}, IM = {}; for (const k in SH) SH[k][2].split(' ').forEach((n, i) => { if (n) AT[n] = [k, i]; });
  const sheetOf = (k) => { if (!IM[k]) { const i = (IM[k] = new Image()); i.decoding = 'async'; i.src = U(`img/fx_${k}.webp`); } return IM[k]; }, okS = (k) => { const i = sheetOf(k); return i.complete && i.naturalWidth > 0; };
  const TC = new Map(); // 빛깔을 바꾼 칸: 흰 심은 그대로, 나머지만 속성 빛깔로
  const cell = (k, i, tint) => { if (!okS(k)) return null; const [c, z] = SH[k], sx = (i % c) * z, sy = ((i / c) | 0) * z; if (!tint) return [IM[k], sx, sy, z]; const key = k + i + tint; let q = TC.get(key); if (!q) { if (TC.size > 40) TC.delete(TC.keys().next().value); q = document.createElement('canvas'); q.width = q.height = z; const h = q.getContext('2d'); h.drawImage(IM[k], sx, sy, z, z, 0, 0, z, z); h.globalCompositeOperation = 'color'; h.fillStyle = tint; h.fillRect(0, 0, z, z); h.globalCompositeOperation = 'destination-in'; h.drawImage(IM[k], sx, sy, z, z, 0, 0, z, z); TC.set(key, q); } return [q, 0, 0, z]; };
  const TURN = { brush: -.785, cane: -.785, oar: 2.356, broom: 2.356, spoon: 2.356, needle: .785, thorn: -.785, branch: -.6 }, FLIP = { beak: 1 }, BIGR = { dust: 1.25, mist: 1.3, cloud: 1.2, smoke: 1.2, glow: 1.25, heat: 1.2, shade: 1.35, twinkle: 1.5, spark: 1.35, star: 1.25, pollen: 1.5, goldd: 1.5, fly: 1.3, flame: 1.25, flameB: 1.25, needle: 1.15 };
  for (const n in AT) { const old = O[n]; if (!old && !/^[a-z]/.test(n)) continue; O[n] = (g, r) => { const q = cell(...AT[n]); if (!q) return old && old(g, r); const s = r * 1.22 * (BIGR[n] || 1); if (FLIP[n]) g.scale(-1, 1); if (TURN[n]) g.rotate(TURN[n]); g.drawImage(q[0], q[1], q[2], q[3], q[3], -s, -s, s * 2, s * 2); }; }
  const warm = () => { const L = Object.keys(SH); let i = 0; const go = () => { if (i >= L.length) return; const im = sheetOf(L[i++]); im.complete ? go() : (im.onload = im.onerror = go); }; go(); };
  // ── 표
  const TABLE = `볕부딪기 한낮돌진|dash|sun
햇살방울|throw3|glow
아지랑이걸음|dash|heat
볕뉘비추기|beam|glow
땡볕쬐기 한여름볕살|sunray|sun
해바라기하기|aura|sunfl
눈부신볕|flash|spark
부뚜막돌진|dash|flame
해돋이돌격|risebig|sun
정오의햇발|rain|glow
맴맴떨림|ring|note
칠성 반짝|stars|star
그물날개스치기|slash|wing
긴꼬리휘감기|tail|flame
뒷다리팔짝|stomp|dust
긴꽁지부채|swing|fan
은이삭물결|gust|grain
울퉁껍질향|gust|mint|yuja
붉은점날갯짓|gust|petalR|wing
홍시톡|throw|persim
참외데굴|roll|melon
능금데굴|roll|apple
대모빛날개|dash|wingA
천도구르기|roll|peach
짚날개펄럭|gust|straw
소금알튀기기|spray|salt
불꽃꽁지|throw3|flame
귤굴리기|roll|tanger
세발딛기|stomp|print
일곱빛다리|rainbow|spark
불씨지키기|throw3|flame|glow
노을가슴 치기|slash|heat
도토리팔매|throw3|acorn
솔잎날림|spray|pine
덤불뛰기|dash|leaf
통나무밀기|roll|log
숲내음|gust|mint
칡넝쿨감기|vine|leaf
이끼덮기|aura|moss
나무그늘쉬기|aura|leaf
장승밀치기|dash|jangs
솔바람몰이|gust|pine
천년줄기치기|swing|branch
온숲울림|ring|leaf
한삼 뿌리기|ribbon|petalW
말린꼬리퉁|tail|acorn
들창코밀기|dash|dust
절구 휘두르기|swing|pestle
외뿔들어올리기|risebig|claw
여덟빛날갯짓|gust|wingC|petalY
북 둥둥 북둥|drum|drum
푸조열매던지기 팽열매던지기|throw3|plum
동백꽃송이|spray|flowerR|petalR
돌담감기|stack|rock
은행잎부채|spray|ginkgo
솔잎우산|spray|pine|leaf
너털웃음|ring|note|leaf
달빛활공|glide|wingB|moon
절벽뿌리|vine|branch
연꼬리휘감기|tail|kite
느티그늘|spray|leaf|leafY
한쌍잎부채|swing|fanL
매듭술날리기|spray|knot
백자껍질빛|beam|jar
돌단쌓기 성돌쌓기|stack|block
각궁당기기|arrow|arrow
홍살쪼기|peck|gate
지팡이짚기|swing|cane
목탁두드리기|drum|moktak
붉은결비틀기|vortex|leafR
붓끝긋기 추사한획|ink|brush
가지들기 휜가지치기 꽃가지치기|swing|branch
장승눈부릅|stare|jangs|eye
호두굴리기|roll|walnut
금테반짝|stars|twinkle|goldd
반달받기|throw|moon
비자던지기|throw3|seed|leaf
정낭걸기|stack|bars
보라솔방울|throw3|plum|pine
바람누운가지|gust|branch|leaf
채상엮기|weavef|weave
외뿔빛|beam|twinkle
꽃망울톡|peck|bud
꽃잎흩기|spray|petal
나비걸음|dash|wingC
꽃내음퍼짐|ring|flower
송홧가루날림|gust|pollen
꽃단장|aura|flower
졸음향기 졸음소리 자장노래|sleep|zz|flowerV
화관돌진 꽃가마돌격|dash|flower
봄꽃소나기|rain|petal|flower
온들꽃잔치|rise|flower|flowerV
붉은꽃심빛|beam|petalR
홀씨우산|gust|fluff
줄무늬엉덩방아|stomp|petalY
연밥알톡톡|throw3|seed|pad
분홍꽃술톡|spray|petal|flower
주홍꽃잎춤|vortex|petalR
초롱불빛|throw3|lantern
보랏빛꽃이삭|spray|petalV|flowerV
목련꽃잎비|rain|petalW
해시계그림자|clock|sun
벽돌꽃받침|stack|brick
지붕돌겹치기|stack|tile
미선부치기|swing|fan|petalW
매화도장|stamp|seal|petal
맷방석펴기|throw|mat
꽃씨틔우기|rise|flower|seed
바람 향기|gust|petal|mint
물주머니 톡|throw3|drop|bubble
바위 매달리기|throw|rock|flowerW
잎모자 펄럭|gust|leaf|hat
물장구|splash|drop
이슬방울|throw3|drop
여울달리기 큰물거스르기|dash|foam
징검다리뛰기|skip|pebble
개울물줄기|jet|drop
물안개|fog|mist
연잎우산|aura|pad
샘물축이기|aura|drop
물레방아치기|spin|wheel|drop
소나기몰이|rain|drop|cloud
장맛비쏟기|flood|drop
색동날개바람|gust|wingC|petalY
큰귀펄럭|gust|dust
물결꽁지|splash|drop|scale
소금배 젓기|wave|boat
줄 당기기|ropef|rope
방짜 울림|drum|gong
긴수염찰싹|tail|drop
큰입쩝|bite|drop
눈송이날갯짓|gust|snow|wing
여울거슬러뛰기|arcjump|foam
잿빛학춤|glide|feather
물보라꼬리|tail|foam
돌틈숨바꼭질|throw3|pebble|bubble
모래체질|gust|sand
귀부버티기|dash|block
금박찍기|stamp|sealG|twinkle
성가퀴뜀|skip|block
뱀꼬리감기|vine|scale
수레바퀴무늬 물레돌기|spin|wheel
활자찍기|stamp|sealK|ink
떡살찍기|stamp|cake
허벅지기|splash|drop|jar
구름깃펴기|glide|cloud|feather
먹번지기 사라지는먹|inkspread|ink
이삭숙이기|swing|grain
자갈 종종걸음|peck|pebble
꼬리 물장구|splash|drop|foam
조가비치기|throw|shell
짠물뿌리기|spray|drop|salt
물마루타기 파도타고쿵|surfin|foam
갯바위부딪기|dash|rock
너울밀기 밀물몰이 용궁너울|wave|foam
소금기스미기 짠물적시기|wave|salt
조가비갑옷|aura|shell
깊은물질|risebig|bubble|drop
고래등치기|stomp|foam
뿌우|ring|foam
껍데기데굴|roll|conch
빨판뽁뽁|peck|sucker
은비늘반짝|spray|scale|spark
껍데기딱딱|clap|shell
집게발싹둑 큰턱집게|pincer|claw
부채다리물결|wave|kelp
둥근이마퐁|dash|bubble
푸른등돌진|dash|scale
등대 깜빡|beacon|light
바위틈물줄기|jet|drop|rock
인화무늬찍기|stamp|seal|drop
노젓기|swing|oar|drop
세잎등구르기|roll|kelp
푸른비늘물결|wave|scale
놋숟가락뜨기|swing|spoon|drop
띠배띄우기|wave|boat
둥근깃펴기|glide|feather
테왁띄우기|throw|buoy|drop
오색깃발들기|swing|flag
뻘배밀기|roll|sled|mud
윤슬물길|surfin|twinkle
돌에 찰싹|splash|drop|rock
촉수 활짝|ring|kelp
조약돌던짐|throw3|pebble
흙먼지일기|gust|dust
자갈미끄럼|dash|pebble
돌담밀기|dash|block
흙물결|quake|clod
고인돌내리기|slam|dolmen
돌탑쌓기|aura|cairn
진흙발목 삽손파올리기|rise|mud
맷돌돌리기|spin|mill
땅속울림 지신밟기|quake|dust
너덜쏟기|avalanche|rock
반짝진흙길|wave|mud|twinkle
돌발자국쿵|stomp|print
보랏빛반짝|spray|crystal
새김 울림|ring|block
흙덩이 콩콩|bounce|clod
너덜구르기|roll|rock
촉촉이끼뿜기|spray|moss|drop
장구울음|drum|janggu
방울울림 방울딸랑 풍경딸랑|drum|bell
물레돌리기|spin|jar
너와겹치기|stack|shingle
여섯봉세우기|rise|peak
금돌기뿜기|spray|goldd
쇠삼키기|bite|goldd
호피무늬숨기|vortex|stripe
바람결쓸기|gust|sand|dust
불꽃털세우기|spray|flame
짚주저리쓰기|gust|straw|hat
말귀쫑긋|stomp|hoof
육각기둥세우기 기둥바위기울이기|slam|pillar
벙거지돌받기 벙거지박치기|throw|cap
돌하나얹기|slam|cairn
흰띠데굴|roll|pebble
돌길트기|crack|rock
돌굴리기|roll|rock
경단 굴리기|roll|dango
외줄 미끄럼|dash|rope
부리콕콕 노란부리 찍기|peck|beak
실바람|gust|spark
바람새치기|dash|feather
깃날스치기|slash|feather
맴돌이바람|vortex|leaf
된서리바람|gust|snow
바람길타기|aura|feather
깃털날림|spray|feather
내리꽂이 흰깃내리꽂기|dive|feather
높새바람|gust|leafY
방패연돌격|dash|kite
하늬큰바람|vortex|cloud
붉은술이마받기|dash|knot
흰어깨밀치기|dash|wing
볼점콩콩|peck|fist
갈래꽁지치기|slash|featherB
바닷바람타기|glide|wing|foam
물보라낚아채기|dive|foam
떼지어맴돌기|flock|wingB
구름 박차기|dive|cloud
나무사이스치기|dash|leaf|feather
박씨물어오기|throw3|seed|spark
돗자리날개치기|swing|mat
노고지리솟기|risebig|feather
설피디디기|stomp|snow
당간세우기|slam|flag
키까부르기|gust|grain|dust
갈옷날개|dash|wingBr
돌날개펴기|gust|pebble|wingBr
오방깃펴기|gust|flag|feather
구름바람길|dive|cloud|feather
벼랑 박차기|dive|rock
그늘손톱 붓점할퀴기|slash|shade
반디톡|throw3|fly
살금덮치기 담벼락기습|ambush|shade
초승달베기|crescent|moon
달무리비춤|ring|moon
부엉이눈|aura|eye
도깨비씨름|dash|flameB
별무리쏟기|rain|star
그믐밤덮기|dark|shade
미리내물결|milky|star
가야금 뜯기|ring|note|zither
흰줄이마받기|dash|shade
노을꼬리치기|tail|heat
별빛 모으기|stars|star|spark
소리없는날개|glide|wingB
별똥줄기|comet|star
안경반짝|flash|spec
메밀꽃흩기|spray|flowerW
복박쥐날기|flock|batw
쇠뿔받기|dash|claw
반딧불깜빡|flock|fly
푸른불깜빡|throw3|flameB
곳간채우기|throw3|pouch
삿갓쓰기|throw|hat
빗자루쓸기|swing|broom|dust
낙엽 속 숨기|vortex|leafR|leafY
가시콕 풀숲따끔 쏘는침|peck|needle
잔가시날림|spray|thorn
밤송이데굴|roll|burr
쐐기털날림|gust|hair
가시곤두|aura|thorn
가시독바르기|vine|venom
탱자울치기 가시울타리|stack|fence
찔레덤불솟기|rise|thorn|flowerW
엄나무돌격|dash|thorn
가시소나기|rain|thorn
붉은목세우기|ring|petalR
가시공구르기|roll|burr
노란띠돌진|dash|goldd
두집게만세|clap|claw
낫앞발긋기|crescent|claw
볼록배튕기기|bounce|bubble
섶엮기|weavef|straw
알밤던지기|throw3|chest
백다리달음|peck|print
망사리가시|net|thorn
고드름콕|throw3|icicle
서리입김|gust|snow
살얼음미끄럼|dash|ice
얼음날긋기|slash|ice
싸락눈뿌리기|spray|snowball
얼음골찬김|fog|snow
빙판타기|aura|ice
손발시림|spray|snow|ice
고드름우박|rain|icicle
눈보라몰이|blizzard|snow
얼음장깨기|crack|ice
한겨울눈사태|avalanche|snowball
툭치기 잽싼걸음 온몸밀기|dash|fist
외침 메아리치기|ring|note
딴지걸기|tail|dust
기지개 숨돌리기 숨모으기|aura|spark
눈싸움걸기|stare|eye|spark
바짝엎드리기|aura|block
씨름한판|dash|dust
풍물한마당|drum|drum|gong
빈틈노리기|flock|spark
딴청부리기|ring|note|heart
볼부풀리기|bounce|heart
종종걸음|aura|dust
한삼 큰춤|ribbon|petalW
뿌우우우|ring|conch
북두칠성 내림|stars|star
열두 줄 산조|ring|note|zither
소금배 물길|wave|salt
영산 큰줄 당기기|ropef|rope
방짜 징 울림|drum|gong
떡 던지기|throw3|cake
의병 북 울림|drum|drum|flag
천마도 날아오름|risebig|cloud
낙동강 내리꽂기|dive|beak
뱃길 향기바람|gust|petalY
노을 날개 내리꽂기|dive|heat
큰 경단 굴리기|roll|dango
벼랑 번개꽂기|dive|claw
다친 척 속이기|ambush|featherB
밀물 버티기|wave|shell
외줄 감아치기|ropef|rope
산호숲 물결|wave|kelp
물주머니 와르르|rain|pouch
흰 꽃 폭포|avalanche|flowerW
분홍송이 활짝|aura|flower
숲그늘 꽃피우기|aura|flowerV
골짜기 물돌이|vortex|drop
살얼음 비늘빛|beam|ice
얼음돛 가르기|slash|ice
눈방울 떨구기|rain|snowball
눈더미 털기|avalanche|snowball
얼음깨기 꽃망울|crack|ice|bud
금빛 눈녹임|sunray|glow|snow
모래 튕기기|spray|sand
얼룩물결 휘감기|vine|scale
또르르 꼬리말기|roll|stripe
고리꼬리 튕기기|tail|stripe
낙엽 이불|avalanche|leafR
섬봉우리 울림|quake|peak
세잎 바람|gust|leafY
곶자왈 숨결|fog|mist
찬물 튀기기|throw3|drop
여울 거스르기|surfin|drop
자갈 헤집기|spray|pebble
마디띠 채찍|tail|needle`.split('\n').map((l) => l.split('|'));
  const ALLMV = Array.isArray(DATA.moves) ? DATA.moves : DATA.moves?.list || DATA.moves?.moves || Object.values(DATA.moves || {});
  const NM = {}; { const all = [...new Set(ALLMV.map((m) => m.name))]; for (const [ns, sc, a, b] of TABLE) { let s = ns; for (const n of all.filter((n) => n.includes(' ')).sort((x, y) => y.length - x.length)) if (s.includes(n)) { NM[n] = [sc, a, b]; s = s.replace(n, ''); } for (const n of s.split(' ')) if (n) NM[n] = [sc, a, b]; } }
  const TY = { 햇살: ['glow', 'flame'], 숲: ['leaf', 'acorn'], 꽃: ['petal', 'flower'], 민물: ['drop', 'bubble'], 바다: ['foam', 'shell'], 흙돌: ['rock', 'pebble'], 하늘: ['feather', 'cloud'], 밤: ['shade', 'star'], 가시: ['thorn', 'needle'], 얼음: ['ice', 'snow'], 기본: ['fist', 'spark'] };
  const MO = { 들이받기: 'dash', 날리기: 'throw3', 뿌리기: 'spray', 할퀴기: 'slash', 고리: 'ring', 바람: 'gust', 물결: 'wave', 빛줄기: 'beam', 떨어뜨리기: 'rain', 감싸기: 'aura', 솟아오르기: 'rise', 휘감기: 'vine' };
  const byId = {}; for (const m of ALLMV) byId[m.id] = m;
  const pickOf = (mv, motion, type) => NM[mv?.name] || NM[byId[mv?.growsFrom]?.name] || [MO[motion] || 'dash', ...(TY[type] || TY.기본)];
  const LONG = { rain: 1100, wave: 1150, flood: 1200, avalanche: 1200, blizzard: 1200, vortex: 1050, slam: 950, dark: 1150, milky: 1200, dive: 1000, surfin: 1100, stack: 1000, rainbow: 1100, stars: 1150, sleep: 1100, quake: 1000, drum: 1000, flock: 1050, comet: 950, risebig: 950, clock: 1100, sunray: 1050, glide: 950, inkspread: 1000 };
  const TINT = { dark: '#150f3a', milky: '#1b1a4c', stars: '#1b1a4c', comet: '#1b1a4c', crescent: '#1b1a4c', ambush: '#150f3a', blizzard: '#cfe8f6', fog: '#e6f0f4', sunray: '#ffb84a', flash: '#ffffff', flood: '#1d4f86', beacon: '#14264a', clock: '#8a5a2a', sleep: '#3a2f6e' };
  const HK = { 햇살: ['t0', 0], 숲: ['t0', 1], 꽃: ['t0', 2], 민물: ['t1', 0], 바다: ['t1', 1], 흙돌: ['t1', 2], 하늘: ['t2', 0], 밤: ['t2', 1], 가시: ['t2', 2], 얼음: ['t3', 0], 기본: ['t3', 1] };
  async function play(B, mv, motion, type, mine, self) {
    { const [, a, b] = pickOf(mv, motion, type), need = [...new Set(['m', 'g', 'o5', 'ox', HK[type]?.[0] || 't3', AT[a]?.[0], AT[b]?.[0]].filter(Boolean))].filter((k) => !okS(k)); if (need.length) await Promise.race([Promise.all(need.map((k) => sheetOf(k).decode().catch(() => 0))), new Promise((r) => setTimeout(r, 900))]); }
    const cv = $('#battle canvas'), g = cv.getContext('2d'), W = (cv.width = cv.clientWidth), H = (cv.height = cv.clientHeight), A = B.at(mine ? '#mine' : '#foe'), D = self ? A : B.at(mine ? '#foe' : '#mine'), sz = D[2] / 2, col = TYPE[type] || TYPE.기본, me = mine ? $('#mine') : $('#foe'), host = $('#battle');
    let [sc, a, b] = pickOf(mv, motion, type); if (self && !['aura', 'ring', 'drum', 'bounce', 'stare', 'sleep'].includes(sc)) sc = 'aura'; const big = mv?.growsFrom || (mv?.power || 0) >= 90 ? 1 : 0, K = big ? 1.3 : 1, oa = O[a] || O.spark, ob = O[b] || oa, dir = D[0] >= A[0] ? 1 : -1, gy = D[1] + sz * .85, N = big ? 26 : 17, T = OPT.fast ? 420 : (LONG[sc] || 860) * (big ? 1.12 : 1), P = Array.from({ length: N }, (_, i) => ({ a: i / N * TAU + R() * .4, r: R(), s: .6 + R() * .7, q: R() * TAU, k: i / N }));
    Sound.fx({ drum: a === 'bell' || a === 'gong' ? 'chime' : 'heavy', quake: 'heavy', slam: 'rock', stomp: 'heavy', gust: 'wind', vortex: 'wind', dive: 'wind', glide: 'wind', wave: 'water', jet: 'water', flood: 'water', surfin: 'water', splash: 'water', slash: 'slash', crescent: 'slash', bite: 'slash' }[sc] || { 민물: 'water', 바다: 'water', 숲: 'leaf', 꽃: 'leaf', 하늘: 'wind', 얼음: 'wind', 흙돌: 'rock', 가시: 'poison', 햇살: 'light', 밤: 'dark' }[type] || (sc === 'aura' ? 'power' : 'slash'));
    // 몸으로 부딪치는 기술: 뒤로 물러섰다가 달려가 부딪고, 부딪는 순간 잠깐 멈췄다가 상대가 밀려난다(사용자 2027-01-02 21:14)
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || OPT.calm, body = !self && !calm && ['dash', 'bite', 'clap', 'tail', 'peck', 'pincer', 'slash', 'crescent', 'ambush'].includes(sc), pow = !self && (!mv || mv.power > 0), at0 = body ? .42 : .5;
    { const V = [D[0] - A[0], D[1] - A[1]], n = Math.hypot(...V) || 1, u = [V[0] / n, V[1] / n], far = mine ? .64 : 1.5, go = Math.max(0, n - sz * .9), tf = (x, y, a, b2 = a, r = 0) => `translate(${x}px,${y}px) rotate(${r}deg) scale(${a},${b2})`, B0 = tf(0, 0, 1), C = tf(u[0] * go, u[1] * go, far, far, dir * 9);
      if (body) me.animate([{ transform: B0, offset: 0, easing: 'ease-out' }, { transform: tf(-u[0] * sz * .3, -u[1] * sz * .3, 1.08, .9, -dir * 7), offset: .2, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: C, offset: at0 }, { transform: C, offset: at0 + .09, easing: 'ease-out' }, { transform: tf(u[0] * go * .45, u[1] * go * .45 - sz * .3, (1 + far) / 2), offset: .76, easing: 'ease-in' }, { transform: tf(0, 0, 1.05, .94), offset: .93 }, { transform: B0, offset: 1 }], { duration: T });
      if (pow) { B.struck = 1; const to = mine ? $('#foe') : $('#mine'), q = (big ? .42 : .3) * sz * 1.4, hold = 90; setTimeout(() => { Sound.fx(big ? 'heavy' : 'hit'); if (calm) return; to.animate([{ transform: B0, filter: 'brightness(3) saturate(.2)', offset: 0 }, { transform: tf(u[0] * q * .12, u[1] * q * .12, .9, 1.06), filter: 'brightness(3) saturate(.2)', offset: .17, easing: 'ease-out' }, { transform: tf(u[0] * q, u[1] * q * .5 - sz * .1, 1.04, .94, dir * 11), filter: 'brightness(1.25)', offset: .42 }, { transform: tf(u[0] * q * .55, 0, .97, 1.03, -dir * 4), filter: 'none', offset: .66 }, { transform: B0, filter: 'none', offset: 1 }], { duration: 540 });
        host.animate([{ scale: 1 }, { scale: big ? 1.05 : 1.025, offset: .18 }, { scale: 1 }], { duration: 300, easing: 'ease-out' }); if (body) shake(big ? 15 : 9); }, T * at0 + (body ? 0 : hold * .2)); } }
    // 원근: 내 쪽(가까운 곳)에서는 크게, 상대 쪽(먼 곳)에서는 작게(사용자 21:59)
    const nearX = B.at('#mine')[0], farX = B.at('#foe')[0], zoom = (x) => { const q = Math.max(0, Math.min(1, (x - nearX) / ((farX - nearX) || 1))), a = mine ? 1.45 : 1, b = mine ? 1 : .72; return a + (b - a) * q; };
    const ob1 = (f, x, y, r, al = 1, rot = 0, sx = 1) => { if (al <= 0 || r <= 0) return; g.save(); g.globalAlpha = Math.min(1, al); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1) g.scale(sx, 1); f(g, r * K * zoom(x)); g.restore(); };
    const mix = (k, h = 0) => [A[0] + (D[0] - A[0]) * k, A[1] + (D[1] - A[1]) * k - Math.sin(k * Math.PI) * h], ease = (k) => 1 - (1 - k) ** 3, cl = (k) => Math.max(0, Math.min(1, k)), ang = Math.atan2(D[1] - A[1], D[0] - A[0]), R0 = sz * .17;
    const burst = (k, f = oa, n = N, r = R0) => { if (k <= 0 || k > 1) return; for (let i = 0; i < n; i++) { const p = P[i % N], d = sz * (.3 + ease(k) * 1.1 * p.s); ob1(f, D[0] + Math.cos(p.a) * d, D[1] + Math.sin(p.a) * d * .8 + k * k * sz * .5, r * p.s * (1 - k * .4), 1.25 - k * 1.25, p.q + k * 5); } };
    let hit = (k, c = col) => { if (k <= 0 || k > 1) return; g.save(); g.translate(D[0], D[1]); g.globalAlpha = 1 - k; const r = sz * (.35 + ease(k) * .75) * K; g.beginPath(); for (let i = 0; i < 20; i++) { const q = i % 2 ? r * .5 : r * (.85 + (i % 3) * .14), a = i * Math.PI / 10 + .2; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = '#fffbe8'; g.strokeStyle = c; g.lineWidth = 6; g.lineJoin = 'round'; g.fill(); g.stroke(); g.restore(); };
    let shock = (k, x = D[0], y = gy, c = '#fff6d8') => { if (k <= 0 || k > 1) return; g.globalAlpha = (1 - k) * .9; g.strokeStyle = c; g.lineWidth = 9 * (1 - k) + 1; g.beginPath(); g.ellipse(x, y, sz * (.3 + k * 1.4) * K, sz * (.1 + k * .38) * K, 0, 0, 7); g.stroke(); g.globalAlpha = 1; };
    let speed = (k, c = '#ffffff') => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 9; i++) { const o = (i - 4) * sz * .2, [x, y] = mix(cl(k * 1.3 - .05 * (i % 4))); g.globalAlpha = .75 * (1 - k); line(g, i % 3 ? c : col, 3 + (i % 3) * 2, x - Math.cos(ang) * sz * (.9 + (i % 3) * .4) - Math.sin(ang) * o, y - Math.sin(ang) * sz * .9 + Math.cos(ang) * o, x - Math.sin(ang) * o, y + Math.cos(ang) * o); } g.globalAlpha = 1; };
    const bolts = (k, n) => { for (let i = 0; i < n; i++) { const q = cl(k * 1.7 - i * .15 / (n / 4)); if (q > 0 && q < 1) { const [x, y] = mix(q, sz * .55); for (let j = 3; j > 0; j--) ob1(oa, x - Math.cos(ang) * j * 11, y - Math.sin(ang) * j * 11, R0 * 1.15 * (1 - j * .18), .18, q * 12); ob1(i % 3 === 2 ? ob : oa, x, y, R0 * 1.35, 1, q * 12 * dir); } } };
    let shaken = 0; const shake = (p = 9) => { if (shaken++ || OPT.fast || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const q = p * K; host.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${q}px,${-q * .6}px)` }, { transform: `translate(${-q}px,${q * .5}px)` }, { transform: `translate(${q * .6}px,${q * .3}px)` }, { transform: `translate(${-q * .4}px,0)` }, { transform: 'translate(0,0)' }], { duration: 360 }); };
    let waveAt = (x, h, c1, c2, al = 1) => { g.save(); g.globalAlpha = al; g.translate(x, gy + 8); g.scale(dir, 1); const w = h * 1.15, q = g.createLinearGradient(0, -h, 0, 0); q.addColorStop(0, c2); q.addColorStop(1, c1); g.beginPath(); g.moveTo(-w * 1.7, 0); g.quadraticCurveTo(-w * .7, -h * .25, -w * .2, -h * .82); g.bezierCurveTo(w * .05, -h * 1.12, w * .62, -h * 1.02, w * .6, -h * .55); g.bezierCurveTo(w * .45, -h * .78, w * .12, -h * .68, w * .16, -h * .3); g.quadraticCurveTo(w * .22, -h * .05, w * .6, 0); g.closePath(); g.fillStyle = q; g.fill(); g.strokeStyle = '#16456e'; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#ffffffcc'; g.lineWidth = 4; for (const o of [.12, .26]) { g.beginPath(); g.moveTo(-w * 1.2, -h * .02 - o * h * .2); g.quadraticCurveTo(-w * .55, -h * .3, -w * .1 + o * w * .3, -h * .8 + o * h); g.stroke(); } g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-w * .2 + i * w * .1, -h * (.86 + Math.sin(i * .5) * .14), h * (.05 + (i % 3) * .018), 0, 7); g.fill(); } g.restore(); };
    const S = {
      dash(t) { speed(t / .5); if (t < .5) { const [x, y] = mix(cl(t / .42)); ob1(oa, x, y, sz * .38, t * 3, t * 9 * dir); } const k = (t - .4) / .6; hit(k); burst(k, ob, N, R0 * 1.1); if (t > .42) shake(big ? 10 : 6); },
      throw(t) { const k = cl(t / .5); if (k < 1) { const [x, y] = mix(k, sz * .8); ob1(oa, x, y, sz * .34, 1, k * 9 * dir); } hit((t - .48) / .5); burst((t - .48) / .52, ob, 12, R0 * .9); if (t > .5) shake(6); },
      throw3(t) { bolts(t, big ? 9 : 5); const k = (t - .42) / .58; hit(k * 1.3); burst(k, ob, 12, R0 * .8); },
      spray(t) { P.forEach((p, i) => { const k = cl(t * 1.9 - p.k * .75); if (k <= 0 || k >= 1) return; const [x, y] = mix(k); ob1(i % 3 ? oa : ob, x + (p.r - .5) * sz * 1.9 * k, y + (p.s - .95) * sz * 2 * k - Math.sin(k * 3.14) * sz * .4, R0 * p.s * 1.15, 1, p.q + k * 9); }); burst((t - .5) / .5, ob, 10, R0 * .8); },
      rain(t) { if (b === 'cloud' || a === 'drop') for (let i = 0; i < 3; i++) ob1(O.cloud, D[0] + (i - 1) * sz * .7, D[1] - sz * 1.75 - (i % 2) * 12, sz * .45 * cl(t * 5), Math.min(1, 3 - t * 3)); for (let i = 0; i < N * 1.5; i++) { const p = P[i % N], k = t * 1.75 - (i / (N * 1.5)) * .8; if (k <= 0 || k > 1) continue; const x = D[0] + (((i * .618) % 1) - .5) * sz * 2.3 - (1 - k) * dir * sz * .35, y = D[1] - sz * 2.2 + k * k * sz * 3; ob1(i % 4 === 3 ? ob : oa, x, y, R0 * 1.3 * p.s, 1, a === 'drop' || a === 'icicle' || a === 'thorn' ? (a === 'thorn' ? 3.14 : 0) : k * 7 + p.q); if (k > .9) shock((k - .9) * 10, x, gy, '#ffffff'); } if (t > .45) shake(big ? 9 : 5); },
      rise(t) { shock(t * 1.6, D[0], gy, '#8a6a45'); P.forEach((p, i) => { const k = cl(t * 2 - p.k * .7); if (k <= 0) return; const h = Math.sin(Math.min(1, k * 1.25) * 1.57), fade = cl((1 - t) * 4); ob1(i % 3 ? oa : ob, D[0] + (p.k - .5) * sz * 2.3, gy - h * sz * (.5 + p.r * .9), sz * (.15 + .15 * p.s) * (.4 + h * .8), fade, (p.r - .5) * .6); }); hit((t - .45) / .45); if (t > .2) shake(7); },
      risebig(t) { const k = cl(t / .6); shock(t * 1.5); ob1(oa, D[0], gy - ease(k) * sz * 1.5, sz * .55, cl((1 - t) * 4), a === 'claw' ? 0 : t * 3); P.forEach((p) => { const q = cl(t * 1.6 - p.k * .5); if (q > 0 && q < 1) ob1(ob, D[0] + (p.r - .5) * sz * 1.6, gy - q * sz * 2.1, R0 * p.s, 1 - q, p.q + q * 5); }); hit((t - .4) / .5); if (t > .35) shake(8); },
      beam(t) { const k = cl(t * 2.6), [x, y] = mix(k), al = cl((1 - t) * 3.5); g.save(); g.globalAlpha = al; for (const [w, c] of [[sz * .5, col + '66'], [sz * .3, '#ffe9a8'], [sz * .13, '#ffffff']]) line(g, c, w * (1 + Math.sin(t * 50) * .12) * K, A[0], A[1], x, y); g.restore(); for (let i = 0; i < 10; i++) { const q = (t * 2.4 + i / 10) % 1; if (q < k) { const [X, Y] = mix(q); ob1(oa, X + Math.sin(i * 9) * sz * .25, Y + Math.cos(i * 7) * sz * .25, R0 * .8, al, t * 9 + i); } } ob1(O.spark, A[0], A[1], sz * .4, al, t * 6); hit((t - .35) / .6, '#f2b12e'); burst((t - .4) / .6, ob, 10, R0 * .8); },
      jet(t) { const al = cl((1 - t) * 4); for (let i = 0; i < 46; i++) { const k = (i / 46 + t * 3) % 1, lim = cl(t * 2.8); if (k > lim) continue; const [x, y] = mix(k, sz * .18), w = Math.sin(k * 20 - t * 30) * sz * .06; g.globalAlpha = al; g.fillStyle = i % 3 ? '#5db4e6' : '#d8f2ff'; g.beginPath(); g.arc(x - Math.sin(ang) * w, y + Math.cos(ang) * w, sz * (.12 + k * .07) * K, 0, 7); g.fill(); } g.globalAlpha = 1; const k = (t - .32) / .68; burst(k, O.drop, N, R0 * .8); burst(k * .8, b ? ob : O.bubble, 9, R0); },
      splash(t) { for (let i = 0; i < 24; i++) { const p = P[i % N], k = cl(t * 1.6 - (i % 5) * .04); const x = D[0] - dir * sz * .7 + dir * k * sz * (.5 + p.r * 1.7), y = gy - Math.sin(k * 3.14) * sz * (1 + p.s * .8); ob1(i % 4 === 3 ? ob : oa, x, y, R0 * p.s * 1.25, 1.5 - k * 1.5, dir * k * 2); } waveAt(D[0] - dir * sz * (1 - t * 1.3), sz * .8 * Math.sin(cl(t * 1.5) * 3.14), '#2f8fc8', '#8fd6f4'); hit((t - .3) / .5); },
      wave(t) { const k = ease(cl(t / .85)), x = A[0] + (D[0] + dir * sz * .9 - A[0]) * k, c = { mud: ['#6b4a2e', '#a87b50'], salt: ['#2a6f9a', '#bfe6f0'] }[a] || (type === '흙돌' ? ['#6b4a2e', '#a87b50'] : ['#1f6fae', '#7fd0f2']), h = sz * (1.35 + .3 * Math.sin(t * 9)) * K; waveAt(x - dir * sz * .8, h * .75, c[0], c[1], cl((1 - t) * 4) * .8); waveAt(x, h, c[0], c[1], cl((1 - t) * 4)); if (a === 'boat') ob1(oa, x - dir * sz * .1, gy - h * 1.02, sz * .4, cl((1 - t) * 4), Math.sin(t * 12) * .2, dir); else P.forEach((p, i) => { const q = (t * 1.5 + p.k) % 1; ob1(i % 3 ? oa : ob, x + (p.r - .6) * sz * 1.5 * dir, gy - h * (.5 + q * .8), R0 * p.s * .9, (1 - q) * cl((1 - t) * 4), p.q + q * 6); }); burst((t - .55) / .45, O.drop, 14, R0); if (t > .5) shake(big ? 11 : 7); },
      flood(t) { S.rain(t); g.globalAlpha = .5 * Math.sin(cl(t * 1.2) * 3.14); g.fillStyle = '#3a8ec8'; g.beginPath(); g.moveTo(0, H); const lv = H - (H - gy + sz * .9) * Math.sin(cl(t * 1.1) * 3.14); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, lv + Math.sin(x * .03 + t * 18) * 9); g.lineTo(W, H); g.fill(); g.globalAlpha = 1; },
      surfin(t) { S.wave(t); const k = ease(cl(t / .8)), x = A[0] + (D[0] - A[0]) * k; for (let i = 0; i < 7; i++) ob1(O.twinkle, x - dir * i * sz * .25, gy - sz * (.9 - i * .08) + Math.sin(t * 20 + i) * 6, R0 * .9, cl((1 - t) * 3), t * 5); },
      gust(t) { for (let i = 0; i < 8; i++) { const k = cl(t * 1.7 - i * .07); if (k <= 0 || k >= 1) continue; const o = (i - 3.5) * sz * .26, [x, y] = mix(k); g.globalAlpha = Math.sin(k * 3.14) * .9; g.strokeStyle = i % 2 ? '#ffffff' : type === '하늘' ? '#a9c4ee' : col; g.lineWidth = 5 - (i % 3); g.lineCap = 'round'; g.beginPath(); g.moveTo(x - dir * sz * 1.1, y + o); g.quadraticCurveTo(x - dir * sz * .3, y + o - 16, x, y + o); g.arc(x, y + o - 12, 12, 1.57, 1.57 - 4.6 * dir, dir > 0); g.stroke(); } g.globalAlpha = 1; P.forEach((p, i) => { const k = cl(t * 1.6 - p.k * .6); if (k > 0 && k < 1) { const [x, y] = mix(k * 1.15); ob1(i % 3 ? oa : ob, x + Math.sin(k * 9 + p.q) * 16, y + (p.r - .5) * sz * 2 + Math.cos(k * 8 + p.q) * 12, R0 * 1.2 * p.s, Math.sin(k * 3.14) * 1.6, p.q + k * 10); } }); hit((t - .55) / .42, '#dfe9fa'); },
      vortex(t) { const al = Math.sin(cl(t) * 3.14), kx = cl(t * 2.2), x = A[0] + (D[0] - A[0]) * kx; for (let i = 0; i < 9; i++) { const y = gy - i * sz * .25, r = sz * (.22 + i * .1) * K; g.globalAlpha = al * .85; g.strokeStyle = i % 2 ? '#ffffff' : '#b9cdea'; g.lineWidth = 6; g.beginPath(); g.ellipse(x + Math.sin(t * 14 + i * .6) * 9, y, r, r * .26, 0, t * 20 + i, t * 20 + i + 4.6); g.stroke(); } g.globalAlpha = 1; P.forEach((p, i) => { const h = (p.k + t * .8) % 1, an = p.q + t * 15, r = sz * (.3 + h * .95); ob1(i % 3 ? oa : ob, x + Math.cos(an) * r, gy - h * sz * 2.2 + Math.sin(an) * r * .25, R0 * 1.25 * p.s, al * 1.5, an); }); if (t > .45) shake(6); hit((t - .6) / .4, '#dfe9fa'); },
      blizzard(t) { for (let i = 0; i < 70; i++) { const q = (t * 1.6 + i * .137) % 1; ob1(i % 5 ? oa : O.snowball, (dir > 0 ? q : 1 - q) * (W + 120) - 60, ((i * .618) % 1) * H + Math.sin(q * 9 + i) * 24, 5 + (i % 4) * 4, Math.sin(t * 3.14) * 1.3, q * 7); } S.gust(t); },
      fog(t) { for (let i = 0; i < 9; i++) { const k = cl(t * 1.4 - i * .05), [x, y] = mix(k); ob1(O.mist, x + Math.sin(i * 5) * sz * .8, y + Math.cos(i * 7) * sz * .5, sz * (.3 + k * .4), Math.sin(cl(t) * 3.14)); } P.forEach((p) => { const k = cl(t * 1.5 - p.k * .5); if (k > 0) { const [x, y] = mix(k); ob1(a === 'mist' ? O.drop : oa, x + (p.r - .5) * sz * 2, y + (p.s - .9) * sz * 1.6, R0 * .7, Math.sin(k * 3.14), p.q + k * 3); } }); },
      slash(t) { const k = cl(t * 2.6); for (let i = -1; i < 2; i++) { const q = cl(k - (i + 1) * .12), x0 = D[0] + dir * (-sz * .8 + i * sz * .36), y0 = D[1] - sz * .85, x1 = x0 + dir * sz * 1.05 * q, y1 = y0 + sz * 1.75 * q; g.globalAlpha = cl((1 - t) * 2.4); for (const [w, c] of [[sz * .2, '#fffbe8'], [sz * .11, col]]) { g.strokeStyle = c; g.lineWidth = w * K; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + dir * sz * .62 * q, y0 + sz * .5 * q, x1, y1); g.stroke(); } g.globalAlpha = 1; if (q > 0 && q < 1) ob1(oa, x1, y1, sz * .24, 1, 1 + q * 2); } burst((t - .28) / .72, oa, 12, R0 * .9); },
      crescent(t) { ob1(O.moon, W / 2 + dir * W * .2, H * .18, sz * .35, Math.sin(t * 3.14) * .9); const k = cl(t / .55), [x, y] = mix(ease(k)); g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = cl((1 - t) * 3); g.beginPath(); g.arc(0, 0, sz * .95 * K, -1.25, 1.25); g.arc(-sz * .38, 0, sz * .98 * K, 1.02, -1.02, true); g.closePath(); g.fillStyle = a === 'claw' ? '#e6f0c8' : '#fff0a8'; g.strokeStyle = col; g.lineWidth = 5; g.fill(); g.stroke(); g.restore(); hit((t - .45) / .5); burst((t - .45) / .55, O.twinkle, 12); },
      ring(t) { for (let i = 0; i < 5; i++) { const k = t * 1.5 - i * .13; if (k <= 0 || k > 1) continue; const [x, y] = self ? A : mix(k); g.globalAlpha = 1 - k * .8; for (const [w, c] of [[11, col], [4, '#fffbe8']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, sz * (.22 + k * .85) * K, sz * (.32 + k * .95) * K, 0, 0, 7); g.stroke(); } } g.globalAlpha = 1; if (b === 'zither') ob1(O.zither, A[0], A[1] - sz * .9, sz * .45, cl((1 - t) * 3), Math.sin(t * 30) * .04); P.forEach((p, i) => { const k = cl(t * 1.5 - p.k * .5); if (k > 0 && k < 1) { const [x, y] = self ? [A[0] + Math.cos(p.a) * sz * k * 1.3, A[1] + Math.sin(p.a) * sz * k] : mix(k, Math.sin(p.q) * sz * .5); ob1(i % 3 || b === 'zither' ? oa : ob, x, y + Math.sin(k * 12 + p.q) * 12, R0 * 1.3 * p.s, Math.sin(k * 3.14) * 1.5, Math.sin(k * 9) * .5); } }); },
      drum(t) { const beat = Math.abs(Math.sin(t * 9.42)), x = A[0] + dir * sz * .5, y = A[1] - sz * .75; ob1(oa, x, y, sz * .42 * (1 + beat * .18), cl((1 - t) * 4), Math.sin(t * 19) * .12); if (b) ob1(ob, x + dir * sz * .8, y - sz * .2, sz * .32 * (1.15 - beat * .15), cl((1 - t) * 4)); for (let i = 0; i < 6; i++) { const k = t * 1.5 - i * .11; if (k > 0 && k < 1) { const X = x + (D[0] - x) * k, Y = y + (D[1] - y) * k; g.globalAlpha = 1 - k * .7; g.strokeStyle = i % 2 ? '#fffbe8' : '#e9a13a'; g.lineWidth = 8; g.beginPath(); g.arc(X, Y, sz * (.25 + k * .7) * K, ang - .9, ang + .9); g.stroke(); } } g.globalAlpha = 1; for (let i = 0; i < 6; i++) { const k = (t * 1.3 + i / 6) % 1; ob1(O.note, x + (D[0] - x) * k, y + (D[1] - y) * k - Math.sin(k * 9) * 26, R0, Math.sin(k * 3.14) * cl((1 - t) * 4)); } hit((t - .5) / .45, '#e9a13a'); if (t > .5) shake(7); },
      aura(t) { const al = Math.sin(t * 3.14), q = g.createLinearGradient(0, A[1] + sz, 0, A[1] - sz * 1.3); q.addColorStop(0, col + 'bb'); q.addColorStop(1, col + '00'); g.globalAlpha = al * .7; g.fillStyle = q; g.fillRect(A[0] - sz * .9, A[1] - sz * 1.3, sz * 1.8, sz * 2.3); g.globalAlpha = 1; for (let i = 0; i < 2; i++) shock((t * 1.5 + i * .5) % 1, A[0], A[1] + sz * .85, '#fff6d8'); P.forEach((p, i) => { const an = p.k * TAU + t * 5.5, h = Math.sin(an); if (i % 2) ob1(oa, A[0] + Math.cos(an) * sz * 1.05, A[1] + h * sz * .32 + sz * .25 - t * sz * .5, R0 * 1.35 * (.85 + h * .25), al * 1.5, an); else { const k = (t * 1.3 + p.r) % 1; ob1(O.twinkle, A[0] + (p.r - .5) * sz * 1.9, A[1] + sz * .8 - k * sz * 1.9, R0 * .7, al * (1 - k) * 1.6, k * 4); } }); },
      roll(t) { const k = cl(t / .55), x = A[0] + (D[0] - A[0]) * k, y = A[1] + (D[1] - A[1]) * k + sz * .35 - Math.abs(Math.sin(k * 9.4)) * sz * .22 * (1 - k); for (let i = 1; i < 6; i++) ob1(b === 'mud' ? O.mud : O.dust, x - dir * i * sz * .24, y + sz * .38, sz * .15 * (1 - i * .1), k < 1 ? .7 - i * .11 : 0); if (t < .62) ob1(oa, x, y, sz * .48, 1, k * 13 * dir); hit((t - .5) / .48); burst((t - .52) / .48, oa, 9, R0); if (t > .52) shake(9); },
      swing(t) { const k = cl(t / .5), q = ease(k), an = (-1.9 + q * 2.7) * dir; g.save(); g.translate(D[0] - dir * sz * .75, D[1] + sz * .15); g.rotate(an); g.globalAlpha = cl((1 - t) * 3.2); g.translate(0, -sz * .85); oa(g, sz * .62 * K); g.restore(); if (k > .1 && t < .7) { g.globalAlpha = .55; g.strokeStyle = '#fffbe8'; g.lineWidth = sz * .17; g.lineCap = 'round'; g.beginPath(); g.arc(D[0] - dir * sz * .75, D[1] + sz * .15, sz * 1.05, -1.57 + (dir > 0 ? -1.9 : an), -1.57 + (dir > 0 ? an : 1.9)); g.stroke(); g.globalAlpha = 1; } hit((t - .42) / .5); burst((t - .44) / .56, b ? ob : { fan: O.spark, fanL: O.leaf, branch: O.leaf, pestle: O.cake }[a] || O.spark, 14); if (t > .44) shake(8); },
      peck(t) { const n = big ? 7 : 5; for (let i = 0; i < n; i++) { const k = cl(t * 2.3 - i * .24), x = D[0] + Math.sin(i * 2.4) * sz * .5, y = D[1] + Math.cos(i * 3.1) * sz * .5; if (k > 0 && k < 1) { const r = k < .5 ? 1 - k * 2 : (k - .5) * 1.2; ob1(oa, x - dir * r * sz * .8, y - r * sz * .2, sz * .28, 1, a === 'thorn' ? 1.57 * dir : a === 'beak' || a === 'needle' ? 0 : i, dir); } if (k > .45 && k < 1) ob1(O.spark, x, y, sz * .34 * (1.4 - k), 2.2 - k * 2.2, i); } },
      bite(t) { const k = t < .4 ? 1 - t / .4 : 0; for (const s of [-1, 1]) { g.save(); g.translate(D[0], D[1] + s * (k * sz * .8 + sz * .05)); g.globalAlpha = cl((1 - t) * 3); g.beginPath(); g.moveTo(-sz * .85, s * sz * .45); for (let i = 0; i <= 6; i++) { g.lineTo(-sz * .85 + i * sz * .283, s * (i % 2 ? sz * .42 : 0)); } g.lineTo(sz * .85, s * sz * .45); g.quadraticCurveTo(0, s * sz * .95, -sz * .85, s * sz * .45); g.closePath(); g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 4; g.fill(); g.stroke(); g.restore(); } hit((t - .38) / .5); burst((t - .4) / .6, oa, 12); if (t > .4) shake(7); },
      pincer(t) { const k = t < .42 ? 1 - ease(t / .42) : 0; for (const s of [-1, 1]) { g.save(); g.translate(D[0] - dir * sz * .2, D[1]); g.scale(dir, s); g.rotate(-k * .75); g.globalAlpha = cl((1 - t) * 3); g.beginPath(); g.moveTo(-sz * .95, sz * .03); g.quadraticCurveTo(-sz * .2, sz * .85, sz * .95, sz * .05); g.quadraticCurveTo(sz * .2, sz * .3, -sz * .95, sz * .03); g.closePath(); g.fillStyle = type === '밤' ? '#6b4a86' : '#e5744f'; g.strokeStyle = INK; g.lineWidth = 5; g.fill(); g.stroke(); g.restore(); } hit((t - .4) / .5); if (t > .42) shake(7); },
      clap(t) { const k = Math.abs(Math.cos(t * 9.4)); for (const s of [-1, 1]) ob1(oa, D[0] + s * sz * (.2 + k * .6), D[1], sz * .48, cl((1 - t) * 3.5), s * .5, s); if (k < .25) ob1(O.spark, D[0], D[1], sz * .5, 1 - k * 3, t * 9); },
      tail(t) { const k = cl(t / .55), an = (-2.2 + ease(k) * 3.6); g.save(); g.translate(D[0], D[1] + sz * .1); g.scale(dir, 1); g.lineCap = 'round'; for (let i = 0; i < 14; i++) { const q = an - i * .1; g.globalAlpha = cl((1 - t) * 2.6) * (1 - i / 15); g.fillStyle = i % 3 ? col : '#fffbe8'; g.beginPath(); g.arc(Math.cos(q) * sz * .95, Math.sin(q) * sz * .42, sz * .17 * (1 - i / 20) * K, 0, 7); g.fill(); } g.restore(); ob1(oa, D[0] + dir * Math.cos(an) * sz * .95, D[1] + sz * .1 + Math.sin(an) * sz * .42, sz * .26, cl((1 - t) * 3), an); hit((t - .38) / .5); burst((t - .4) / .6, oa, 10); },
      stomp(t) { for (let i = 0; i < 3; i++) { const k = (t - i * .2) / .34; if (k > 0 && k < 1) { const x = D[0] + (i - 1) * sz * .42, y = D[1] - sz * 1.3 + ease(cl(k * 1.8)) * sz * 1.7; ob1(a === 'dust' || a === 'foam' ? O.print : oa, x, y, sz * .34, 1.6 - k); } shock((t - i * .2 - .18) / .38, D[0] + (i - 1) * sz * .42); } burst((t - .3) / .7, a === 'print' || a === 'hoof' ? O.dust : oa, 12); if (t > .2) shake(10); },
      slam(t) { const k = cl(t / .42); ob1(oa, D[0], D[1] - sz * 2.4 + k * k * sz * 2.5, sz * .68, cl((1 - t) * 3.4), a === 'pillar' ? (1 - k) * .4 * dir : 0); shock((t - .4) / .5); shock((t - .5) / .5); burst((t - .4) / .6, O.dust, 14, R0 * 1.5); burst((t - .42) / .58, O.pebble, 10, R0 * .8); if (t > .42) shake(14); },
      quake(t) { g.globalAlpha = cl((1 - t) * 2.5); const k = cl(t * 2); for (let j = -2; j < 3; j++) { g.strokeStyle = INK; g.lineWidth = 7 - Math.abs(j); g.lineJoin = 'round'; g.beginPath(); let x = A[0] + dir * sz * .5, y = A[1] + sz * .9; g.moveTo(x, y); for (let i = 1; i <= 9; i++) { if (i / 9 > k) break; x = A[0] + (D[0] - A[0]) * i / 8.2; y = A[1] + sz * .9 + (gy - A[1] - sz * .9) * i / 8.2 + (i % 2 ? 1 : -1) * 11 + j * i * 5; g.lineTo(x, y); } g.stroke(); } g.globalAlpha = 1; P.forEach((p, i) => { const q = cl(t * 1.8 - p.k * .8); if (q > 0 && q < 1) { const m = p.k, x = A[0] + (D[0] - A[0]) * m + (p.r - .5) * sz, y = A[1] + sz * .9 + (gy - A[1] - sz * .9) * m; ob1(i % 2 ? oa : O.rock, x, y - Math.sin(q * 3.14) * sz * p.s, R0 * 1.2 * p.s, 1, q * 6); } }); hit((t - .55) / .4); if (t > .1) shake(13); },
      avalanche(t) { for (let i = 0; i < 34; i++) { const p = P[i % N], k = t * 1.7 - (i / 34) * .75; if (k <= 0 || k > 1) continue; const x = D[0] + dir * sz * (1.9 - k * 2.6) + (p.r - .5) * sz * .9, y = D[1] - sz * 1.9 + k * sz * 2.9 - Math.abs(Math.sin(k * 11 + i)) * sz * .3; ob1(oa, x, y, sz * (.14 + p.s * .18), 1.4 - k * .6, -k * 9 * dir); } for (let i = 0; i < 7; i++) ob1(a === 'snowball' ? O.cloud : O.dust, D[0] + (i - 3) * sz * .35, gy, sz * .32, Math.sin(cl(t * 1.1) * 3.14)); if (t > .25) shake(13); },
      crack(t) { const k = cl(t / .36), [x, y] = mix(ease(k)); if (k < 1) speed(t / .36); if (k < 1) ob1(oa, x, y, sz * .5, 1, k * 3); hit((t - .34) / .5, a === 'ice' ? '#5cc3d8' : col); if (t > .35) { g.globalAlpha = cl((1 - t) * 2.4); for (let i = 0; i < 8; i++) { const an = i * .785 + .3, q = ease(cl((t - .35) * 3)); line(g, a === 'ice' ? '#ffffff' : INK, 5, D[0], D[1], D[0] + Math.cos(an + .2) * sz * .5 * q, D[1] + Math.sin(an + .2) * sz * .5 * q, D[0] + Math.cos(an) * sz * 1.05 * q, D[1] + Math.sin(an) * sz * q); } g.globalAlpha = 1; } burst((t - .36) / .64, oa, N, R0 * 1.3); if (t > .36) shake(12); },
      vine(t) { const k = cl(t * 1.5), al = cl((1 - t) * 3.4), vc = a === 'venom' ? '#8c4f9a' : a === 'branch' ? '#8a5a34' : a === 'scale' ? '#4f8a9a' : '#4f8a45'; for (let j = 0; j < 3; j++) { g.globalAlpha = al; for (const [w, c] of [[sz * .15, INK], [sz * .1, vc]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 60 * k; i++) { const q = i / 60, an = q * 12.5 + j * 2.1; g.lineTo(D[0] + Math.cos(an) * sz * (.95 - t * .18), gy - q * sz * 1.8 + Math.sin(an) * sz * .2); } g.stroke(); } } g.globalAlpha = 1; for (let i = 0; i < 14; i++) { const q = i / 14; if (q > k) break; const an = q * 12.5 + (i % 3) * 2.1; ob1(oa, D[0] + Math.cos(an) * sz * (.95 - t * .18), gy - q * sz * 1.8 + Math.sin(an) * sz * .2, R0 * 1.2, al, an); } },
      ropef(t) { const al = cl((1 - t) * 3.5), pull = Math.sin(t * 19) * 12; g.globalAlpha = al; for (const [w, c] of [[17, INK], [12, '#dcb35a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(A[0] + pull, A[1]); g.quadraticCurveTo((A[0] + D[0]) / 2, (A[1] + D[1]) / 2 + 26 - t * 30, D[0] + pull, D[1]); g.stroke(); } g.globalAlpha = 1; for (let i = 0; i < 9; i++) { const [x, y] = mix(i / 8); ob1(O.rope, x + pull, y, R0 * 1.1, al, ang); } hit((t - .55) / .42); burst((t - .5) / .5, O.dust, 10); if (t > .5) shake(8); },
      ribbon(t) { const al = cl((1 - t) * 3); for (let j = 0; j < 2; j++) { g.globalAlpha = al; g.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40 * cl(t * 2), [x, y] = mix(q); g.lineTo(x, y + Math.sin(q * 10 - t * 14 + j * 2) * sz * .42); } for (const [w, c] of [[24, '#c9b8a8'], [18, j ? '#ffffff' : '#fff0e6']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); } } g.globalAlpha = 1; hit((t - .45) / .5); burst((t - .45) / .55, oa, 12); },
      stack(t) { const n = a === 'bars' || a === 'fence' ? 3 : 6, al = cl((1 - t) * 3.5); for (let i = 0; i < n; i++) { const k = cl(t * 2.6 - i * .22); if (k <= 0) continue; const row = n === 3 ? 0 : i < 3 ? 0 : i < 5 ? 1 : 2, cx = n === 3 ? (i - 1) * .75 : [-.75, 0, .75, -.38, .38, 0][i], y = gy - sz * (.15 + row * .48); ob1(oa, D[0] + cx * sz, y - (1 - k * k) * sz * 1.9, sz * (n === 3 ? .5 : .4), al); if (k > .92 && k < 1) shock((k - .92) * 12, D[0] + cx * sz, y + sz * .2); } hit((t - .55) / .44, 0, D[0], D[1], .9); if (t > .25) shake(7); burst((t - .7) / .3, O.dust, 10, R0 * 1.3); },
      spin(t) { const k = cl(t / .5), [x, y] = mix(ease(k)), al = cl((1 - t) * 3.2); g.globalAlpha = .5 * al; g.strokeStyle = '#fffbe8'; g.lineWidth = 7; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x, y, sz * (.62 + i * .1), t * 24 + i * 2, t * 24 + i * 2 + 1.5); g.stroke(); } g.globalAlpha = 1; ob1(oa, x, y, sz * .55, al, a === 'mill' || a === 'jar' ? Math.sin(t * 30) * .15 : t * 22 * dir); hit((t - .42) / .4); burst((t - .4) / .6, b ? ob : O.spark, N); if (t > .45) shake(7); },
      stamp(t) { const k = cl(t / .34); ob1(oa, D[0], D[1] - (1 - k * k) * sz * 1.9, sz * .58 * (1.5 - k * .5), t < .34 ? 1 : cl((1 - t) * 1.9), -.12); shock((t - .32) / .4, D[0], D[1]); burst((t - .34) / .66, b ? ob : O.spark, 14); if (t > .34) shake(10); },
      ink(t) { const k = cl(t * 1.9), al = cl((1 - t) * 2.6); g.globalAlpha = al; g.strokeStyle = '#25202a'; g.lineCap = 'round'; let px, py; for (let i = 0; i <= 30 * k; i++) { const q = i / 30, x = D[0] + dir * (-1 + q * 2) * sz, y = D[1] + sz * (.55 - q * 1.05 + Math.sin(q * 6) * .18); if (i) { g.lineWidth = sz * (.1 + Math.sin(q * 3.14) * .22) * K; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); } px = x; py = y; } g.globalAlpha = 1; if (k < 1) ob1(O.brush, px ?? D[0], (py ?? D[1]) - sz * .55, sz * .5, 1, .3 * dir); burst((t - .4) / .6, O.ink, 9, R0); },
      inkspread(t) { bolts(t, 3); P.forEach((p, i) => { const k = cl((t - .32) * 2 - p.k * .3); if (k > 0) ob1(O.ink, D[0] + Math.cos(p.a) * sz * .8 * p.r, D[1] + Math.sin(p.a) * sz * .7 * p.r, sz * .34 * ease(k) * p.s, cl((1 - t) * 2.6) * .9, p.q); }); },
      arrow(t) { const al = cl((1 - t) * 3); ob1(O.bow, A[0] + dir * sz * .6, A[1], sz * .6, al, ang, 1); for (let i = 0; i < (big ? 5 : 3); i++) { const k = cl((t - .12) * 3 - i * .32); if (k > 0 && k < 1) { const [x, y] = mix(k, sz * .18); ob1(O.arrow, x, y + (i - 1) * 14, sz * .33, 1, ang); line(g, '#ffffffaa', 3, x - Math.cos(ang) * sz, y - Math.sin(ang) * sz + (i - 1) * 14, x, y + (i - 1) * 14); } } hit((t - .42) / .5); },
      glide(t) { const k = cl(t / .7), x = A[0] + (D[0] + dir * sz * 1.6 - A[0]) * k, y = A[1] + (D[1] - A[1]) * k - Math.cos(k * 3.14) * 0 - Math.sin(k * 3.14) * -sz * .2; if (b === 'moon') ob1(O.moon, W * .5, H * .16, sz * .4, Math.sin(t * 3.14)); for (const s of [-1, 1]) ob1(oa, x, y, sz * .62, cl((1 - t) * 4), s * .25 + Math.sin(t * 22) * .2 * s, s * dir); for (let i = 1; i < 9; i++) ob1(b && b !== 'moon' ? ob : O.feather, x - dir * i * sz * .28, y + Math.sin(i * 2 + t * 9) * sz * .35, R0 * 1.1, .9 - i * .09, t * 6 + i); hit((t - .42) / .45); },
      dive(t) { const k = cl(t / .5), x = D[0] - dir * sz * 1.7 * (1 - k), y = D[1] - sz * 2.6 * (1 - k * k); for (let i = 0; i < 6; i++) { g.globalAlpha = .7 * (1 - t); line(g, '#ffffff', 5 - (i % 3), x - dir * sz * .9 + (i - 3) * 16, y - sz * 1.3, x + (i - 3) * 12, y); } g.globalAlpha = 1; if (t < .55) { ob1(O.wing, x, y, sz * .5, 1, .9 * dir, dir); ob1(oa, x, y, sz * .32, 1, k * 7); } shock((t - .48) / .45); hit((t - .46) / .48, '#8fb0e0'); burst((t - .48) / .52, b ? ob : oa, N, R0 * 1.15); if (t > .48) shake(11); },
      flock(t) { const al = Math.sin(t * 3.14); for (let i = 0; i < (big ? 16 : 11); i++) { const p = P[i], k = cl(t * 2.4 - p.k * .3), an = p.q + t * 11; const [x, y] = mix(k); ob1(oa, x + Math.cos(an) * sz * (.6 + p.r * .5) * k, y + Math.sin(an) * sz * .6 * k, sz * .19 * p.s, al * 1.7, Math.sin(t * 24 + i) * .3, Math.cos(an) > 0 ? -1 : 1); } hit((t - .6) / .4); },
      ambush(t) { const k = cl(t / .4); for (let i = 0; i < 5; i++) ob1(O.shade, D[0] + Math.cos(i * 1.256 + t * 3) * sz * (1.6 - k), D[1] + Math.sin(i * 1.256 + t * 3) * sz * (1.1 - k * .6), sz * .42, cl((1 - t) * 3)); if (t > .2 && t < .5) for (const s of [-.3, .3]) ob1(O.eye, D[0] + s * sz, D[1] - sz * .5, sz * .15, 1); S.slash(cl((t - .36) * 1.56)); },
      dark(t) { const k = Math.sin(cl(t) * 3.14); for (let i = 0; i < 12; i++) ob1(O.shade, D[0] + Math.cos(i * .52 + t * 4) * sz * (1.5 - k * .9), D[1] + Math.sin(i * .52 + t * 4) * sz * (1.2 - k * .7), sz * .55, k * .85); hit((t - .6) / .38, '#4b3a86'); if (t > .6) shake(9); },
      stars(t) { const Q = [[-1, -.2], [-.62, -.5], [-.25, -.42], [.1, -.28], [.2, .2], [.72, .3], [.88, -.18]], n = cl(t * 2.2) * 7; g.globalAlpha = cl((1 - t) * 3.5); for (let i = 1; i < Math.min(7, n); i++) line(g, '#cfe0ff', 3, D[0] + Q[i - 1][0] * sz, D[1] - sz * .8 + Q[i - 1][1] * sz, D[0] + Q[i][0] * sz, D[1] - sz * .8 + Q[i][1] * sz); g.globalAlpha = 1; Q.forEach((q, i) => { if (i < n) ob1(oa, D[0] + q[0] * sz, D[1] - sz * .8 + q[1] * sz + cl((t - .5) * 2.5) * sz * .8, sz * .15 * (1 + Math.sin(t * 22 + i) * .2), cl((1 - t) * 3.5), t * 3); }); hit((t - .62) / .36, '#ffd24a'); burst((t - .6) / .4, O.twinkle, N); },
      comet(t) { for (let i = 0; i < (big ? 5 : 3); i++) { const k = cl(t * 1.9 - i * .2); if (k <= 0 || k >= 1) continue; const x = D[0] - dir * sz * 2.6 * (1 - k) + (i - 1) * sz * .4, y = D[1] - sz * 2.4 * (1 - k) + (i % 2) * sz * .3; for (let j = 9; j > 0; j--) { g.globalAlpha = .6 - j * .06; g.fillStyle = j % 2 ? '#fff0a8' : '#9fb8ff'; g.beginPath(); g.arc(x - dir * j * 15, y - j * 14, sz * .15 * (1 - j * .08), 0, 7); g.fill(); } g.globalAlpha = 1; ob1(oa, x, y, sz * .27, 1, k * 9); } hit((t - .42) / .5, '#ffd24a'); burst((t - .45) / .55, O.twinkle, N); if (t > .5) shake(9); },
      milky(t) { const al = Math.sin(t * 3.14); for (let i = 0; i < 90; i++) { const q = ((i * .618) % 1), k = cl(t * 2 - q * .7), [x, y] = mix(q * 1.15); if (k <= 0) continue; const w = Math.sin(q * 8 + t * 6) * sz * .3 + ((i * .37) % 1 - .5) * sz * .75; if (i % 5) { g.globalAlpha = al * .8; g.fillStyle = ['#bcd0ff', '#e6d4ff', '#ffffff'][i % 3]; g.beginPath(); g.arc(x, y + w, 2 + (i % 4) * 1.6, 0, 7); g.fill(); } else ob1(oa, x, y + w, R0 * .9, al, t * 5 + i); } g.globalAlpha = 1; hit((t - .6) / .38, '#9f8bea'); },
      sunray(t) { const al = Math.sin(t * 3.14), sx = D[0] - dir * sz * .6, sy = D[1] - sz * 1.75; g.globalAlpha = al * .8; for (let i = 0; i < 7; i++) { const o = (i - 3) * sz * .3; g.fillStyle = i % 2 ? '#fff3b866' : '#ffce5a77'; g.beginPath(); g.moveTo(sx - 5, sy); g.lineTo(sx + 5, sy); g.lineTo(D[0] + o + sz * .2, gy); g.lineTo(D[0] + o - sz * .2, gy); g.fill(); } g.globalAlpha = 1; ob1(O.sun, sx, sy, sz * .42, al * 1.5, t * 2); P.forEach((p) => { const k = (t * 1.5 + p.r) % 1; ob1(O.heat, D[0] + (p.k - .5) * sz * 2, gy - k * sz * 1.6, R0 * .9 * p.s, al * (1 - k)); }); hit((t - .55) / .42, '#f2902e'); },
      flash(t) { ob1(oa, A[0] + dir * sz * .2, A[1] - sz * .5, sz * .7 * (1 + Math.sin(t * 9) * .2), cl((1 - t) * 3), a === 'spec' ? 0 : t * 5); for (let i = 0; i < 12; i++) { const an = i * .5236 + t; g.globalAlpha = (1 - t) * .8; line(g, '#fffbe0', 9 * (1 - t), A[0], A[1] - sz * .5, A[0] + Math.cos(an) * W * t, A[1] - sz * .5 + Math.sin(an) * W * t); } g.globalAlpha = 1; for (let i = 0; i < 5; i++) ob1(O.spark, D[0] + Math.cos(i * 2.4) * sz * .7, D[1] + Math.sin(i * 2.4) * sz * .6, sz * .24 * Math.abs(Math.sin(t * 9 + i)), cl((t - .25) * 4) * cl((1 - t) * 4), t * 4); },
      rainbow(t) { const k = cl(t * 1.7), al = cl((1 - t) * 3.5), cx = (A[0] + D[0]) / 2, cy = Math.max(A[1], D[1]) + 8, rx = Math.abs(D[0] - A[0]) / 2, ry = sz * 1.6 + Math.abs(D[1] - A[1]) * .6; g.globalAlpha = al * .92; ['#e2504f', '#f2902e', '#f6d23e', '#5fb060', '#3f9be0', '#4b5bc0', '#9a5bc8'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); const w = 3.1416 * k; dir > 0 ? g.ellipse(cx, cy, Math.max(4, rx - i * 8), Math.max(4, ry - i * 8), 0, Math.PI, Math.PI + w) : g.ellipse(cx, cy, Math.max(4, rx - i * 8), Math.max(4, ry - i * 8), 0, 0, -w, true); g.stroke(); }); g.globalAlpha = 1; hit((t - .55) / .42, '#f6a23e'); burst((t - .55) / .45, O.twinkle, N); },
      clock(t) { const al = Math.sin(t * 3.14); g.globalAlpha = al; g.fillStyle = '#e9d7b0'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(D[0], gy, sz * 1.1, sz * .42, 0, 0, 7); g.fill(); g.stroke(); for (let i = 0; i < 12; i++) line(g, INK, 3, D[0] + Math.cos(i * .5236) * sz * .9, gy + Math.sin(i * .5236) * sz * .34, D[0] + Math.cos(i * .5236) * sz * 1.02, gy + Math.sin(i * .5236) * sz * .39); const an = t * 9; g.globalAlpha = al * .7; line(g, '#2c2030', 15, D[0], gy, D[0] + Math.cos(an) * sz, gy + Math.sin(an) * sz * .38); g.globalAlpha = 1; ob1(O.sun, D[0] - Math.cos(an) * sz * 1.1, D[1] - sz * 1.3, sz * .3, al * 1.4, t * 3); hit((t - .62) / .36); },
      beacon(t) { const al = cl((1 - t) * 4), x = A[0], y = A[1] - sz * .55; ob1(oa, x, y, sz * .55, al); const on = Math.sin(t * 19) > -.35; if (on) { g.globalAlpha = al * .7; g.fillStyle = '#fff0a8'; g.beginPath(); g.moveTo(x, y - sz * .42); g.lineTo(D[0], D[1] - sz * .9); g.lineTo(D[0] + dir * sz * .2, D[1] + sz * .8); g.closePath(); g.fill(); g.globalAlpha = 1; } hit((t - .5) / .45, '#ffd24a'); },
      sleep(t) { const al = Math.sin(t * 3.14); for (let i = 0; i < 4; i++) { const k = (t * 1.2 + i / 4) % 1, [x, y] = self ? A : mix(.45 + k * .55); ob1(oa, x + Math.sin(k * 8) * 20, y - sz * .4 - k * sz * .7, sz * (.14 + k * .16), al * 1.5 * (1 - k * .5), Math.sin(k * 6) * .3); } P.forEach((p, i) => { const k = cl(t * 1.5 - p.k * .5); if (k > 0 && k < 1) { const [x, y] = mix(k); ob1(type === '밤' ? O.twinkle : ob, x + Math.sin(k * 7 + p.q) * 30, y + (p.r - .5) * sz * 1.4, R0 * p.s, Math.sin(k * 3.14), p.q + k * 3); } }); ob1(O.moon, D[0] + sz * .6, D[1] - sz * 1.1, sz * .28, al); },
      stare(t) { const al = Math.sin(t * 3.14), q = 1 + Math.sin(t * 12) * .08; for (const s of [-1, 1]) ob1(O.eye, A[0] + s * sz * .5, A[1] - sz * .6, sz * .36 * q, al * 1.6); if (a === 'jangs') ob1(O.jangs, A[0], A[1] + sz * .1, sz * .6, al); for (let i = 0; i < 3; i++) { const k = cl(t * 1.5 - i * .15), [x, y] = mix(k); if (k > 0 && k < 1) { g.globalAlpha = 1 - k * .6; g.strokeStyle = '#ffe27a'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, sz * .5, ang - .7, ang + .7); g.stroke(); } } g.globalAlpha = 1; },
      bounce(t) { const k = cl(t / .75), n = 3, q = (k * n) % 1, [x, y] = self ? A : mix(k); ob1(oa, x, (self ? A[1] : y) - Math.abs(Math.sin(k * n * 3.14)) * sz * .9, sz * .36 * (1 + .15 * Math.cos(q * 6.28)), cl((1 - t) * 4), k * 6); if (q < .2) shock(q * 5, x, y + sz * .35); if (!self) hit((t - .62) / .36); },
      skip(t) { const k = cl(t / .6); for (let i = 0; i < 5; i++) { const [x, y] = mix((i + .5) / 5); ob1(oa, x, y + sz * .6, sz * .22, cl(t * 6 - i * .5) * cl((1 - t) * 4)); } const [x, y] = mix(k); if (k < 1) ob1(O.spark, x, y - Math.abs(Math.sin(k * 15.7)) * sz * .7, sz * .26, 1, k * 9); hit((t - .55) / .42); burst((t - .56) / .44, O.drop, 12); },
      arcjump(t) { const k = cl(t / .55); for (let i = 0; i < 16; i++) { const q = k - i * .03; if (q > 0) { const [x, y] = mix(q, sz * 1.5); ob1(i % 2 ? O.drop : oa, x, y, R0 * (1.5 - i * .06), cl((1 - t) * 3) * (1 - i / 18), q * 6); } } hit((t - .5) / .45); burst((t - .5) / .5, O.drop, N); },
      weavef(t) { const k = cl(t / .42), [x, y] = mix(ease(k)); ob1(oa, x, y, sz * (.3 + k * .4), cl((1 - t) * 3), (1 - k) * 6); if (t > .4) { g.globalAlpha = cl((1 - t) * 2.6); for (let i = -3; i < 4; i++) { line(g, '#b98a3a', 6, D[0] + i * sz * .28 - sz * .3, D[1] - sz, D[0] + i * sz * .28 + sz * .3, D[1] + sz); line(g, '#e8c676', 6, D[0] + i * sz * .28 + sz * .3, D[1] - sz, D[0] + i * sz * .28 - sz * .3, D[1] + sz); } g.globalAlpha = 1; } hit((t - .42) / .4); },
      net(t) { S.weavef(t); S.peck(cl(t * 1.2 - .2)); }
    };
    // 그림으로 바꾼 움직임. 판을 못 받았으면 위의 코드 그림이 그대로 쓰인다
    if (okS('m') && okS('o5')) {
      const dist = Math.hypot(D[0] - A[0], D[1] - A[1]), TINT1 = type === '햇살' ? null : type === '하늘' ? '#a9c4ee' : type === '얼음' ? '#7fd8ee' : type === '밤' ? '#9a6af0' : type === '민물' ? '#6cc4f2' : type === '바다' ? '#3f8fe0' : type === '숲' ? '#8fd04a' : type === '꽃' ? '#f58fc0' : type === '가시' ? '#d85ab8' : type === '흙돌' ? '#e0a860' : null;
      const sp = (n, x, y, w, h, al = 1, rot = 0, sx = 1, tint, add) => { if (al <= 0 || w <= 0 || h <= 0) return; const q = typeof n === 'string' ? cell(AT[n][0], AT[n][1], tint) : cell(n[0], n[1], tint); if (!q) return; g.save(); g.globalAlpha = Math.min(1, al); if (add) g.globalCompositeOperation = 'lighter'; g.translate(x, y); if (rot) g.rotate(rot); if (sx < 0) g.scale(-1, 1); g.drawImage(q[0], q[1], q[2], q[3], q[3], -w / 2, -h / 2, w, h); g.restore(); };
      const along = (n, k0, k1, h, al, tint, add) => { const [x0, y0] = mix(k0), [x1, y1] = mix(k1), w = Math.hypot(x1 - x0, y1 - y0); sp(n, (x0 + x1) / 2, (y0 + y1) / 2, w * 1.06, h, al, ang, 1, tint, add); };
      const clipQ = (k, x, y, r, f) => { g.save(); g.beginPath(); dir > 0 ? g.rect(x - r, y - r, r * 2 * k, r * 2) : g.rect(x + r - r * 2 * k, y - r, r * 2 * k, r * 2); g.clip(); f(); g.restore(); };
      const win = (k, a, b, c, d) => cl((k - a) / (b - a || .001)) * cl((d - k) / (d - c || .001));
      hit = (k, c, X = D[0], Y = D[1], z = 1) => { if (k <= 0 || k >= 1) return; const gold = c === '#ffd24a', [s, r] = gold ? ['t3', 2] : HK[type] || HK.기본, w = sz * 3.3 * K * z * (.82 + ease(k) * .32); if (!okS(s)) return; const y = Y - (s === 't1' ? sz * .18 : 0); if (!gold && s !== 't3') sp(['t3', 4 + 1], X, Y, w * .62, w * .62, win(k, 0, .05, .12, .3) * .9, 0, 1, null, 1); sp([s, r * 4], X, y, w, w, win(k, -.01, 0, .1, .2)); sp([s, r * 4 + 1], X, y, w, w, win(k, .05, .14, .4, .62)); sp([s, r * 4 + 1], X, y, w, w, win(k, .05, .14, .2, .4) * .45, 0, 1, null, 1); sp([s, r * 4 + 2], X, y, w * 1.04, w * 1.04, win(k, .38, .52, .66, .88)); sp([s, r * 4 + 3], X, y, w * 1.1, w * 1.1, win(k, .66, .8, .85, 1)); };
      shock = (k, x = D[0], y = gy) => { if (k <= 0 || k > 1) return; const w = sz * (.7 + ease(k) * 3) * K; sp('Flat', x, y, w, w * 1.15, (1 - k) * 1.2, 0, 1, null); if (sc === 'stomp' || sc === 'slam' || sc === 'quake' || sc === 'roll') sp('Dustring', x, y, w * .95, w * .8, (1 - k) * 1.1); };
      speed = (k) => { if (k <= 0 || k >= 1) return; const q = cl(k * 1.25); along('Speed', Math.max(-.1, q - .62), q, sz * 1.7 * K, 1.3 - k * 1.1, null); along('Speed', Math.max(-.1, q - .5), q + .04, sz * 1.1 * K, .8 - k * .6, TINT1 || '#ffc94a', 1); };
      waveAt = (x, h, c1, c2, al = 1) => { const mud = c1 === '#6b4a2e', w = h * 2.5; sp('Wave', x, gy + 8 - h * .62, w, h * 1.85, al, 0, dir, mud ? '#9a6a3c' : null); };
      const halo = (x, y, r, al = .6) => sp('glow', x, y, r * 2, r * 2, al, t00() * 4, 1, TINT1, 1), t00 = () => (window.__fz ?? (performance.now() - t0) / T);
      const ob0 = { dash: S.dash, throw: S.throw, throw3: S.throw3, aura: S.aura, gust: S.gust, drum: S.drum, slam: S.slam, rise: S.rise, comet: S.comet, dive: S.dive, dark: S.dark, rain: S.rain, sleep: S.sleep, flood: S.flood }, ob0w = S.wave, ob0s = S.surfin;
      Object.assign(S, {
        dash(t) { speed(t / .5); if (t < .46) { const [x, y] = mix(cl(t / .42)); halo(x, y, sz * .8, .75); ob1(oa, x, y, sz * .42, 1, t * 7 * dir); } const k = (t - .4) / .6; hit(k); burst(k, ob, N, R0 * 1.3); if (t > .42) shake(big ? 10 : 6); },
        throw(t) { const k = cl(t / .5); for (let i = 4; i > 0; i--) { const q = k - i * .035; if (q > 0 && k < 1) { const [x, y] = mix(q, sz * .8); ob1(oa, x, y, sz * .38 * (1 - i * .1), .32 - i * .06, q * 9 * dir); } } if (k < 1) { const [x, y] = mix(k, sz * .8); halo(x, y, sz * .7, .5); ob1(oa, x, y, sz * .42, 1, k * 9 * dir); } hit((t - .48) / .5); burst((t - .48) / .52, ob, 12, R0 * 1.15); if (t > .5) shake(6); },
        throw3(t) { const n = big ? 9 : 5; for (let i = 0; i < n; i++) { const q = cl(t * 1.7 - i * .15 / (n / 4)); if (q > 0 && q < 1) { const [x, y] = mix(q, sz * (.4 + (i % 3) * .2)), o = ((i % 3) - 1) * sz * .2 * Math.sin(q * 3.14); halo(x, y + o, sz * .42, .5); for (let j = 3; j > 0; j--) { const [X, Y] = mix(Math.max(0, q - j * .03), sz * (.4 + (i % 3) * .2)); ob1(oa, X, Y + o, R0 * 1.5 * (1 - j * .18), .22, q * 12); } ob1(i % 3 === 2 && b ? ob : oa, x, y + o, R0 * 1.75, 1, q * 11 * dir); } } const k = (t - .42) / .58; hit(k * 1.2); burst(k, ob, 12, R0); },
        beam(t) { const k = cl(t * 3), al = cl((1 - t) * 3.5), w = 1 + Math.sin(t * 60) * .1; along('Beam', -.06, k * 1.04, sz * 2.5 * K * w, al, TINT1); along('Beam', -.02, k, sz * 1.5 * K * w, al * .8, TINT1, 1); along('Speed', (t * 2.5) % .5, (t * 2.5) % .5 + .55, sz * 1.1, k >= 1 ? al : 0, TINT1); halo(A[0], A[1], sz * .95, al); for (let i = 0; i < 9; i++) { const q = (t * 2.2 + i / 9) % 1; if (q < k) { const [X, Y] = mix(q); ob1(oa, X + Math.sin(i * 9) * sz * .3, Y + Math.cos(i * 7) * sz * .3, R0 * 1.05, al, t * 9 + i); } } hit((t - .33) / .62); burst((t - .4) / .6, ob, 10, R0); if (t > .36) shake(7); },
        jet(t) { const k = cl(t * 3), al = cl((1 - t) * 4), w = 1 + Math.sin(t * 55) * .09; along('Jet', -.05, k * 1.05, sz * 1.9 * K * w, al); along('Jet', Math.max(0, k - .7), k * 1.02, sz * 1.3 * K, al * .7); for (let i = 0; i < 12; i++) { const q = (t * 2.6 + i / 12) % 1; if (q < k) { const [x, y] = mix(q); ob1(i % 3 ? O.drop : ob, x + Math.sin(i * 5) * sz * .3, y + Math.cos(i * 7 + t * 9) * sz * .38, R0 * .9, al, q * 5); } } const j = (t - .3) / .7; hit(j); burst(j, O.drop, N, R0); if (t > .34) shake(8); },
        splash(t) { const k = cl(t / .7), h = sz * 2.7 * K * (.35 + ease(k) * .7); sp('Splash', D[0], gy - h * .36, h * 1.15, h, cl((1 - t) * 3)); sp('Flat', D[0], gy, sz * (1 + k * 2.4), sz * (1.1 + k * 2), 1 - k, 0, 1, '#9fd8f6'); for (let i = 0; i < 20; i++) { const p = P[i % N], q = cl(t * 1.5 - (i % 5) * .04); ob1(i % 3 === 2 ? ob : oa, D[0] + (p.r - .5) * sz * 3 * q, gy - Math.sin(q * 3.14) * sz * (1.1 + p.s * .9), R0 * p.s * 1.5, 1.5 - q * 1.4, p.q + q * 4); } hit((t - .26) / .6); if (t > .2) shake(6); },
        gust(t) { for (let i = 0; i < 5; i++) { const k = cl(t * 1.55 - i * .12); if (k <= 0 || k >= 1) continue; const [x, y] = mix(k * 1.1 - .05), o = (i - 2) * sz * .38; sp('Gust', x, y + o, sz * 2.7 * K, sz * 2 * K, Math.sin(k * 3.14) * 1.25, ang + (i % 2 ? .08 : -.08), 1, i % 2 ? null : TINT1); } P.forEach((p, i) => { const k = cl(t * 1.6 - p.k * .6); if (k > 0 && k < 1) { const [x, y] = mix(k * 1.15); ob1(i % 3 ? oa : ob, x + Math.sin(k * 9 + p.q) * 18, y + (p.r - .5) * sz * 2.1 + Math.cos(k * 8 + p.q) * 14, R0 * 1.55 * p.s, Math.sin(k * 3.14) * 1.7, p.q + k * 9); } }); hit((t - .52) / .46); },
        vortex(t) { const al = Math.sin(cl(t) * 3.14), kx = ease(cl(t * 1.9)), x = A[0] + (D[0] - A[0]) * kx, h = sz * 3.1 * K, f = Math.cos(t * 30); for (const [o, z, a1] of [[0, 1, 1], [9, .86, .6]]) sp('Tornado', x + Math.sin(t * 13 + o) * 8, gy - h * z * .42, h * z * (.86 + Math.abs(f) * .14), h * z, al * 1.5 * a1, Math.sin(t * 9 + o) * .05, f + o * .01 > 0 ? 1 : -1, type === '하늘' ? null : TINT1); sp('Flat', x, gy, sz * 2.2, sz * 2, al, 0, 1); P.forEach((p, i) => { const q = (p.k + t * .8) % 1, an = p.q + t * 15, r = sz * (.35 + q * .95); ob1(i % 3 ? oa : ob, x + Math.cos(an) * r, gy - q * sz * 2.4 + Math.sin(an) * r * .25, R0 * 1.5 * p.s, al * 1.5, an); }); if (t > .45) shake(6); hit((t - .58) / .42); },
        slash(t) { const k = cl(t * 2.6), al = cl((1 - t) * 2.2), r = sz * 1.45 * K; clipQ(ease(k), D[0], D[1], r, () => { sp('Claw3', D[0], D[1], r * 2, r * 2, al, 0, dir, TINT1); sp('Claw3', D[0], D[1], r * 2, r * 2, al * .6 * (1 - t), 0, dir, TINT1, 1); }); if (k < 1) ob1(oa, D[0] + dir * (-.7 + k * 1.4) * sz, D[1] + (-.8 + k * 1.6) * sz, sz * .3, 1, .6 + k * 2); hit((t - .24) / .6, 0, D[0], D[1], .8); burst((t - .28) / .72, oa, 12, R0 * 1.2); if (t > .22) shake(7); },
        crescent(t) { ob1(O.moon, W / 2 + dir * W * .2, H * .18, sz * .42, Math.sin(t * 3.14) * .9); const k = cl(t / .5); for (let i = 2; i >= 0; i--) { const [x, y] = mix(ease(cl(k - i * .07))); sp('Crescent', x, y, sz * 2.3 * K, sz * 2.3 * K, (i ? .3 : 1) * cl((1 - t) * 2.6), ang, 1, a === 'claw' ? '#b8e070' : type === '밤' ? '#b79af5' : TINT1, i ? 0 : 0); } hit((t - .42) / .55); burst((t - .45) / .55, O.twinkle, 12, R0 * 1.3); if (t > .44) shake(8); },
        ring(t) { for (let i = 0; i < 5; i++) { const k = t * 1.45 - i * .14; if (k <= 0 || k > 1) continue; const [x, y] = self ? A : mix(k), w = sz * (.7 + k * 1.9) * K; sp('Ring', x, y, w * (self ? 1 : .8), w, (1 - k) * 1.6, i * 1.3 + t * 3, 1, i % 2 ? null : TINT1 || '#ffd66a'); } if (b === 'zither') ob1(O.zither, A[0], A[1] - sz * .85, sz * .62, cl((1 - t) * 3), Math.sin(t * 30) * .04); P.forEach((p, i) => { const k = cl(t * 1.9 - p.k * .9); if (k > 0 && k < 1) { const [x, y] = self ? [A[0] + Math.cos(p.a) * sz * k * 1.3, A[1] + Math.sin(p.a) * sz * k] : mix(k, Math.sin(p.q) * sz * .7); ob1(i % 3 || b === 'zither' ? oa : ob, x, y + Math.sin(k * 12 + p.q) * 16, R0 * 1.5 * p.s, Math.sin(k * 3.14) * 1.5, Math.sin(k * 9) * .4); } }); if (!self) hit((t - .6) / .4, 0, D[0], D[1], .8); },
        drum(t) { const beat = Math.abs(Math.sin(t * 9.42)), x = A[0] + dir * sz * .5, y = A[1] - sz * .75; for (let i = 0; i < 6; i++) { const k = t * 1.5 - i * .12; if (k > 0 && k < 1) { const X = x + (D[0] - x) * k, Y = y + (D[1] - y) * k, w = sz * (.8 + k * 1.5) * K; sp('Ring', X, Y, w * .5, w, (1 - k) * 1.5, ang, 1, i % 2 ? null : '#ffb84a'); } } halo(x, y, sz * (.9 + beat * .3), cl((1 - t) * 3) * .7); ob1(oa, x, y, sz * .5 * (1 + beat * .16), cl((1 - t) * 4), Math.sin(t * 19) * .1); if (b) ob1(ob, x + dir * sz * .9, y - sz * .25, sz * .4 * (1.15 - beat * .15), cl((1 - t) * 4)); for (let i = 0; i < 6; i++) { const k = (t * 1.3 + i / 6) % 1; ob1(O.note, x + (D[0] - x) * k, y + (D[1] - y) * k - Math.sin(k * 9) * 28, R0 * 1.3, Math.sin(k * 3.14) * cl((1 - t) * 4)); } hit((t - .5) / .46); if (t > .5) shake(7); },
        aura(t) { const al = Math.sin(t * 3.14), h = sz * 3.1 * (.8 + t * .35); sp('Pillar', A[0], A[1] + sz * .95 - h * .42, sz * 2.9, h, al * .85, 0, Math.sin(t * 40) > 0 ? 1 : -1, TINT1 || '#ffd66a'); sp('Pillar', A[0], A[1] + sz * .95 - h * .36, sz * 2.1, h * .8, al * .6, 0, Math.sin(t * 31) > 0 ? -1 : 1, null, 1); for (let i = 0; i < 2; i++) shock((t * 1.4 + i * .5) % 1, A[0], A[1] + sz * .85); P.forEach((p, i) => { const an = p.k * TAU + t * 5.5, s = Math.sin(an); if (i % 2) ob1(oa, A[0] + Math.cos(an) * sz * 1.12, A[1] + s * sz * .34 + sz * .25 - t * sz * .5, R0 * 1.6 * (.85 + s * .25), al * 1.6, Math.sin(an * 2) * .5); else { const k = (t * 1.3 + p.r) % 1; ob1(O.twinkle, A[0] + (p.r - .5) * sz * 2, A[1] + sz * .8 - k * sz * 2.1, R0 * .8, al * (1 - k) * 1.6, k * 2); } }); },
        swing(t) { const k = cl(t / .5), q = ease(k), an = (-1.9 + q * 2.7) * dir, px = D[0] - dir * sz * .75, py = D[1] + sz * .15; if (k > .08 && t < .75) sp('Crescent', D[0] - dir * sz * .25, D[1] - sz * .05, sz * 2.5 * K, sz * 2.5 * K, cl((.75 - t) * 4) * cl(k * 3), (-.9 + q * .8) * dir, dir, TINT1); g.save(); g.translate(px, py); g.rotate(an); g.globalAlpha = cl((1 - t) * 3.2); g.translate(0, -sz * .85); oa(g, sz * .68 * K); g.restore(); hit((t - .4) / .56); burst((t - .44) / .56, b ? ob : { fan: O.spark, fanL: O.leaf, branch: O.leaf, pestle: O.cake }[a] || O.spark, 14, R0 * 1.25); if (t > .44) shake(8); },
        bite(t) { const k = t < .36 ? 1 - ease(t / .36) : 0, al = cl((1 - t) * 2.6), w = sz * 2.2 * K; sp('TeethU', D[0], D[1] - sz * .34 - k * sz * .9, w, w * .95, al, 0, 1); sp('TeethD', D[0], D[1] + sz * .34 + k * sz * .9, w, w * .95, al, 0, 1); hit((t - .33) / .6); burst((t - .4) / .6, oa, 12, R0 * 1.2); if (t > .36) shake(9); },
        pincer(t) { const k = t < .4 ? 1 - ease(t / .4) : 0, w = sz * 2.3 * K; sp('Pincer', D[0] - dir * sz * (.35 + k * .9), D[1], w, w * (.72 + k * .4), cl((1 - t) * 3), 0, dir, type === '밤' ? '#8a62c0' : null); hit((t - .36) / .58); if (t > .4) shake(8); },
        tail(t) { const k = ease(cl(t / .55)), an = (-1.9 + k * 3) * dir; for (let i = 3; i >= 0; i--) sp('Crescent', D[0], D[1] + sz * .05, sz * 2.7 * K, sz * 1.9 * K, (i ? .3 : 1) * cl((1 - t) * 2.5), an - i * .16 * dir, dir, TINT1); ob1(oa, D[0] + Math.cos(an) * sz * 1.05 * dir, D[1] + Math.sin(an) * sz * .6 * dir, sz * .34, cl((1 - t) * 3), an * 2); hit((t - .36) / .56); burst((t - .4) / .6, oa, 10, R0 * 1.2); if (t > .4) shake(7); },
        quake(t) { const al = cl((1 - t) * 2.5); for (let i = 0; i < 3; i++) { const k = cl(t * 3 - i * .5), m = .35 + i * .33, x = A[0] + (D[0] - A[0]) * m, y = A[1] + sz * .9 + (gy - A[1] - sz * .9) * m, w = sz * (1.3 + i * .5) * K * ease(k); if (k > 0) sp('Crack', x, y, w * 1.25, w, al * 1.2, 0, i % 2 ? -1 : 1); } const k2 = ease(cl((t - .3) * 3.5)); if (k2 > 0) { const h = sz * 2.2 * K; g.save(); g.beginPath(); g.rect(D[0] - h, gy - h * 1.2, h * 2, h * 1.25); g.clip(); sp('Spikes', D[0], gy - h * .42 + (1 - k2) * h * .9, h * 1.15, h, cl((1 - t) * 3)); g.restore(); } P.forEach((p, i) => { const q = cl(t * 1.8 - p.k * .8); if (q > 0 && q < 1) { const m = p.k, x = A[0] + (D[0] - A[0]) * m + (p.r - .5) * sz, y = A[1] + sz * .9 + (gy - A[1] - sz * .9) * m; ob1(i % 2 ? oa : O.rock, x, y - Math.sin(q * 3.14) * sz * p.s, R0 * 1.4 * p.s, 1, q * 6); } }); hit((t - .42) / .55); shock((t - .3) / .6); if (t > .1) shake(13); },
        crack(t) { const k = cl(t / .36), [x, y] = mix(ease(k)); if (k < 1) { speed(t / .36); halo(x, y, sz * .9, .8); ob1(oa, x, y, sz * .55, 1, k * 3); } hit((t - .33) / .6, 0, D[0], D[1], 1.15); shock((t - .34) / .5); burst((t - .36) / .64, oa, N, R0 * 1.5); if (t > .36) shake(12); },
        ropef(t) { const al = cl((1 - t) * 3.5), pull = Math.sin(t * 19) * 12; g.save(); g.translate(pull, 0); along('RopeL', -.05, 1.05, sz * .95, al); g.restore(); hit((t - .5) / .46); burst((t - .5) / .5, O.dust, 10, R0 * 1.4); if (t > .5) shake(8); },
        ribbon(t) { const k = cl(t * 2.2), al = cl((1 - t) * 3); for (const s of [1, -1]) { g.save(); g.beginPath(); const X0 = Math.min(A[0], D[0]) - sz, X1 = Math.max(A[0], D[0]) + sz, w = (X1 - X0) * k; g.rect(dir > 0 ? X0 : X1 - w, 0, w, H); g.clip(); g.translate(mix(.5)[0], mix(.5)[1]); g.rotate(ang); g.scale(1, s); g.rotate(-ang); g.translate(-mix(.5)[0], -mix(.5)[1]); along('Silk', -.06, 1.06, sz * 1.6 * (1 + Math.sin(t * 12) * .12), al * (s > 0 ? 1 : .75)); g.restore(); } hit((t - .42) / .54); burst((t - .45) / .55, oa, 12, R0 * 1.3); },
        spin(t) { const k = cl(t / .5), [x, y] = mix(ease(k)), al = cl((1 - t) * 3.2); sp('Ring', x, y, sz * 1.9 * K, sz * 1.9 * K, al * .9, t * 22, 1, TINT1 || '#ffd66a'); sp('Ring', x, y, sz * 1.5 * K, sz * 1.5 * K, al * .7, -t * 28, 1, null); ob1(oa, x, y, sz * .62, al, a === 'mill' || a === 'jar' ? Math.sin(t * 30) * .15 : t * 22 * dir); hit((t - .4) / .56); burst((t - .4) / .6, b ? ob : O.spark, N, R0 * 1.2); if (t > .45) shake(7); },
        ink(t) { const k = cl(t * 1.9), al = cl((1 - t) * 2.6), r = sz * 1.45 * K; clipQ(ease(k), D[0], D[1], r, () => sp('Stroke', D[0], D[1], r * 2, r * 1.8, al, 0, dir)); if (k < 1) ob1(O.brush, D[0] + dir * (-1 + ease(k) * 2) * sz, D[1] + (.6 - k * 1.2) * sz - sz * .5, sz * .62, 1, .3 * dir); burst((t - .4) / .6, O.ink, 9, R0 * 1.4); },
        dive(t) { const k = cl(t / .5), x = D[0] - dir * sz * 1.7 * (1 - k), y = D[1] - sz * 2.6 * (1 - k * k), q = Math.atan2(sz * 2.6, dir * sz * 1.7); if (t < .55) { sp('Speed', x - dir * sz * .7, y - sz * 1.1, sz * 2.6, sz * 1.9, .95, q, 1); halo(x, y, sz * .8, .7); for (const s of [-1, 1]) ob1(O.wingBr, x + s * sz * .42, y - sz * .1, sz * .5, .95, s * .35, s); ob1(oa, x, y, sz * .38, 1, k * 2); } shock((t - .46) / .5); hit((t - .44) / .54, 0, D[0], D[1], 1.1); burst((t - .48) / .52, b ? ob : oa, N, R0 * 1.3); if (t > .48) shake(11); },
        dark(t) { const k = Math.sin(cl(t) * 3.14); sp('SmokeP', D[0], D[1], sz * 3.5 * K, sz * 3.5 * K, k * 1.15, -t * 7); sp('SmokeP', D[0], D[1], sz * 2.5 * K, sz * 2.5 * K, k, t * 10); sp('shade', D[0], D[1], sz * 1.9 * K * (1.3 - k * .3), sz * 1.9 * K * (1.3 - k * .3), k, -t * 12); for (let i = 0; i < 10; i++) { const q = (t * 1.6 + i / 10) % 1, an = i * .63 + t * 6; ob1(O.twinkle, D[0] + Math.cos(an) * sz * 1.7 * (1 - q), D[1] + Math.sin(an) * sz * 1.4 * (1 - q), R0 * (1.1 - q * .6), k, 0); } hit((t - .56) / .43, 0, D[0], D[1], 1.15); if (t > .6) shake(9); },
        ambush(t) { const k = cl(t / .4); sp('SmokeP', D[0], D[1], sz * 3 * (1.3 - k * .3), sz * 3 * (1.3 - k * .3), cl((1 - t) * 2) * k, t * 6); sp('SmokeP', D[0], D[1], sz * 2.1, sz * 2.1, cl((.55 - t) * 6) * k, -t * 9); if (t > .18 && t < .5) for (const s of [-.32, .32]) ob1(O.eye, D[0] + s * sz, D[1] - sz * .5, sz * .2, 1); S.slash(cl((t - .36) * 1.56)); },
        comet(t) { const q = Math.atan2(2.4, dir * 2.6); for (let i = 0; i < (big ? 5 : 3); i++) { const k = cl(t * 1.9 - i * .2); if (k <= 0 || k >= 1) continue; const x = D[0] - dir * sz * 2.6 * (1 - k) + (i - 1) * sz * .4, y = D[1] - sz * 2.4 * (1 - k) + (i % 2) * sz * .3; sp('Beam', x - Math.cos(q) * sz * .85, y - Math.sin(q) * sz * .85, sz * 2.3, sz * 1.3, 1, q, 1, i % 2 ? '#9fb8ff' : null); ob1(oa, x, y, sz * .36, 1, k * 9); } hit((t - .4) / .56, '#ffd24a', D[0], D[1], 1.1); hit((t - .5) / .5, 0, D[0], D[1], .8); burst((t - .45) / .55, O.twinkle, N, R0 * 1.3); if (t > .5) shake(9); },
        milky(t) { const al = Math.sin(t * 3.14); along('Milky', -.15, .1 + cl(t * 2) * 1.15, sz * 3.4, al * 1.5); along('Milky', -.05, cl(t * 2) * 1.1, sz * 2, al, null, 1); for (let i = 0; i < 26; i++) { const q = (i * .618 + t * .5) % 1, [x, y] = mix(q * 1.1); if (q < cl(t * 2)) ob1(i % 3 ? O.twinkle : oa, x, y + ((i * .37) % 1 - .5) * sz * 1.3, R0 * (.7 + (i % 3) * .3), al * 1.3, t * 3 + i); } hit((t - .56) / .43, 0, D[0], D[1], 1.1); },
        sunray(t) { const al = Math.sin(t * 3.14), sy = D[1] - sz * 1.7, h = gy - sy + sz * .5; g.save(); g.translate(D[0], sy + h / 2); g.scale(1, -1); g.translate(-D[0], -sy - h / 2); sp('Pillar', D[0], sy + h / 2 - sz * .1, sz * 2.9, h * 1.15, al, 0, 1, '#ffb52e'); sp('Pillar', D[0], sy + h / 2, sz * 2, h, al * .7, 0, -1, null, 1); g.restore(); halo(D[0], sy, sz * 1.15, al); ob1(O.sun, D[0], sy, sz * .62, al * 1.5, t * 1.5); P.forEach((p) => { const k = (t * 1.5 + p.r) % 1; ob1(O.heat, D[0] + (p.k - .5) * sz * 2, gy - k * sz * 1.6, R0 * 1.1 * p.s, al * (1 - k)); }); hit((t - .5) / .46); if (t > .5) shake(6); },
        flash(t) { ob1(oa, A[0] + dir * sz * .2, A[1] - sz * .5, sz * .7, cl((1 - t) * 3), a === 'spec' ? 0 : t * 3); for (let i = 0; i < 3; i++) { const k = cl(t * 1.6 - i * .15); if (k > 0) sp(['t3', 9], A[0], A[1] - sz * .5, sz * (1 + k * 6), sz * (1 + k * 6), (1 - k) * 1.3, i + t, 1); } for (let i = 0; i < 5; i++) ob1(O.twinkle, D[0] + Math.cos(i * 2.4) * sz * .7, D[1] + Math.sin(i * 2.4) * sz * .6, sz * .3 * Math.abs(Math.sin(t * 9 + i)), cl((t - .25) * 4) * cl((1 - t) * 4), t * 2); hit((t - .4) / .55, '#ffd24a', D[0], D[1], .9); },
        rainbow(t) { const k = cl(t * 1.7), al = cl((1 - t) * 3.5), w = dist * 1.25, x = (A[0] + D[0]) / 2, y = Math.max(A[1], D[1]) - w * .28; g.save(); g.beginPath(); g.rect(dir > 0 ? x - w / 2 : x + w / 2 - w * k, y - w, w * k, w * 2); g.clip(); sp('Rainbow', x, y, w, w * .95, al); g.restore(); hit((t - .52) / .46, '#ffd24a'); burst((t - .55) / .45, O.twinkle, N, R0 * 1.4); },
        clock(t) { const al = Math.sin(t * 3.14), w = sz * 2.8 * K; sp('Dial', D[0], gy - sz * .1, w, w, al * 1.4); sp('Flat', D[0], gy, w * 1.1, w, al, 0, 1, '#ffd66a'); const an = t * 9; halo(D[0] - Math.cos(an) * sz * 1.2, D[1] - sz * 1.3, sz * .8, al); ob1(O.sun, D[0] - Math.cos(an) * sz * 1.2, D[1] - sz * 1.3, sz * .42, al * 1.4, t * 3); hit((t - .58) / .4, '#ffd24a'); },
        vine(t) { const k = ease(cl(t * 1.9)), al = cl((1 - t) * 3.2), n = a === 'branch' ? 'Root' : 'Vine', tn = a === 'venom' ? '#a050b8' : a === 'scale' ? '#4f9ab8' : null, h = sz * 2.5 * K; g.save(); g.beginPath(); g.rect(D[0] - h, gy + sz * .25 - h * 1.15 * k, h * 2, h * 1.2 * k); g.clip(); for (let i = -1; i < 2; i++) sp(n, D[0] + i * sz * (.62 - t * .2), gy - h * .42 + Math.abs(i) * sz * .12, h * .8, h, al, i * .12 + Math.sin(t * 20) * .03, i % 2 ? i : 1, tn); g.restore(); for (let i = 0; i < 12; i++) { const q = i / 12; if (q > k) break; const an = q * 12.5 + (i % 3) * 2.1 + t * 2; ob1(oa, D[0] + Math.cos(an) * sz, gy - q * sz * 1.9 + Math.sin(an) * sz * .2, R0 * 1.4, al, an); } hit((t - .5) / .46, 0, D[0], D[1], .85); if (t > .5) shake(6); },
        arrow(t) { const al = cl((1 - t) * 3); ob1(O.bow, A[0] + dir * sz * .5, A[1], sz * .75, al, ang + 2.356); for (let i = 0; i < (big ? 5 : 3); i++) { const k = cl((t - .12) * 3 - i * .32); if (k > 0 && k < 1) { const [x, y] = mix(k, sz * .18); sp('Speed', x - Math.cos(ang) * sz, y - Math.sin(ang) * sz + (i - 1) * 16, sz * 2, sz * .7, .8, ang); ob1(O.arrow, x, y + (i - 1) * 16, sz * .48, 1, ang); } } hit((t - .4) / .55); },
        rain(t) { const heavy = a === 'drop' || b === 'cloud'; if (heavy) for (let i = 0; i < 3; i++) ob1(O.cloud, D[0] + (i - 1) * sz * .8, D[1] - sz * 1.6 - (i % 2) * 14, sz * .62 * cl(t * 5), Math.min(1, 3 - t * 3)); const n = heavy ? (big ? 34 : 24) : big ? 24 : 16, up = a === 'drop' || a === 'icicle' || a === 'thorn'; for (let i = 0; i < n; i++) { const h = (i * .618) % 1, v = (i * .377) % 1, k = (t - i / n * .6) / (.3 + v * .12); if (k <= 0 || k > 1.25) continue; const x = D[0] + (h - .5) * sz * 2.9 - (1 - k) * dir * sz * .5, y = D[1] - sz * 1.9 + k * (gy - D[1] + sz * 1.7), r = R0 * (1 + v * .9) * 1.15; if (k < 1) { if (k > .1) { g.globalAlpha = .5; line(g, '#ffffff', r * .22, x + dir * -r * .5, y - r * 3.4, x, y - r); g.globalAlpha = 1; } ob1(i % 4 === 3 && b ? ob : oa, x, y, r, 1, up ? (a === 'thorn' ? 3.9 : 0) : k * 6 + i); } else { const q = (k - 1) * 4; sp(heavy ? 'Splash' : 'Flat', x, gy - (heavy ? r : 0), r * 5, r * (heavy ? 4 : 5), 1 - q); } } hit((t - .34) / .64, 0, D[0], D[1], .9); if (t > .4) shake(big ? 9 : 5); },
        flood(t) { S.rain(t); const lv = Math.sin(cl(t * 1.1) * 3.14), w = Math.max(W, H) * .62; g.globalAlpha = .45 * lv; const q = g.createLinearGradient(0, H - H * .5 * lv, 0, H); q.addColorStop(0, '#58b4ea'); q.addColorStop(1, '#1d4f86'); g.fillStyle = q; g.fillRect(0, H - H * .36 * lv, W, H); g.globalAlpha = 1; for (let i = 0; i < 4; i++) sp('Wave', dir > 0 ? -w * .4 + ((i * .36 + t * 1.1) % 1.5) * (W + w * .5) : W + w * .4 - ((i * .36 + t * 1.1) % 1.5) * (W + w * .5), H - H * .3 * lv + (i % 2) * 18, w, w * .62, lv * .95, 0, dir); },
        stomp(t) { const f = a === 'dust' || a === 'foam' || a === 'print' ? O.fist : oa; for (let i = 0; i < 3; i++) { const k = (t - i * .2) / .34; const X = D[0] + (i - 1) * sz * .5; if (k > 0 && k < 1) { const y = D[1] - sz * 1.4 + ease(cl(k * 1.8)) * sz * 1.5; ob1(f, X, y, sz * .5, 1.6 - k, f === O.fist ? 0 : .2 * (i - 1)); } shock((t - i * .2 - .18) / .38, X); hit((t - i * .2 - .14) / .42, 0, X, gy - sz * .35, .62); } burst((t - .3) / .7, a === 'print' || a === 'hoof' ? O.dust : oa, 12, R0 * 1.3); if (t > .2) shake(10); },
        peck(t) { const n = big ? 7 : 5; for (let i = 0; i < n; i++) { const k = cl(t * 2.3 - i * .24), x = D[0] + Math.sin(i * 2.4) * sz * .55, y = D[1] + Math.cos(i * 3.1) * sz * .5; if (k > 0 && k < 1) { const r = k < .5 ? 1 - k * 2 : (k - .5) * 1.2; if (k < .5) sp('Speed', x - dir * (r + .5) * sz * .8, y - r * sz * .2, sz * 1.2, sz * .7, .8, dir > 0 ? 0 : 3.14); ob1(oa, x - dir * r * sz * .8, y - r * sz * .2, sz * .36, 1, a === 'thorn' ? 1.57 * dir : a === 'beak' || a === 'needle' ? 0 : i, dir); } hit((t * 2.3 - i * .24 - .42) / .8, 0, x, y, .5); } if (t > .25) shake(5); },
        flock(t) { const al = Math.sin(t * 3.14); for (let i = 0; i < (big ? 16 : 11); i++) { const p = P[i], k = cl(t * 2.4 - p.k * .3), an = p.q + t * 11, [x, y] = mix(k); ob1(oa, x + Math.cos(an) * sz * (.7 + p.r * .55) * k, y + Math.sin(an) * sz * .7 * k, sz * .27 * p.s, al * 1.7, Math.sin(t * 24 + i) * .3, Math.cos(an) > 0 ? -1 : 1); } hit((t - .5) / .46); if (t > .5) shake(6); },
        stars(t) { const Q = [[-1.2, -.2], [-.75, -.55], [-.3, -.45], [.12, -.28], [.24, .22], [.86, .34], [1.05, -.2]], n = cl(t * 2.2) * 7, al = cl((1 - t) * 3.5), dy = -sz * .75 + cl((t - .5) * 2.5) * sz * .7; for (let i = 1; i < Math.min(7, n); i++) { const [x0, y0] = Q[i - 1], [x1, y1] = Q[i], l = Math.hypot(x1 - x0, y1 - y0) * sz; sp('Beam', D[0] + (x0 + x1) / 2 * sz, D[1] + dy + (y0 + y1) / 2 * sz, l * 1.15, sz * .5, al, Math.atan2(y1 - y0, x1 - x0), 1, '#9fb8ff'); } Q.forEach((q, i) => { if (i < n) { const s = 1 + Math.sin(t * 22 + i) * .15; ob1(O.twinkle, D[0] + q[0] * sz, D[1] + dy + q[1] * sz, sz * .3 * s, al); ob1(oa, D[0] + q[0] * sz, D[1] + dy + q[1] * sz, sz * .24 * s, al, t); } }); hit((t - .56) / .42, '#ffd24a', D[0], D[1], 1.1); burst((t - .58) / .42, O.twinkle, N, R0 * 1.3); },
        arcjump(t) { const k = cl(t / .5); for (let i = 13; i >= 0; i--) { const q = k - i * .032; if (q > 0 && k < 1) { const [x, y] = mix(q, sz * 1.6); ob1(i % 2 ? O.drop : oa, x, y + Math.sin(i * 3) * 6, R0 * (2.2 - i * .11), 1 - i / 15, q * 6); } } sp('Splash', D[0], gy - sz * .9 * cl((t - .45) * 5), sz * 2.6, sz * 2.2, cl((t - .45) * 8) * cl((1 - t) * 3)); hit((t - .46) / .5); burst((t - .5) / .5, O.drop, N, R0 * 1.2); if (t > .48) shake(7); },
        clap(t) { const k = Math.abs(Math.cos(t * 9.4)); for (const s of [-1, 1]) ob1(oa, D[0] + s * sz * (.3 + k * .75), D[1], sz * .52, cl((1 - t) * 3.5), s * .5, s); hit((t - .12) / .36, 0, D[0], D[1], .7); hit((t - .45) / .5, 0, D[0], D[1], 1); if (t > .16) shake(7); },
        wave(t) { ob0w(t); if (t > .4) hit((t - .44) / .54, 0, D[0], D[1], 1.05); },
        surfin(t) { ob0s(t); },
        stare(t) { const al = Math.sin(t * 3.14), q = 1 + Math.sin(t * 12) * .06; if (a === 'jangs') ob1(O.jangs, A[0], A[1] - sz * .1, sz * .85, al * 1.4); else for (const s of [-1, 1]) ob1(O.eye, A[0] + s * sz * .5, A[1] - sz * .6, sz * .36 * q, al * 1.6, 0, -s); for (let i = 0; i < 4; i++) { const k = cl(t * 1.5 - i * .14), [x, y] = mix(k); if (k > 0 && k < 1) sp('Ring', x, y, sz * (.5 + k) * .6, sz * (.6 + k * 1.1), (1 - k * .6), ang, 1, '#ffd84a'); } hit((t - .6) / .4, 0, D[0], D[1], .7); },
        rise(t) { sp('Crack', D[0], gy, sz * 2.7, sz * 2, cl((1 - t) * 2.5) * cl(t * 5)); ob0.rise(t); },
        slam(t) { if (t > .38) sp('Crack', D[0], gy, sz * 3 * K, sz * 2.3 * K, cl((1 - t) * 2.4)); ob0.slam(t); hit((t - .4) / .5, 0, D[0], gy - sz * .3, 1); },
      });
      if (type === '흙돌' && sc === 'rise') S.rise = S.quake;
    }
    const t0 = performance.now(), fn = S[sc] || S.dash, tint = TINT[sc];
    await new Promise((res) => { let done = 0; const end = () => { if (!done) { done = 1; g.clearRect(0, 0, W, H); res(); } }; setTimeout(end, window.__fz == null ? T + 600 : 1500); const step = (now) => { if (done) return; const t1 = cl((now - t0) / T), t = window.__fz ?? (!body ? t1 : t1 < at0 ? t1 : t1 < at0 + .09 ? at0 + .02 : at0 + .02 + (t1 - at0 - .09) * (1 - at0 - .02) / (1 - at0 - .09)); g.clearRect(0, 0, W, H); g.globalAlpha = 1; if (tint) { g.globalAlpha = Math.sin(t * 3.14) * (sc === 'flash' ? .55 : sc === 'fog' || sc === 'blizzard' ? .3 : .5); g.fillStyle = tint; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } else if (big) { g.globalAlpha = Math.sin(t * 3.14) * .22; g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } try { fn(t); } catch (e) { console.error('기술 효과', mv?.name, sc, e); return end(); } if (t < 1) requestAnimationFrame(step); else end(); }; requestAnimationFrame(step); });
    me.classList.remove('lungeR', 'lungeL');
  }
  return { play, warm, okS, sheetOf, O, NM, TABLE, pickOf };
})();
Battle.fx = function (motion, type, mine, self, mv) { return MvFx.play(this, mv, motion, type, mine, self); };
window.MvFx = MvFx;
