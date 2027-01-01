// 고장 골라 시작하기: 어느 고장에서든 같은 첫 이야기(story.js의 intro·incident·found·firstFriend)를 그 고장 연구소·연구원·스타팅 넷으로 치른다.
// 레벨은 찾아간 차례(S.order)에 맞춘다(state.js lvShift). 경남에서 시작하면 예전 그대로다.
const HOME = {
  gn: { name: '경남', st: 'in_station', goal: () => gnGoal() },
  busan: { name: '부산', town: 'busan', lab: 'in_blab', st: 'in_bstation', who: 'jangyeongsil', nm: '장영실 연구원', way: '을숙도 갈대밭 쪽', mons: ['큰고니', '갈매기', '고등어', '가는동자꽃'], goal: () => busanGoal() },
  ulsan: { name: '울산', town: 'ulsan', lab: 'in_ulab', st: 'in_ustation', who: 'choihyeonbae', nm: '최현배 연구원', way: '십리대숲 쪽', mons: ['구렁이', '물수리', '귀신고래', '황어'], goal: () => ulsanGoal() },
  gb: { name: '경북', town: 'gyeongju', lab: 'in_glab', st: 'in_gstation', who: 'deokman', nm: '덕만 연구원', way: '첨성대 들판 쪽', mons: ['붉은점모시나비', '재두루미', '여우', '큰바다사자'], goal: () => gbGoal() } };
// 기찻길 그물(사용자 12-25 확정, pilot/docs/REGIONS.md 1). 제주는 배로 오간다: 전남(목포·완도 등)과 경남(삼천포)에서만 배가 뜬다(2026-12 확인, 사용자 12-30 15:41). 부산·인천·여수에서는 제주 배가 없다
const ADJ = { gn: ['busan', 'jn', 'jj'], busan: ['gn', 'ulsan'], ulsan: ['busan', 'gb'], gb: ['ulsan', 'dg'], dg: ['gb', 'dj', 'cb'], dj: ['dg', 'sj', 'jb'], sj: ['dj', 'cn', 'gg', 'cb'], cn: ['sj', 'jb', 'se'], jb: ['cn', 'dj', 'jn'], jn: ['jb', 'jj', 'gn'], jj: ['jn', 'gn'], ic: ['se'], se: ['ic', 'gg', 'cn'], gg: ['se', 'sj', 'gw'], gw: ['gg', 'cb'], cb: ['sj', 'dg', 'gw'] };
const ARR = { gn: '창원역에 내렸다. 벚나무 길이 역 앞까지 이어진다.', busan: '부산역에 내렸다. 짭조름한 바닷바람이 분다.', ulsan: '태화강역에 내렸다. 강바람에 대나무 잎 스치는 소리가 실려 온다.', gb: '안동역에 내렸다. 낙동강 물길을 따라 옛 기와집과 정자가 보인다.', dg: '동대구역에 내렸다. 높은 산이 도시를 빙 둘러싸고 있다.', dj: '대전역에 내렸다. 갓 구운 빵 냄새가 역 앞까지 풍겨 온다.', sj: '세종에 내렸다. 넓은 호수 위로 바람이 불어온다.' };
window.addHome?.(HOME, ADJ); // 나머지 고장을 더한다
for (const k in ADJ) ADJ[k] = ADJ[k].filter((r) => HOME[r]);
// 찾아간 고장 차례. 옛 저장(경남에서 시작)에는 없을 수 있어 열린 고장으로 채운다
const orderOf = () => { if (!S.order?.length) S.order = [S.home || 'gn']; for (const r in HOME) if (F(r + '_open') && !S.order.includes(r)) S.order.push(r); return S.order; };
const regDone = (r) => F(r === 'gn' ? 'protect_done' : BK(r)), allBadges = () => Object.keys(HOME).every((r) => F(BK(r)));
window.homeGoal = () => { const o = orderOf(), here = RGN[Field.map?.id]; if (allBadges() && window.finGoal) return finGoal(); for (const r of [here, ...o]) if (o.includes(r) && !regDone(r)) return HOME[r].goal();
  const left = Object.keys(HOME).filter((r) => !F(r + '_open') && !o.includes(r)); return left.length === 1 && left[0] === 'cb' ? '가운데 땅 충북으로 가는 길이 열렸다. 세종이나 대구, 강원에서 기차를 타자' : `기차역에서 기차를 타고 이웃 고장으로 가 보자 (증표 ${badges()} / ${Object.keys(HOME).length})`; };
// 어느 역에서나 같은 역무원. 증표를 얻은 고장에서는 이웃 고장으로 모두 갈 수 있고, 충북은 다른 고장의 증표를 모두 모아야 열린다(마지막 장이 있는 곳)
async function stationMenu(here) {
  const f = { face: U(`img/f_${here === 'gn' ? 'staff' : here === 'busan' ? 'bstaff' : 'ustaff'}.webp`) }, free = here === 'gn' && !far() ? F('ending_seen') : F(BK(here)), shut = (r) => r === 'cb' && !F('cb_open') && badges() < Object.keys(HOME).length - 1;
  const L = ADJ[here].filter((r) => F(r + '_open') || (free && !shut(r)) || (r === S.home && here !== r)); if (!L.length) { await say('역무원', '지금은 선로를 점검하고 있어요.', f); return say('역무원', '이 고장의 증표를 얻으면 이웃 고장으로 가는 기차를 탈 수 있어요.', f); }
  if (free && ADJ[here].some(shut)) await say('역무원', '충북으로 가는 길은 아직 닫혀 있어요. 다른 고장의 증표를 모두 모으면 열린답니다.', f);
  Sound.fx('chime'); await say('역무원', '어디로 가시겠어요?', { ...f, keep: true }); const boat = (r) => r === 'jj' || here === 'jj', c = await pick([...L.map((r) => `${josa(HOME[r].name === '창원' ? '경남' : HOME[r].name === '경주' ? '경북' : HOME[r].name, '으로', '로')} ${boat(r) ? '배를 타고 ' : ''}간다`), '더 둘러본다']); closeTalk(); if (c < 0 || c >= L.length) return;
  const r = L[c]; if (boat(r)) await say('역무원', r === 'jj' ? (here === 'gn' ? '삼천포 항구로 가서 제주로 가는 배를 탑니다.' : '목포 항구로 가서 제주로 가는 배를 탑니다.') : r === 'gn' ? '제주항에서 삼천포로 가는 배를 탑니다.' : '제주항에서 목포로 가는 배를 탑니다.', f);
  await trainRide(HOME[r].name, boat(r)); const first = !F(r + '_open') && r !== S.home; setF(r + '_open'); orderOf(); S.rest = { map: HOME[r].st, x: 7, y: 6 }; await Field.load(HOME[r].st, 7, 6, 'down'); await fade(false); if (first) await say('', ARR[r] || `${HOME[r].name}에 닿았다. ${MAPS[HOME[r].town].name}의 바람이 분다.`); save(true); }
{ const wrap = (k, r) => { Story[k] = () => stationMenu(r); };
  wrap('staff', 'gn'); wrap('bstaff', 'busan'); wrap('ustaff', 'ulsan'); wrap('gstaff', 'gb'); if (HOME.dg) wrap('dstaff', 'dg'); if (HOME.dj) wrap('jstaff', 'dj'); if (HOME.sj) wrap('sstaff', 'sj'); if (window.NAT_ON && window.NSPEC) for (const r of NSPEC) if (HOME[r.p]) wrap(r.p + 'staff', r.p);
  for (const h of Object.values(HOME)) { if (!h.who) continue; const o = Story[h.who]; Story[h.who] = function (e) { if (far() && HOME[S.home] === h && !F('opening_done')) return say(h.nm, F('searching') ? '놀란 친구들을 천천히 찾아 주렴.' : '어서 오렴.', { face: U(`img/f_${h.who}.webp`) }); return o.call(this, e); }; } }
