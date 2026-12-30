// 전설·신화 생태몬 만남 조건
// 전설·신화급은 이야기 가운데에는 만날 수 없다. 엔딩을 본 뒤 고장마다 정한 조건을 채우면 드물게 만난다(잡힐 확률은 rules.js mythRate: 쌈지 하나에 많아야 1~2%).
{ const famsOf = (r) => Object.keys(MON).filter((f) => MON[f].region === r && !['전설', '신화'].includes(MON[f].cls));
  const LEG = { gb: { name: '천마', region: '경북', hint: '경북의 친구를 모두 생태 수첩에 적고, 밤에 첨성대 들판에 가 보자.' } };
  const left = (k) => famsOf(LEG[k].region).filter((f) => !S.dex[f]).length;
  window.legendOK = (l) => F('lg_open') || (F('ending_seen') && LEG[l.legend] && left(l.legend) === 0);
  const ql = window.questList; window.questList = function () { const q = ql(); if (F('ending_seen') || F('lg_open')) for (const k in LEG) { const got = (S.dex[LEG[k].name] || 0) >= 2, n = left(k); q.push({ kind: '전설', name: `${LEG[k].region}의 전설`, text: got ? `${LEG[k].name}와 인연을 맺었다.` : `${LEG[k].hint}${n ? ` (아직 못 만난 친구 ${n})` : ' (조건을 채웠다. 밤을 기다리자)'}`, done: got }); } return q; };
  // 만든 이 점검용. 여는 법과 낱말은 이 파일에 적지 않는다
  const hs = (t) => { let h = 2166136261; for (const c of t + '·생태몬') h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; };
  const CODES = {
    1639372242: () => { S.money += 1000; return '1000냥이 생겼어요.'; },
    8562474: () => { ['삼베쌈지', '비단쌈지', '색동쌈지', '고향쌈지'].forEach((k) => give(k, 10)); return '쌈지를 열 개씩 받았어요.'; },
    3134041681: () => { healAll(); return '모두 기운을 되찾았어요.'; },
    327500655: () => { if (!S.party.length) return '함께하는 친구가 없어요.'; S.party.forEach((m) => Object.assign(m, makeMon(m.f, Math.min(60, m.lv + 5)), { id: m.id })); return '함께하는 친구들이 다섯 레벨씩 자랐어요.'; },
    2219493337: () => { Object.keys(MON).filter((f) => !['전설', '신화'].includes(MON[f].cls)).forEach((f) => seen(f, 1)); return '생태 수첩에 모든 친구의 모습이 적혔어요.'; },
    3850815725: () => { setF('lg_open'); return '전설의 친구가 깨어났어요. 밤에 제 고장의 들로 가 보세요.'; } };
  const typeIn = () => new Promise((done) => { const w = document.createElement('div'); w.style.cssText = 'position:absolute;inset:0;z-index:9999;background:rgba(20,24,40,.55);display:flex;align-items:center;justify-content:center';
    w.innerHTML = '<div style="background:#fffdf6;border:3px solid #3b3a50;border-radius:14px;padding:18px 20px;width:min(calc(var(--vw)*86),360px);font-size:18px;color:#2b2a3a"><div style="margin-bottom:10px">비밀 낱말을 넣어 주세요</div><input type="text" maxlength="12" autocomplete="off" style="width:100%;box-sizing:border-box;font-size:20px;padding:8px 10px;border:2px solid #3b3a50;border-radius:8px"><div style="display:flex;gap:10px;margin-top:12px"><button data-k="ok" style="flex:1;font-size:18px;padding:8px;border-radius:8px;border:2px solid #3b3a50;background:#ffd66b">넣기</button><button data-k="no" style="flex:1;font-size:18px;padding:8px;border-radius:8px;border:2px solid #3b3a50;background:#fff">그만</button></div></div>';
    const i = w.querySelector('input'), end = (v) => { w.remove(); done(v); }; ['keydown', 'keyup', 'keypress', 'pointerdown', 'touchstart', 'mousedown', 'click'].forEach((t) => w.addEventListener(t, (e) => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Enter') end(i.value); if (t === 'keydown' && e.key === 'Escape') end(null); }));
    w.querySelector('[data-k=ok]').onclick = () => end(i.value); w.querySelector('[data-k=no]').onclick = () => end(null); document.querySelector('#game').appendChild(w); setTimeout(() => i.focus(), 30); });
  window.useCode = async (v) => { const k = (v || '').replace(/\s/g, ''); if (!k) return false; const f = CODES[hs(k)]; if (!f) { toast('그런 낱말은 없어요.'); return false; } const t = f(); setF('code_used'); Sound.fx('item'); save(true); toast(t); return true; };
  window.codeOK = () => F('opening_done') && !Battle.on;   // 설정 화면의 '비밀 낱말 넣기' 칸(12-30)
  window.codeBox = async () => { await window.useCode(await typeIn()); };
  { let n = 0, t0 = 0; const P = document.querySelector('#place'); P.style.pointerEvents = 'auto'; P.addEventListener('pointerdown', () => { const t = Date.now(); n = t - t0 < 700 ? n + 1 : 1; t0 = t; if (n >= 7 && !Input.stack.length && !Field.busy && !Battle.on && F('opening_done')) { n = 0; Field.do(async () => { await window.useCode(await typeIn()); }); } }); }
  const bigText = (window.bigText = () => document.body.classList.toggle('bigtext', !!OPT.big)); bigText(); }
