// 전설·신화 생태몬 만남 조건
// 전설·신화급은 이야기 가운데에는 만날 수 없다. 엔딩을 본 뒤 고장마다 정한 조건을 채우면 드물게 만난다(잡힐 확률은 rules.js mythRate: 쌈지 하나에 많아야 1~2%).
{ const famsOf = (r) => Object.keys(MON).filter((f) => MON[f].region === r && !['전설', '신화'].includes(MON[f].cls));
  const LEG = { gb: { name: '천마', region: '경북', hint: '경북의 친구를 모두 생태 수첩에 적고, 밤에 첨성대 들판에 가 보자.' } };
  const left = (k) => famsOf(LEG[k].region).filter((f) => !S.dex[f]).length;
  window.legendOK = (l) => F('lg_open') || (F('ending_seen') && LEG[l.legend] && left(l.legend) === 0);
  const ql = window.questList; window.questList = function () { const q = ql(); if (F('ending_seen') || F('lg_open')) for (const k in LEG) { const got = (S.dex[LEG[k].name] || 0) >= 2, n = left(k); q.push({ kind: '전설', name: `${LEG[k].region}의 전설`, text: got ? `${LEG[k].name}와 인연을 맺었다.` : `${LEG[k].hint}${n ? ` (아직 못 만난 친구 ${n})` : ' (조건을 채웠다. 밤을 기다리자)'}`, done: got }); } return q; };
  // 만든 이 점검용(거제도편과 같은 방식·효과, 12-30). 여는 법과 낱말은 이 파일에 적지 않는다. 기운(CH)은 저장하지 않고, 게임을 다시 열면 풀린다
  const hs = (t) => { let h = 2166136261; for (const c of t + '·생태몬') h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; };
  const fill = (L) => L.forEach((k) => { const n = S.bag[k] || 0; if (n < 99) give(k, Math.min(10, 99 - n)); });
  const on = (k, t) => () => { if (CH.has(k)) return '…이미 그렇게 되어 있다.'; CH.add(k); return t; }, flip = (k, a, b) => () => (CH.delete(k) ? b : (CH.add(k), a));
  const CODES = {
    2072772973: () => { S.money = 9999.99; return `지갑이 묵직해졌다! 가진 돈이 ${won(S.money)}이 되었다.`; },
    2619827414: () => { fill(['삼베쌈지', '비단쌈지', '색동쌈지']); return '가방 속 쌈지 주머니가 불룩해졌다.'; },
    4257849259: () => { const n = S.bag['고향쌈지'] || 0; if (n >= 10) return '…고향쌈지 주머니는 이미 가득하다.'; give('고향쌈지', 10 - n); return '고향쌈지가 다시 채워졌다.'; },
    374955376: () => { fill(DATA.items.list.filter((i) => i.kind === 'food' && !i.effect?.lv).map((i) => i.id)); return '간식 주머니가 가득 찼다.'; },
    1472288755: () => { if (F('sk_fish') && F('q_fish10')) return '…소리찌는 이미 다 가지고 있다.'; setF('sk_fish', 'q_fish_done', 'q_fish10'); return '가방 안에 고운 소리찌가 들어왔다.'; },
    1492883573: on('exp5', '머리가 맑아졌다. 겨루기에서 이기면 훨씬 많이 배우게 될 것 같다.'),
    3141452092: () => { if (CH.has('noEncounter')) return '…이미 그렇게 되어 있다.'; CH.add('noEncounter'); Field.wild.length = 0; return '풀숲이 조용해졌다…'; },
    3995808041: on('speed2', '발걸음이 가벼워졌다!'),
    903559018: on('capture', '쌈지를 쥔 손에 힘이 들어간다. 이제 놓치지 않을 것 같다.'),
    2261838626: () => { const L = DATA.maps.maps.map((m) => [m.name, m.entities.filter((e) => e.id.startsWith('hid_') && !F(e.id)).length]).filter((x) => x[1]); return L.length ? `화면에 글자가 떠올랐다. 숨은 물건이 남아 있는 곳은 ${L.map(([n, k]) => n + (k > 1 ? ` ${k}곳` : '')).join(', ')}.` : '화면에 글자가 떠올랐다. “더 숨은 것은 없다.”'; },
    3692385596: on('dex', '수첩의 빈칸이 모두 채워져 보인다.'),
    481211159: on('centerReturn', '차림표에 회복 센터로 돌아가는 길이 생겼다.'),
    1517674782: () => { const n = CH.size; CH.clear(); return n ? '신기한 기운이 모두 사라졌다. 모든 것이 원래대로 돌아왔다.' : '…원래 그대로다.'; },
    2566379267: flip('invincible', 'POWER OVERWHELMING! 생태몬들이 단단해졌다. 겨루기에서 다치지 않는다.', '단단한 기운이 풀렸다. 겨루기가 원래대로 돌아왔다.'),
    4002347895: flip('xmas', '반짝반짝! 산타 옷으로 갈아입었다. 메리 크리스마스!', '원래 옷으로 갈아입었다.') };
  const typeIn = () => new Promise((done) => { const w = document.createElement('div'); w.style.cssText = 'position:absolute;inset:0;z-index:9999;background:rgba(20,24,40,.55);display:flex;align-items:center;justify-content:center';
    w.innerHTML = '<div style="background:#fffdf6;border:3px solid #3b3a50;border-radius:14px;padding:18px 20px;width:min(calc(var(--vw)*86),360px);font-size:18px;color:#2b2a3a"><div style="margin-bottom:10px">어떤 소원을 빌까? <small style="display:block;font-size:14px;color:#6a6470">적은 소원은 저장하지 않아요.</small></div><input type="text" maxlength="40" autocomplete="off" style="width:100%;box-sizing:border-box;font-size:20px;padding:8px 10px;border:2px solid #3b3a50;border-radius:8px"><div style="display:flex;gap:10px;margin-top:12px"><button data-k="ok" style="flex:1;font-size:18px;padding:8px;border-radius:8px;border:2px solid #3b3a50;background:#ffd66b">빌기</button><button data-k="no" style="flex:1;font-size:18px;padding:8px;border-radius:8px;border:2px solid #3b3a50;background:#fff">그만</button></div></div>';
    const i = w.querySelector('input'), end = (v) => { w.remove(); done(v); }; ['keydown', 'keyup', 'keypress', 'pointerdown', 'touchstart', 'mousedown', 'click'].forEach((t) => w.addEventListener(t, (e) => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Enter') end(i.value); if (t === 'keydown' && e.key === 'Escape') end(null); }));
    w.querySelector('[data-k=ok]').onclick = () => end(i.value); w.querySelector('[data-k=no]').onclick = () => end(null); document.querySelector('#game').appendChild(w); setTimeout(() => i.focus(), 30); });
  // 켜 둔 기운은 저장 파일에 남기지 않고 이 창에만 기억해, 화면을 새로 열어도 이어진다(2027-01-02 20:56)
  const GK = 'eco-kr-gi', keep = () => { try { sessionStorage.setItem(GK, JSON.stringify([S.slot || 1, ...CH])); } catch (e) {} };
  { const ld = Field.load; let last = null; Field.load = async function (...v) { if (S !== last) { const first = !last; last = S; if (first && !CH.size) try { const q = JSON.parse(sessionStorage.getItem(GK) || '[]'); if (q[0] === (S.slot || 1)) q.slice(1).forEach((k) => CH.add(k)); } catch (e) {} } return ld.apply(this, v); }; }
  window.useCode = async (v) => { const k = (v || '').normalize('NFC').toLowerCase().replace(/[\s.,!?~·'"`\-_/]/g, ''); if (!k) return false; const f = CODES[hs(k)]; if (!f) return false; const t = f(); keep(); Sound.fx('item'); save(true); await say('', t); return true; };
  // 마을 서낭당(사용자 12-30 13:54): 오색 천을 맨 당나무와 돌무더기 앞에서 소원을 빈다. 적은 글은 어디에도 남기지 않는다
  const WISH = {"town": [22, 24], "busan": [8, 17], "ulsan": [7, 9], "gyeongju": [7, 9], "daegu": [19, 20], "daejeon": [14, 17], "sejong": [17, 19], "yesan": [17, 17], "jeonju": [15, 23], "gwangju": [7, 23], "jeju": [19, 20], "incheon": [14, 18], "seoul": [24, 13], "suwon": [15, 23], "gangneung": [20, 13], "chungju": [16, 22]}, LAST = ['돌 틈으로 바람이 지나갔다. 소원이 바람을 타고 날아간 것 같다.', '오색 천이 살랑 흔들렸다. 마음이 조금 가벼워졌다.', '당나무 잎이 사르르 소리를 냈다. 누군가 들어 준 것 같다.'];
  for (const id in WISH) { const [x, y] = WISH[id], m = MAPS[id]; if (!m) continue; m.entities.push({ id: 'wish_' + id, kind: 'wish', x, y, note: '서낭당' }); m.blk = [...(m.blk || []), [x - 1, y], [x + 1, y]];
    Story['wish_' + id] = async () => { if (!F('opening_done')) return say('', '오색 천을 맨 커다란 당나무다. 옆에는 돌을 쌓은 무더기가 있다.'); for (;;) { await say('', '마을 서낭당이다. 오색 천을 맨 당나무 곁에 오가는 사람들이 얹은 돌이 쌓여 있다.', { keep: true }); const c = await pick(['소원을 빈다', '서낭당 알아보기', '그냥 간다']); closeTalk();
      if (c === 1) { await say('', '서낭당은 옛사람들이 마을을 지켜 준다고 믿은 곳이다. 고갯마루나 마을 어귀에 있었고, 지나가는 사람이 돌이나 오색 천을 놓고 갔다.'); continue; } if (c !== 0) return; const v = await typeIn(); if (v === null) return; if (v.trim() && !(await window.useCode(v))) await say('', '돌 하나를 살며시 얹고 마음속으로 소원을 빌었다.'), await say('', LAST[(Math.random() * 3) | 0]); return; } }; }
  // 마을 어귀 장승(사용자 12-31 07:37): 드나드는 길목마다 한 쌍. 제주는 나무 장승 대신 돌하르방. 자리는 pilot/tools/tidy1231.py가 정한다
  const JANG = {"busan": [[1, 13, 2, 13], [13, 26, 16, 26]], "ulsan": [[1, 13, 2, 13], [8, 5, 11, 5]], "gyeongju": [[13, 26, 16, 26], [27, 13, 28, 13]], "daegu": [[6, 5, 9, 5], [1, 13, 2, 13]], "daejeon": [[13, 26, 16, 26], [6, 5, 9, 5]], "yesan": [[13, 26, 16, 26], [1, 13, 2, 13]], "jeonju": [[27, 13, 28, 13], [1, 13, 2, 13]], "gwangju": [[27, 13, 28, 13], [13, 26, 16, 26]], "incheon": [[1, 13, 2, 13], [8, 5, 11, 5]], "seoul": [[13, 26, 16, 26], [1, 13, 2, 13]], "suwon": [[8, 5, 11, 5], [27, 13, 28, 13]], "gangneung": [[27, 13, 28, 13], [13, 26, 16, 26]], "chungju": [[18, 5, 21, 5], [27, 13, 28, 13]], "town": [[1, 13, 2, 13], [13, 26, 16, 26]], "sejong": [[1, 13, 2, 13], [13, 26, 16, 26]], "jeju": [[1, 13, 2, 13], [13, 26, 16, 26]]};
  for (const id in JANG) { const m = MAPS[id], jj = id === 'jeju'; if (!m) continue; JANG[id].forEach(([a, b, c, d], i) => [[a, b, 'm'], [c, d, 'f']].forEach(([x, y, k]) => { const n = `jang_${id}_${i}${k}`; m.entities.push({ id: n, kind: 'jang', x, y, im: jj ? (k === 'm' ? 'haruA' : 'haruB') : 'jang' + k });
    Story[n] = async () => { if (jj) { await say('', '구멍이 숭숭 난 현무암을 깎아 만든 돌하르방이다. 둥근 모자를 쓰고 두 손을 배에 얹은 채 웃고 있다.'); return say('', '제주 사람들은 마을과 성문 앞에 돌하르방을 세우고, 마을을 지켜 준다고 믿었다.'); } await say('', k === 'm' ? '통나무를 깎아 만든 장승이다. ‘천하대장군’이라고 새겨져 있다.' : '통나무를 깎아 만든 장승이다. ‘지하여장군’이라고 새겨져 있다.'); return say('', k === 'm' ? '옛사람들은 마을 어귀에 장승을 세우고, 나쁜 기운을 막아 마을을 지켜 준다고 믿었다.' : '장승은 마을을 지키는 일 말고도, 여기부터 어느 마을인지 알려 주는 푯말 노릇도 했다.'); }; })); }
  const bigText = (window.bigText = () => document.body.classList.toggle('bigtext', !!OPT.big)); bigText(); }
