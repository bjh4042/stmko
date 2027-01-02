// 주민과 라이벌의 동선(사용자 12-25 22:51). 자세한 표는 pilot/docs/ROUTES.md
// 주민: 낮에는 정해진 자리들을 차례로 걸어 다니고, 밤에는 첫 자리로 돌아가 쉰다. 곁에 가면 멈춰 선다. 문과 길목에는 멈추지 않는다.
const ROUTE = {
  town: { villager1: [[11, 14], [4, 13], [16, 14]], villager2: [[16, 21], [13, 24], [16, 18]], villager3: [[10, 27], [20, 27], [14, 25]], villager4: [[26, 17], [25, 12], [20, 15]], choichiwon: [[20, 13], [22, 12], [15, 13]] },
  busan: { b_kid: [[5, 11], [3, 14], [9, 15]], b_aunt: [[23, 10], [23, 7], [17, 9]], b_uncle: [[18, 15], [25, 15], [22, 14]] },
  ulsan: { u_kid: [[5, 8], [10, 8], [3, 8]], u_aunt: [[23, 10], [24, 7], [18, 11]] },
  gyeongju: { g_kid: [[5, 8], [10, 8], [3, 8]], g_aunt: [[23, 10], [24, 7], [18, 11]] },
  daesup: { u_walker: [[26, 13], [21, 13], [29, 13]] }, cheomseong: { g_walker: [[26, 13], [21, 13], [29, 13]] } };
// 라이벌: 고장마다 ①역 앞에서 먼저 와 있다가 들로 떠남 → ②들 하나에서 실마리 → ③들 둘 어귀에서 지킴이 이야기 → ④증표를 얻으면 역 앞에서 겨루고 다음 기차를 탐
const RIV = {
  busan: { town: 'busan', at: [9, 7], out: [14, 1], door: [6, 5], f1: 'eulsuk', f1at: [18, 20], f2: 'igidae', f2at: [18, 3], ok: 'eulsuk_restored', lead: 'bakchajeong', mons: ['갈매기', '고등어'],
    come: ['너도 부산에 왔구나! 바다 냄새 나지?', '을숙도에 눈고니가 못 내려앉는대. 내가 먼저 가서 살펴볼게!'], one: ['갈대 사이에 낡은 그물이 셋이나 걸려 있어.', '나는 물가 쪽을 볼게. 너는 안쪽 갈대밭을 봐 줘.'], two: ['등대 기둥은 하나를 누르면 옆 불빛도 함께 바뀌더라.', '누르기 전에 어디가 바뀔지 먼저 그려 보면 쉬워.'], last: '부산의 증표, 축하해! 바닷바람 맞으며 나도 많이 배웠어. 기차 오기 전에 한판 어때?' },
  ulsan: { town: 'ulsan', at: [12, 7], out: [1, 10], door: [14, 5], f1: 'daesup', f1at: [27, 9], f2: 'bangudae', f2at: [3, 9], ok: 'daesup_restored', lead: 'parksangjin', mons: ['구렁이', '떼까마귀'],
    come: ['태화강역이야! 강이 정말 맑지?', '저녁마다 까막둥 떼가 하늘만 맴돈대. 대숲 쪽으로 먼저 가 볼게.'], one: ['밤인데 숲이 낮처럼 환해. 이러면 누구라도 못 자겠다.', '탐조등은 모두 셋이야. 나는 길가를 살필 테니 너는 숲 안쪽을 부탁해.'], two: ['바위 그림을 보니까 바다에서 시작해 뭍으로 올라오는 이야기 같아.', '안내판을 천천히 읽어 봐.'], last: '울산의 증표까지! 까막둥 떼 춤추는 거 나도 봤어. 겨루기로 축하하자!' },
  gb: { town: 'gyeongju', at: [11, 7], out: [1, 10], door: [14, 5], f1: 'cheomseong', f1at: [28, 9], f2: 'gampo', f2at: [3, 6], ok: 'cheomseong_restored', lead: 'isabu', mons: ['참외', '재두루미'],
    come: ['여기가 탈춤으로 이름난 안동이래!', '첨성대 들판 꽃밭이 망가졌다더라. 남쪽으로 먼저 갈게.'], one: ['꽃밭 울타리가 셋이나 쓰러져 있어.', '붉은모시는 꽃밭이 조용해야 돌아온대. 밖에서만 고치자.'], two: ['방위 돌은 해 뜨는 쪽부터 생각하면 돼.', '이사부 지킴이는 힘보다 슬기를 본대. 파이팅!'], last: '경북의 증표를 얻었구나! 이제 우리 둘 다 꽤 단단해졌어. 제대로 겨뤄 볼까?' },
  gn: { town: 'town', at: [7, 12], door: [5, 10], lead: 'yeoul', mons: ['잠자리', '다람쥐'], last: '우포늪이 되살아난 날, 잊지 못할 거야. 기차를 타기 전에 처음처럼 한판 겨루자!' } };
window.addRoute?.(ROUTE, RIV);
if (window.MAPFIX) for (const k in MAPFIX.R) ROUTE[k] = Object.assign(ROUTE[k] || {}, MAPFIX.R[k]);   // 다시 그린 들의 동선(mapfix.js)
// 창원 밖의 마을은 위쪽에 선로 네 줄이 생겨 모든 자리가 네 칸 아래다(2027-01-01 regate2.py)
{ const TW = ['busan', 'ulsan', 'gyeongju', 'daegu', 'daejeon', 'sejong', ...(window.NSPEC || []).map((r) => r.town[0])], dn = (q) => q && [q[0], q[1] + 4];
  for (const t of TW) if (ROUTE[t]) ROUTE[t] = Object.fromEntries(Object.entries(ROUTE[t]).map(([k, L]) => [k, L.map(dn)]));
  for (const r in RIV) if (r !== 'gn') { RIV[r].at = dn(RIV[r].at); RIV[r].door = dn(RIV[r].door); RIV[r].out = dn(RIV[r].out); } }
// 길목 자리(pilot/tools/regate.py 2027-01-01): 라이벌이 들 어귀에 서는 칸과 마을에서 떠나는 칸
const GATEPOS = {"f": {"eulsuk": [30, 15], "bangudae": [8, 18], "cheomseong": [11, 3], "palgong": [24, 18], "geumho": [26, 10], "jangtae": [20, 3], "gapcheon": [15, 16], "buyeo": [15, 3], "sinduri": [26, 8], "maisan": [3, 11], "mangyeong": [26, 16], "jirisan": [3, 12], "ganghwa": [26, 8], "namsan": [15, 3], "hangang": [26, 7], "gwangneung": [13, 18], "yeoju": [3, 9], "seorak": [3, 11], "saeneul": [15, 18], "jungangtap": [3, 8], "forest": [26, 39]}, "o": {"eulsuk": [1, 14], "igidae": [14, 27], "daesup": [1, 14], "bangudae": [9, 5], "cheomseong": [14, 27], "gampo": [28, 14], "palgong": [7, 5], "geumho": [1, 14], "jangtae": [14, 27], "gapcheon": [7, 5], "buyeo": [14, 27], "sinduri": [1, 14], "maisan": [28, 14], "mangyeong": [1, 14], "jirisan": [28, 14], "sinan": [14, 27], "baengnyeong": [1, 14], "ganghwa": [9, 5], "namsan": [14, 27], "hangang": [1, 14], "gwangneung": [9, 5], "yeoju": [28, 14], "seorak": [28, 14], "odae": [14, 27], "saeneul": [19, 5], "jungangtap": [28, 14], "forest": [1, 14], "field": [14, 27], "janggun": [1, 14], "geumgang": [14, 27], "gotjawal": [1, 14], "daejeong": [14, 27]}};
for (const r in RIV) { const v = RIV[r]; if (GATEPOS.f[v.f1]) v.f1at = GATEPOS.f[v.f1]; if (GATEPOS.f[v.f2]) v.f2at = GATEPOS.f[v.f2]; if (GATEPOS.o[v.f1]) v.out = GATEPOS.o[v.f1]; }
// 라이벌의 곁 친구: 내 첫 친구, 지금 함께 다니는 친구와 겹치면 그 고장 들에 사는 다른 생태몬으로 바꾼다(사용자 2027-01-02 20:46). 마릿수는 예전 그대로
const rivalMates = (v) => { const fam = (m) => m.family || m.f, mine = new Set([S.starter, S.rivalMon, ...S.party.map(fam)]), L = v.mons.filter((f) => f !== S.rivalMon), n = L.length, out = L.filter((f) => !mine.has(f));
  const pool = [v.f1, v.f2, v.town === 'town' ? 'forest' : null, v.town === 'town' ? 'wetland' : null].flatMap((id) => (DATA.encounters.find((e) => e.map === id)?.list || []).map((l) => l.family)).filter((f, i, a) => a.indexOf(f) === i && MON[f] && !isMyth(f));
  for (const f of pool) { if (out.length >= n) break; if (!mine.has(f) && !out.includes(f)) out.push(f); } return out; };
const rivNow = (map) => { // 지금 이 지도에 라이벌이 서 있을 자리
  if (!S?.rivalMon || !F('opening_done')) return null; for (const [r, v] of Object.entries(RIV)) { const badge = F(BK(r)), home = S.home || 'gn', open = r === home || F(r + '_open'), mid = v.ok && F(v.ok);
    if (!open || F('rv_' + r)) continue; if (badge && (r !== 'gn' || home !== 'gn' || F('protect_done'))) { if (map === v.town) return { r, v, k: 'last', at: v.at, bang: 1 }; continue; }
    if (r === 'gn' || badge) continue; if (!mid && r !== home && !F('rv1_' + r)) { if (map === v.town) return { r, v, k: 'come', at: v.at, bang: 1 }; continue; } if (!mid && map === v.f1) return { r, v, k: 'one', at: v.f1at }; if (mid && map === v.f2) return { r, v, k: 'two', at: v.f2at }; }
  const h = S.home || 'gn'; if (Object.keys(RIV).every((r) => F('rv_' + r)) && map === RIV[h].town) return { r: h, v: RIV[h], k: 'again', at: RIV[h].at }; return null; };
{ const rf = Field.refresh, up = Field.update, on = () => !window.BOT || window.ROUTES;
  Field.refresh = function () { const old = this.rtMap === this.map.id ? this.ents : []; rf.call(this); this.rtMap = this.map.id; const R = ROUTE[this.map.id] || {}, q = rivNow(this.map.id);
    if (q) this.ents.push({ id: 'rival_now', kind: 'npc', x: q.at[0], y: q.at[1], px: q.at[0] * T, py: q.at[1] * T, face: 'down', home0: 'down', spr: rg(), bang: q.bang });
    for (const e of this.ents) { if (!R[e.id]) continue; e.rt = R[e.id]; const o = old.find((p) => p.id === e.id && p.rt); if (o) for (const k of ['x', 'y', 'px', 'py', 'face', 'face0', 'mv', 'foot', 'dist', 'rmv', 'ri', 'rw']) if (o[k] !== undefined) e[k] = o[k]; if (o) e.home0 = null; } };
  Field.update = function (dt) { up.call(this, dt); if (!this.p || !on()) return; const p = this.p; for (const e of this.ents) { if (!e.rt) continue;
    if (e.rmv) { const [a, b] = VEC[e.face0], sp = 2.3 * T * dt; e.face = e.face0; e.px += a * sp; e.py += b * sp; e.dist += sp; if (e.dist >= T) { e.px = e.x * T; e.py = e.y * T; e.rmv = 0; e.mv = 0; } continue; }
    if (this.busy || Battle.on || !F('opening_done') || Math.abs(p.x - e.x) + Math.abs(p.y - e.y) <= 1 || this.auto?.hit === e) continue; if ((e.rw = (e.rw ?? 2 + rnd() * 3) - dt) > 0) continue;
    const L = e.rt, i = isNight() ? 0 : (e.ri || 0) % L.length, [x, y] = L[i]; if (e.x === x && e.y === y) { e.ri = i + 1; e.rw = 3 + rnd() * 4; if (rnd() < .6) e.face = 'down'; continue; }
    const d = this.pathTo(e, x, y)[0]; if (!d) { e.ri = i + 1; e.rw = 2; continue; } const [a, b] = VEC[d], X = e.x + a, Y = e.y + b; if ((p.x === X && p.y === Y) || this.blocked(X, Y) || this.map.warps.some((w) => w.cells.some((c) => c[0] === X && c[1] === Y))) { e.rw = .8; continue; }
    e.face0 = e.face = d; e.x = X; e.y = Y; e.rmv = e.mv = 1; e.dist = 0; e.foot = (e.foot || 0) + 1; e.rw = 0; } };
  // 라이벌이 걸어서 화면 밖이나 역 안으로 떠난다
  const leave = async (e, to) => { e.bang = 0; const P = Field.pathTo(e, ...to); await Field.walk(e, P.slice(0, 16), 120); e.x = e.y = -9; e.px = e.py = -999; };
  Story.rival_now = async function (e) { const q = rivNow(Field.map.id); if (!q) return; const n = S.rival.name, v = q.v; if (q.k !== 'last') { for (const t of v[q.k]) await sayN(n, t); if (q.k === 'come') { setF('rv1_' + q.r); await leave(e, v.out); save(true); } return; }
    await sayN(n, q.k === 'again' ? '돌아왔구나! 그동안 얼마나 자랐는지 보여 줄래?' : v.last); if (!(await ask(`${josa(n, '과', '와')} 겨룰까요?`, '겨루자!', '조금 있다가'))) return sayN(n, '좋아, 준비되면 말해. 여기서 기다릴게.'); if (!alive()) return sayN(n, '네 친구들이 지쳐 보여. 쉼터부터 다녀와!');
    const again = q.k === 'again', lv = again ? capNow() : fitLv(Math.max(...TR[v.lead].party.map((m) => m.level)) + lvShift(q.r === 'gn' ? 'wetland' : v.f2), 2), mates = rivalMates(v); const r = await Battle.start([...mates.map((f) => makeMon(f, lv - 2)), makeMon(S.rivalMon, lv)], { kind: 'person', name: n, face: trainerPic(rg()), map: Field.map.id, money: 120 }); healAll();
    if (again) { await sayN(n, r === 'win' ? '역시 대단해! 또 겨루자, 언제든지.' : '오늘은 내가 이겼네! 또 와.'); return save(true); } if (r === 'win') { await sayN(n, '와, 졌다! 네 친구들 눈빛이 정말 든든해. 다음 고장에서는 안 질 거야!'); give('비단쌈지', 2); Sound.fx('item'); await say('', `${josa(n, '이', '가')} 비단쌈지 2개를 나누어 주었다.`); } else await sayN(n, '이번엔 내가 조금 앞섰네! 다음 고장에서 또 겨루자.'); await say('', `${josa(n, '이', '가')} 친구들의 기운도 북돋아 주었다.`); setF('rv_' + q.r); await leave(e, v.door); save(true); };
  const ql = window.questList; window.questList = function () { const L = ql(); for (const [r, v] of Object.entries(RIV)) { const at = r === (S.home || 'gn') || F(r + '_open'); if (!at || !S.rivalMon || !F(BK(r))) continue; if (r === 'gn' && (S.home || 'gn') === 'gn' && !F('protect_done')) continue; const nm = MAPS[v.town].name; L.push({ kind: '라이벌', name: `${S.rival.name}의 도전 (${{ gn: '경남', busan: '부산', ulsan: '울산', gb: '경북', dg: '대구', dj: '대전', sj: '세종', ...Object.fromEntries((window.NSPEC || []).map((r) => [r.p, r.name])) }[r]})`, text: F('rv_' + r) ? '겨루기를 마쳤다.' : `${nm}의 역 앞에서 기다리고 있다.`, done: F('rv_' + r) }); } return L; };
}
