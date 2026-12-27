// 고장 골라 시작하기: 어느 고장에서든 같은 첫 이야기(story.js의 intro·incident·found·firstFriend)를 그 고장 연구소·연구원·스타팅 넷으로 치른다.
// 레벨은 찾아간 차례(S.order)에 맞춘다(state.js lvShift). 경남에서 시작하면 예전 그대로다.
const HOME = {
  gn: { name: '창원', st: 'in_station', goal: () => gnGoal() },
  busan: { name: '부산', town: 'busan', lab: 'in_blab', st: 'in_bstation', who: 'jangyeongsil', nm: '장영실 연구원', way: '을숙도 갈대밭 쪽', mons: ['큰고니', '갈매기', '고등어', '가는동자꽃'], goal: () => busanGoal() },
  ulsan: { name: '울산', town: 'ulsan', lab: 'in_ulab', st: 'in_ustation', who: 'choihyeonbae', nm: '최현배 연구원', way: '십리대숲 쪽', mons: ['구렁이', '물수리', '귀신고래', '황어'], goal: () => ulsanGoal() },
  gb: { name: '경주', town: 'gyeongju', lab: 'in_glab', st: 'in_gstation', who: 'deokman', nm: '덕만 연구원', way: '첨성대 들판 쪽', mons: ['붉은점모시나비', '재두루미', '여우', '큰바다사자'], goal: () => gbGoal() } };
const ADJ = { gn: ['busan'], busan: ['gn', 'ulsan'], ulsan: ['busan', 'gb'], gb: ['ulsan'] };
window.addHome?.(HOME, ADJ); // 준비된 고장(대구)만 더한다
window.homeGoal = () => { const o = S.order || [S.home]; for (const r of o) if (!F(r === 'gn' ? 'protect_done' : BK(r))) return HOME[r].goal(); if (o.length < Object.keys(HOME).length) return '기차역에서 기차를 타고 이웃 고장으로 가 보자'; return `${['', '', '', '', '네', '다섯'][Object.keys(HOME).length] || '모든'} 고장의 증표를 모두 얻었어요! 수첩을 채우며 다음 고장을 기다려요`; };
async function stationMenu(here) { const f = { face: U(`img/f_${here === 'gn' ? 'staff' : here === 'busan' ? 'bstaff' : 'ustaff'}.webp`) }, L = ADJ[here].filter((r) => F(BK(here)) || F(r + '_open')); if (!L.length) { await say('역무원', '지금은 선로를 점검하고 있어요.', f); return say('역무원', '이 고장의 증표를 얻으면 이웃 고장으로 가는 기차를 탈 수 있어요.', f); }
  Sound.fx('chime'); await say('역무원', '어디로 가는 기차를 타시겠어요?', { ...f, keep: true }); const c = await pick([...L.map((r) => `${josa(HOME[r].name, '으로', '로')} 간다`), '더 둘러본다']); closeTalk(); if (c < 0 || c >= L.length) return; const r = L[c]; await trainRide(HOME[r].name); const first = !F(r + '_open'); setF(r + '_open'); S.order = S.order || [S.home]; if (!S.order.includes(r)) S.order.push(r); await Field.load(HOME[r].st, 7, 6, 'down'); await fade(false); if (first) await say('', `${HOME[r].name}에 내렸다. 새로운 고장의 바람이 분다.`); save(true); }
{ const wrap = (k, r) => { const o = Story[k]; Story[k] = function (e) { if (far()) return stationMenu(r); return o.call(this, e); }; };
  wrap('staff', 'gn'); wrap('bstaff', 'busan'); wrap('ustaff', 'ulsan'); wrap('gstaff', 'gb'); if (HOME.dg) wrap('dstaff', 'dg'); if (HOME.dj) wrap('jstaff', 'dj'); if (HOME.sj) wrap('sstaff', 'sj'); if (window.NAT_ON && window.NSPEC) for (const r of NSPEC) if (HOME[r.p]) wrap(r.p + 'staff', r.p);
  for (const h of Object.values(HOME)) { if (!h.who) continue; const o = Story[h.who]; Story[h.who] = function (e) { if (far() && HOME[S.home] === h && !F('opening_done')) return say(h.nm, F('searching') ? '놀란 친구들을 천천히 찾아 주렴.' : '어서 오렴.', { face: U(`img/f_${h.who}.webp`) }); return o.call(this, e); }; } }
