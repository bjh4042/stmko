// 고장 골라 시작하기: 어느 고장에서든 같은 첫 이야기(story.js의 intro·incident·found·firstFriend)를 그 고장 연구소·연구원·스타팅 넷으로 치른다.
// 레벨은 찾아간 차례(S.order)에 맞춘다(state.js lvShift). 경남에서 시작하면 예전 그대로다.
const HOME = {
  gn: { name: '경남', st: 'in_station', goal: () => gnGoal() },
  busan: { name: '부산', town: 'busan', lab: 'in_blab', st: 'in_bstation', who: 'jangyeongsil', nm: '장영실 연구원', way: '을숙도 갈대밭 쪽', mons: ['큰고니', '갈매기', '고등어', '가는동자꽃'], goal: () => busanGoal() },
  ulsan: { name: '울산', town: 'ulsan', lab: 'in_ulab', st: 'in_ustation', who: 'choihyeonbae', nm: '최현배 연구원', way: '십리대숲 쪽', mons: ['구렁이', '물수리', '귀신고래', '황어'], goal: () => ulsanGoal() },
  gb: { name: '경북', town: 'gyeongju', lab: 'in_glab', st: 'in_gstation', who: 'deokman', nm: '덕만 연구원', way: '첨성대 들판 쪽', mons: ['붉은점모시나비', '재두루미', '여우', '큰바다사자'], goal: () => gbGoal() } };
// 실제 노선(사용자 2027-01-01 16:46): 갈아타지 않고 한 번에 가는 고장만 잇는다. 노선은 고속·일반 열차를 함께 본 것.
// 경부선·경전선(서울–천안아산–조치원·오송–대전–동대구–울산·부산/창원), 호남선·전라선(천안아산·오송–전주·광주송정), 중앙선(서울–안동–태화강–부산, 동대구–안동), 경춘선, 경인선, 수인분당선.
// 제주는 배: 전남(목포·완도 등)과 경남(삼천포)에서만 뜬다(2026-12 확인, 사용자 12-30 15:41)
const RAIL = [['경부선', ['se', 'gg', 'cn', 'sj', 'cb', 'dj', 'dg', 'ulsan', 'busan'], '#3f6fc4'], ['경전선', ['se', 'gg', 'cn', 'sj', 'cb', 'dj', 'dg', 'gn'], '#8a5ac0'], ['경전선', ['busan', 'gn'], '#8a5ac0'], ['호남선', ['se', 'gg', 'cn', 'cb', 'jn'], '#d98a1f'], ['전라선', ['se', 'gg', 'cn', 'cb', 'jb', 'jn'], '#3f9a5a'], ['중앙선', ['se', 'gb', 'ulsan', 'busan'], '#c8473f'], ['중앙선', ['dg', 'gb'], '#c8473f'], ['경춘선', ['se', 'gw'], '#2f98a8'], ['경인선', ['ic', 'se'], '#5b6ad0'], ['수인분당선', ['ic', 'gg'], '#e0b02a']];
const STN = { gn: '창원역', busan: '부산역', ulsan: '태화강역', gb: '안동역', dg: '동대구역', dj: '대전역', sj: '조치원역', cn: '천안아산역', jb: '전주역', jn: '광주송정역', ic: '인천역', se: '서울역', gg: '수원역', gw: '춘천역', cb: '오송역', jj: '제주항' };
const SHIP = { jj: ['jn', 'gn'], jn: ['jj'], gn: ['jj'] }, railOf = (a, b) => (SHIP[a]?.includes(b) ? '배' : RAIL.find((l) => l[1].includes(a) && l[1].includes(b))?.[0]);
const ADJ = {}; for (const a of Object.keys(STN)) ADJ[a] = Object.keys(STN).filter((b) => b !== a && railOf(a, b));
// 가는 길: 갈아타는 횟수가 가장 적은 길, 같으면 지도에서 덜 돌아가는 길. 갈아타는 곳은 큰 역만
const TRANS = ['cn', 'se', 'dg', 'dj', 'busan', 'jn', 'gn'], routeTo = (a, b) => { const len = (p) => p.slice(1).reduce((s, r, i) => s + Math.hypot(KMAP[r][1] - KMAP[p[i]][1], KMAP[r][2] - KMAP[p[i]][2]), 0); let L = [[a]]; for (let n = 0; n < 5; n++) { const ok = L.filter((p) => ADJ[p[p.length - 1]].includes(b)).map((p) => [...p, b]); if (ok.length) return ok.sort((x, y) => len(x) - len(y))[0]; L = L.flatMap((p) => TRANS.filter((h) => !p.includes(h) && ADJ[p[p.length - 1]].includes(h)).map((h) => [...p, h])); } return null; };
const ARR = { gn: '창원역에 내렸다. 벚나무 길이 역 앞까지 이어진다.', busan: '부산역에 내렸다. 짭조름한 바닷바람이 분다.', ulsan: '태화강역에 내렸다. 강바람에 대나무 잎 스치는 소리가 실려 온다.', gb: '안동역에 내렸다. 낙동강 물길을 따라 옛 기와집과 정자가 보인다.', dg: '동대구역에 내렸다. 높은 산이 도시를 빙 둘러싸고 있다.', dj: '대전역에 내렸다. 갓 구운 빵 냄새가 역 앞까지 풍겨 온다.', sj: '조치원역에 내렸다. 넓은 호수 위로 바람이 불어온다.' };
window.addHome?.(HOME, ADJ); // 나머지 고장을 더한다
for (const k in ADJ) ADJ[k] = ADJ[k].filter((r) => HOME[r]);
// 찾아간 고장 차례. 옛 저장(경남에서 시작)에는 없을 수 있어 열린 고장으로 채운다
const orderOf = () => { if (!S.order?.length) S.order = [S.home || 'gn']; for (const r in HOME) if (F(r + '_open') && !S.order.includes(r)) S.order.push(r); return S.order; };
const regDone = (r) => F(r === 'gn' ? 'protect_done' : BK(r)), allBadges = () => Object.keys(HOME).every((r) => F(BK(r)));
window.homeGoal = () => { const o = orderOf(), here = RGN[Field.map?.id]; if (allBadges() && window.finGoal) return finGoal(); for (const r of [here, ...o]) if (o.includes(r) && !regDone(r)) return HOME[r].goal();
  const left = Object.keys(HOME).filter((r) => !F(r + '_open') && !o.includes(r)); return left.length === 1 && left[0] === 'cb' ? '가운데 땅 충북으로 가는 길이 열렸다. 경부선이나 호남선 기차를 타자' : `기차역에서 기차를 타고 다른 고장으로 가 보자 (증표 ${badges()} / ${Object.keys(HOME).length})`; };
// 어느 역에서나 같은 역무원. 증표를 얻은 고장에서는 이웃 고장으로 모두 갈 수 있고, 충북은 다른 고장의 증표를 모두 모아야 열린다(마지막 장이 있는 곳)
async function stationMenu(here) {
  const f = { face: U(`img/f_${here === 'gn' ? 'staff' : here === 'busan' ? 'bstaff' : 'ustaff'}.webp`) }, free = here === 'gn' && !far() ? F('ending_seen') : F(BK(here)), shut = (r) => r === 'cb' && !F('cb_open') && badges() < Object.keys(HOME).length - 1;
  const L = Object.keys(STN).filter((r) => HOME[r] && r !== here && routeTo(here, r) && (F(r + '_open') || (free && !shut(r)) || r === S.home)).sort((a, b) => routeTo(here, a).length - routeTo(here, b).length); if (!L.length) { await say('역무원', '지금은 선로를 점검하고 있어요.', f); return say('역무원', '이 고장의 증표를 얻으면 다른 고장으로 가는 기차를 탈 수 있어요.', f); }
  if (free && shut('cb')) await say('역무원', '충북으로 가는 길은 아직 닫혀 있어요. 다른 고장의 증표를 모두 모으면 열린답니다.', f);
  Sound.fx('chime'); const how = (r) => { const p = routeTo(here, r), m = p.slice(1, -1).map((q) => STN[q]); return m.length ? `${m.join(', ')}에서 갈아타요` : railOf(here, r) === '배' ? '배로 가요' : `${railOf(here, r)} · 바로 가요`; }; const s = sheet('어디로 가시겠어요?'), box = el('<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr))"></div>'); s.w.append(box);
  const c = await pick(L.map((r) => ({ cls: 'card col', html: `<b>${HOME[r].name}</b><small>${how(r)}</small>` })), { host: s, into: box }); s.end(); if (c < 0) return; const r = L[c], path = routeTo(here, r);
  for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], ln = railOf(a, b), sea = ln === '배', last = i === path.length - 1; if (i > 1) { Sound.fx('chime'); await say('', sea ? `${STN[a]}에 내려 ${a === 'gn' ? '삼천포' : '목포'} 항구로 갔다. 제주로 가는 배를 탄다.` : `${STN[a]}에 내렸다. ${josa(ln, '으로', '로')} 갈아탄다.`); } else if (sea) await say('역무원', b === 'jj' ? `${a === 'gn' ? '삼천포' : '목포'} 항구로 가서 제주로 가는 배를 탑니다.` : `제주항에서 ${josa(b === 'gn' ? '삼천포' : '목포', '으로', '로')} 가는 배를 탑니다.`, f); await trainRide(last ? HOME[b].name : sea ? HOME[b].name : STN[b], sea, ln); if (!last) await fade(false); }
  const first = !F(r + '_open') && r !== S.home; setF(r + '_open'); orderOf(); S.rest = { map: HOME[r].st, x: 7, y: 6 }; await Field.load(HOME[r].st, 7, 6, 'down'); await fade(false); if (first) await say('', ARR[r] || `${HOME[r].name}에 닿았다. ${MAPS[HOME[r].town].name}의 바람이 분다.`); save(true); }
{ const wrap = (k, r) => { Story[k] = () => stationMenu(r); };
  wrap('staff', 'gn'); wrap('bstaff', 'busan'); wrap('ustaff', 'ulsan'); wrap('gstaff', 'gb'); if (HOME.dg) wrap('dstaff', 'dg'); if (HOME.dj) wrap('jstaff', 'dj'); if (HOME.sj) wrap('sstaff', 'sj'); if (window.NAT_ON && window.NSPEC) for (const r of NSPEC) if (HOME[r.p]) wrap(r.p + 'staff', r.p);
  for (const h of Object.values(HOME)) { if (!h.who) continue; const o = Story[h.who]; Story[h.who] = function (e) { if (far() && HOME[S.home] === h && !F('opening_done')) return say(h.nm, F('searching') ? '놀란 친구들을 천천히 찾아 주렴.' : '어서 오렴.', { face: U(`img/f_${h.who}.webp`) }); return o.call(this, e); }; } }
