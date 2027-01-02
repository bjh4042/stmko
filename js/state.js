// 놀이 상태, 생태몬 한 마리, 저장
const mapOf = (id) => DATA.maps.maps.find((m) => m.id === id), kindOf = (id) => mapOf(id)?.kind || id, musicOf = (id) => { const m = mapOf(id); return !m ? 'town' : id === 'saeneul' && window.finOn?.() ? 'final' : id === 'lab' || /lab$/.test(id) ? 'lab' : /station$/.test(id) ? 'station' : m.indoor ? 'indoor' : id === 'cave' ? 'cave' : ['busan', 'ulsan', 'gyeongju', 'daegu', 'dokdo', 'daejeon', 'sejong', 'jeju', 'gangneung', 'jeonju', 'gwangju', 'incheon', 'seoul', 'suwon', 'yesan'].includes(id) ? id : (window.NSPEC && NSPEC.some((r) => r.town[0] === id)) ? 'town' : kindOf(id); }; // kind: 다른 고장의 지도가 따르는 바닥·소리 갈래
const MON = Object.fromEntries(DATA.monsters.map((m) => [m.family, m])), MOVE = Object.fromEntries(DATA.moves.map((m) => [m.id, m])), ITEM = Object.fromEntries(DATA.items.list.map((i) => [i.id, i])), MAPS = Object.fromEntries(DATA.maps.maps.map((m) => [m.id, m]));
const TYPE = { 햇살: '#d98a1f', 숲: '#3c7d42', 꽃: '#cf5a86', 민물: '#3a86b8', 바다: '#23558f', 흙돌: '#8a6a45', 하늘: '#6f8fc4', 밤: '#4b4380', 가시: '#8c3f6a', 얼음: '#2f98a8', 기본: '#77706a' };
const STAT = { hp: '체력', str: '힘', def: '단단함', spi: '기운', res: '끈기', spd: '날쌤' };
const SAVE = 'eco-kr-save-', rnd = Math.random;
// 진화: 친구마다 sg(0부터)가 자란 단계다. nameOf·baseOf·pic은 계통 이름(1단계)이나 친구(자란 단계)를 받는다
const stOf = (x) => (typeof x === 'string' ? MON[x].stages[0] : MON[x.f].stages[x.sg || 0]), nameOf = (x) => stOf(x).name, baseOf = (x) => stOf(x).base;
const sgAt = (f, lv, wild) => { let g = 0; const st = MON[f].stages; while (st[g].evolve && lv >= st[g].evolve.favorite) { const w = st[g].evolve.ways; if (w && wild) break; g = w ? w[lv % w.length].to : g + 1; } return g; }; // 조건이 있어야 자라는 마지막 모습은 들판에서 바로 만나지 않는다
const tyOf = (m) => stOf(m).type || MON[m.f].type, suOf = (m) => (stOf(m).type ? stOf(m).subType : MON[m.f].subType); // 갈림길로 자란 친구는 속성이 달라진다
const pic = (x, s) => { const f = typeof x === 'string' ? x : x.f, g = typeof x === 'string' ? 0 : x.sg || 0, no = (window.TMPM && TMPM[MON[f].no]) || MON[f].no; return g && s !== 'w' ? U(`img/e${no}_${g + 1}${s === 'b' ? 'b' : ''}.webp`) : U(`img/m${no}_${s}.webp`); }; // TMPM: 그림이 아직 없는 계통은 같은 속성의 앞 계통 그림을 잠깐 빌린다(nation_spec.js)
const SZ = { 소: '소형', 중: '중형', 대: '대형' }, sizeOf = (x) => stOf(x).size, isMyth = (x) => ['전설', '신화'].includes(MON[typeof x === 'string' ? x : x.f].cls); // 전설·신화급은 몸집·속성과 상관없이 길잡이 기술을 모두 배운다(사용자 12-26 11:49). // 몸집(tools/sizes.py)
const TYIC = { 햇살: 'sun', 숲: 'forest', 꽃: 'flower', 민물: 'fresh', 바다: 'sea', 흙돌: 'rock', 하늘: 'sky', 밤: 'night', 얼음: 'ice', 가시: 'thorn', 기본: 'basic' };
const tyTag = (t) => `<span class="ty" style="background:${TYPE[t]}">${TYIC[t] ? `<img class="tyi" src="${U(`img/i_t_${TYIC[t]}.webp`)}" alt="">` : ''}${t}</span>`;
let S = null, uid = 1;
const maxHp = (m) => R.statAt(baseOf(m).hp, m.lv, true);
const learnAt = (x, lv) => { const f = typeof x === 'string' ? x : x.f, mv = stOf(x).moves || {}; return MON[f].learn.filter((l) => l.level === lv).map((l) => mv[l.move] || l.move); };
function makeMon(f, lv, wild) {
  const sg = sgAt(f, lv, wild), ch = MON[f].stages[sg].moves || {}, mv = MON[f].learn.filter((l) => l.level <= lv).map((l) => ch[l.move] || l.move).filter((x, i, A) => !A.slice(i + 1).some((y) => MOVE[y].name === MOVE[x].name)); const keep = mv.length > 4 ? [...mv.filter((x) => MOVE[x].kind !== '보조' || MOVE[x].type !== '기본')].slice(-4) : mv; for (const x of [...mv].reverse()) if (keep.length < 4 && !keep.includes(x)) keep.unshift(x);
  const m = { id: uid++, f, lv, sg, exp: lv ** 3, st: null, mv: keep.map((id) => ({ id, pp: MOVE[id].pp })) }; m.hp = maxHp(m); return m;
}
// 전에 만난 친구도 레벨 3의 첫 보조 기술을 알게 한다
// 비생물 생태몬은 게임에서 뺐다(사용자 12-30). 전에 사귄 친구는 레벨 그대로 닮은 생물 친구로 바꾸고, 사라진 기술은 배울 수 있는 기술로 채운다
// 석송령은 2단계에서 3단계가 되었다(사용자 2027-01-02): 그전에 자란 석송영감은 석송영감 그대로 둔다
function living(s) { const P = s.flags && !s.flags.pine3; if (P) { s.flags.pine3 = 1; for (const m of [...(s.party || []), ...(s.box || [])]) if (m.f === '석송령' && m.sg === 1) m.sg = 2; } const G = window.GONE || {}, L = [...(s.party || []), ...(s.box || [])]; for (const m of L) { if (G[m.f]) { m.f = G[m.f]; m.sg = Math.min(m.sg || 0, MON[m.f].stages.length - 1); if (m.hp > 0) m.hp = maxHp(m); m.mv = []; } if (!MON[m.f]) continue; m.mv = (m.mv || []).filter((x) => MOVE[x.id]); if (!m.mv.length) for (const id of MON[m.f].learn.filter((l) => l.level <= m.lv && MOVE[l.move]).slice(-4).map((l) => l.move)) m.mv.push({ id, pp: MOVE[id].pp }); } for (const f of Object.keys(s.dex || {})) if (!MON[f]) { const g = G[f]; if (g) s.dex[g] = Math.max(s.dex[g] || 0, s.dex[f]); delete s.dex[f]; } return s; }
// 12-30 아침에 잠깐 팔던 물건: 없어진 것은 값(20,000원)을 돌려준다
// 화폐는 원(2026-12-30). 저장되는 값은 예전 그대로이고 보일 때만 1 = 100원으로 바꾼다
// 난이도(사용자 12-30 20:10): k 우리 생태몬의 공격·방어, r 경험치·돈. 옛 저장은 보통. 새로 시작할 때 한 번 고른다
const DIFF = [{ n: '쉬움', k: 1.5, r: 1.2 }, { n: '보통', k: 1, r: 1 }, { n: '어려움', k: .8, r: .8 }], diffNow = () => DIFF[typeof S === 'undefined' || !S ? 1 : S.flags.diff_easy ? 0 : S.flags.diff_hard ? 2 : 1], pay = (n) => Math.round(n * diffNow().r);
const CH = new Set(), won = (n) => Math.round(n * 100).toLocaleString('ko-KR') + '원';
const GONEI = ['햇살조각', '달빛조각', '눈꽃조각', '물결조각', '이끼조각', '용궁구슬', '얼음잉어비늘', '계수나뭇잎', '날개옷', '도깨비불', '서천꽃', '설문대흙'];
function fixMoves(s) { living(s); for (const a of GONEI) if (s.bag?.[a]) { s.money = (s.money || 0) + s.bag[a] * 200; delete s.bag[a]; } for (const [a, b] of [['바위밀기', '돌굴리기'], ['바위부수기', '돌길트기'], ['파도타기', '윤슬물길'], ['하늘날기', '구름바람길']]) if (s.bag?.['씨앗:' + a]) { s.bag['씨앗:' + b] = (s.bag['씨앗:' + b] || 0) + s.bag['씨앗:' + a]; delete s.bag['씨앗:' + a]; } for (const m of [...(s.party || []), ...(s.box || [])]) if (m.lv >= 3 && m.mv.length < 4) for (const id of learnAt(m.f, 3)) if (!m.mv.some((x) => x.id === id)) m.mv.push({ id, pp: MOVE[id].pp }); return s; }
const seen = (f, v = 1) => { S.dex[f] = Math.max(S.dex[f] || 0, v); };
function addMon(m) { seen(m.f, 2); if (S.party.length < 6) { S.party.push(m); return true; } S.box.push(m); return false; }
const healAll = () => S.party.concat(S.box).forEach((m) => { m.hp = maxHp(m); m.st = null; m.mv.forEach((x) => (x.pp = MOVE[x.id].pp)); });
const give = (id, n = 1) => { S.bag[id] = (S.bag[id] || 0) + n; if (S.bag[id] <= 0) delete S.bag[id]; window.gotNote?.(id, n); };
const F = (k) => !!S.flags[k], setF = (...k) => k.forEach((x) => (S.flags[x] = 1));
const RGN = { forest: 'gn', wetland: 'gn', field: 'gn', coast: 'gn', cave: 'gn', busan: 'busan', eulsuk: 'busan', igidae: 'busan', dokdo: 'gb', ulsan: 'ulsan', daesup: 'ulsan', bangudae: 'ulsan', gyeongju: 'gb', cheomseong: 'gb', gampo: 'gb' }, NLV = { gn: 3, busan: 11, ulsan: 14, gb: 18 }, TLV = [3, 8, 13, 18], BK = (r) => (r === 'gn' ? 'badge_gyeongnam' : 'badge_' + r);
const lvShift = (map) => { const h = S && S.home, r = RGN[map]; if (!h || !r) return 0; const o = S.order || [h], i = o.indexOf(r); return TLV[Math.min(TLV.length - 1, i < 0 ? o.length : i)] - NLV[r]; };
// 상대 레벨을 내 친구들 레벨에 맞춘다(사용자 12-27 13:41). 내가 많이 앞서면 따라 올라오고, 많이 뒤처지면 내려온다. k: 0 들판, 1 겨루는 사람, 2 지킴이
// 고장 파일들이 끼워 넣는 판정(보이는가·반짝이는가·이미 겨뤘는가). 나중에 넣은 것부터 묻고, 답이 없으면(undefined) 앞의 것으로 넘어간다.
const HOOK = { vis: [], spark: [], beaten: [] }, hookRun = (L, self, a) => { for (let i = L.length - 1; i >= 0; i--) { const r = L[i].apply(self, a); if (r !== undefined) return r; } };
const myTop = () => { if (!(S && S.party && S.party.length)) return 0; const L = S.party.map((m) => m.lv).sort((a, b) => b - a).slice(0, 3); return Math.round((L[0] + L.reduce((a, b) => a + b, 0) / L.length) / 2); }; // 가장 센 친구와 앞 셋의 평균 사이(한 마리만 키운 아이에게 너무 세지 않게)
const fitLv = (lv, k = 0) => { const t = myTop(); if (!t || !F('opening_done')) return lv; const j = k ? 0 : (Math.random() * 3) | 0, hi = t - [3, 2, 0][k] - j, lo = t + [-1, 1, 2][k] - (j > 1 ? 1 : 0); return Math.max(2, Math.min(60, capNow() + (k === 2 ? 2 : 0), lv < hi ? hi : lv > lo ? lo : lv)); };
const capNow = () => Math.min(60, 22 + 3 * badges()); // 증표 하나마다 3씩 더 자란다(사용자 확정)
// 연구원의 첫인사: 어느 차례로 와도 맞게 지금까지 모은 조각 수로 말한다
const PCS = () => (badges() ? `방위 조각을 ${badges()}개나 되찾았구나!` : '우리 고장부터 함께 지켜 보자!');
const badges = () => (F('badge_gyeongnam') ? 1 : 0) + (F('badge_busan') ? 1 : 0) + (F('badge_ulsan') ? 1 : 0) + (F('badge_gb') ? 1 : 0) + (F('badge_dg') ? 1 : 0) + (F('badge_dj') ? 1 : 0) + (F('badge_sj') ? 1 : 0) + (window.NAT_ON && window.NSPEC ? NSPEC.filter((r) => F('badge_' + r.p)).length : 0);
const alive = () => S.party.some((m) => m.hp > 0);
const isNight = () => Sky.dark(window.Field?.map?.id || S.map) > .5;
const labDoor = (m) => m.entities.find((x) => x.kind === 'door' && /lab$/.test(x.id));
const newState = () => ({ version: 1, slot: 1, name: '나', gender: 'boy', rival: { name: '친구', gender: 'girl' }, starter: null, party: [], box: [], bag: {}, money: 0, flags: { pine3: 1 }, dex: {}, map: 'town', x: MAPS.town.start[0], y: MAPS.town.start[1], face: 'up', tv: MAPS.town.rev, rest: { map: 'town', x: MAPS.town.start[0], y: MAPS.town.start[1] }, night: null, wx: null, time: 0, lost: {} });
let canSave = true;
function save(quiet) { if (!S || !S.slot || window.NOSAVE) return; if (window.Field?.p) Object.assign(S, { map: Field.map.id, x: Field.p.x, y: Field.p.y, face: Field.p.face }); S.uid = uid; S.at = Date.now(); try { localStorage.setItem(SAVE + S.slot, JSON.stringify(S)); if (!quiet) { Sound.fx('save'); toast('저장했어요.'); } } catch { if (canSave) toast('이 브라우저에서는 저장할 수 없어요. 놀이는 할 수 있어요.', 3200); canSave = false; } }
// 없어진 지도(창원의 두 집 등)에서 저장했으면 마지막 쉼터로
const readSave = (n) => { try { return normSave(localStorage.getItem(SAVE + n)); } catch { return null; } };
// 저장 기록 씻기(2027-01-02 안전 점검 C3): 남에게 받은 파일·글자표에 화면 꾸밈 글자(< > " ' ` &)가 들어 있어도 글자로만 남게, 값과 이름표(열쇠)에서 모두 뺀다
const scrub = (v, d = 0) => { if (typeof v === 'string') return v.replace(/[<>"'`&\\]/g, ''); if (!v || typeof v !== 'object') return v; if (d > 12) return null; if (Array.isArray(v)) return v.map((q) => scrub(q, d + 1)); const o = {}; for (const k of Object.keys(v)) if (!/^(__proto__|constructor|prototype)$/.test(k)) o[scrub(k)] = scrub(v[k], d + 1); return o; };
function normSave(raw) { try { const s = scrub(JSON.parse((raw || 'null').replace(/"(통영 벅수|가야 오리 토기)"/g, '"상괭이"').replace(/"(몽돌|해금강 바위|무지개)"/g, (_, k) => `"${{ 몽돌: '집게', '해금강 바위': '거북손', 무지개: '달팽이' }[k]}"`))); if (!s || s.version !== 1) return null; if (!MAPS[s.map]) Object.assign(s, s.rest); if ((s.tv || 1) !== MAPS.town.rev) { const [x, y] = MAPS.town.start; for (const q of [s, s.rest, s.tree]) if (q && isTown(q.map || q.m) && (q.map || q.m) !== 'town') q.y += 4; /* 마을 위쪽에 선로 네 줄이 생김 */ if (s.map === 'town') Object.assign(s, { x, y, face: 'up' }); if (s.rest?.map === 'town') Object.assign(s.rest, { x, y }); s.tv = MAPS.town.rev; } return s; } catch { return null; } }
const PEOPLE = Object.fromEntries(DATA.people.list.map((p) => [p.id, p]));
const who = (w) => w.replace('{라이벌}', S.rival.name).replace('{나}', S.name);
// 이름의 받침에 맞춘다: "{나}!" 같은 짧은 부름만 쓰므로 그대로 바꾼다
const fill = (t) => t.replaceAll('{나}', S.name).replaceAll('{라이벌}', S.rival.name);
const FACE = { 슬기: 'siyun', '도담 연구원': 'dodam', 보리: 'bori', '뱃사공 할아버지': 'grandpa', 여울: 'ujaeryong', 논개: 'yeoul', 한결: 'hangyeol', '마을 어르신': 'elder', '바다 연구원': 'scientist', 행동대원: 'agent', '행동대원 1': 'agent', '행동대원 2': 'agent', '첫째 토막': 'v3', '둘째 토막': 'kid', '셋째 토막': 'v4', '곤충 관찰 학생': 'bug', 등산객: 'hiker', '화석 좋아하는 학생': 'fossil', 소리찌꾼: 'angler', '하늘 관찰 학생': 'bird', '상점 주인': 'shop' };
const rg = () => (S.gender === 'boy' ? 'girl' : 'boy'); // 라이벌은 고르지 않은 쪽 주인공 그림(옛 rboy·rgirl 그림은 보관)
const faceOf = (w) => { const k = w === '{라이벌}' || w === S.rival.name ? rg() : w === '{나}' || w === S.name ? S.gender : FACE[w]; return k ? U(`img/f_${k}.webp`) : null; };

// 대결을 시작할 때 보이는 사람. 원화가 있으면 원화, 없으면 얼굴 그림
// 겨루기에는 온몸 그림을 쓴다(사용자 12-30 23:16). 온몸 그림이 아직 없는 사람만 적는다
const NOFULL = new Set(['boykid', 'granny', 'guide', 'kid', 'shop', 'staff', 'v2']), FULL = { has: (k) => !NOFULL.has(k), add() {} }, trainerPic = (k) => U(`img/${FULL.has(k) ? 't' : 'f'}_${k}.webp`);

// 울음소리 갈래(거제도편 소리): 생물 갈래를 이름으로 정한다. 2026-12-30 전수 정리(전에는 걷는 새가 짐승 소리를 냈다)
const CRYK = { bird: '따오기 까치 참새 청둥오리 꿩 솔개 팔색조 큰고니 갈매기 물수리 떼까마귀 재두루미 새매 올빼미 긴꼬리딱새 흰꼬리수리 제비 민물가마우지 벌매 저어새 종다리 크낙새 까막딱따구리 긴점박이올빼미 참매 황새 넓적부리도요 잿빛개구리매 양비둘기 노랑부리백로 검독수리 두루미 흑두루미 수리부엉이 독수리 참수리 붉은배새매 매 흰목물떼새 오방신장 익룡_화석', wing: '토종꿀벌 잠자리 매미 장수말벌 붉은점모시나비 대모잠자리 쌍꼬리부전나비 붉은박쥐', bug: '무당벌레 귀뚜라미 소금쟁이 물방개 장수풍뎅이 사슴벌레 메뚜기 사마귀 장수하늘소 비단벌레 반딧불이 물장군 지네 애기뿔소똥구리', fish: '미꾸라지 메기 멸치 남방동사리 고등어 황어 감돌고기 흰수마자 열목어 가시고기 미호종개 임실납자루 퉁사리 복어 빙어 부안종개 버들가지 좀수수치', sea: '나팔고둥 문어 상괭이 귀신고래 큰바다사자 점박이물범 남방큰돌고래 오징어 성게 굴 오륙도 둔한진총산호', crab: '가재 집게 갯게 거북손 꽃게 삼엽충_화석 기수갈고둥', frog: '맹꽁이 금개구리 수원청개구리 두꺼비', rep: '유혈목이 아무르장지뱀 도마뱀붙이 구렁이 이끼도롱뇽 남생이 표범장지뱀 비바리뱀 달팽이 거제외줄달팽이 거제도롱뇽 고리도롱뇽 울릉도달팽이', mam: '담비 고라니 다람쥐 멧돼지 멧토끼 고슴도치 오소리 두더지 공룡_화석 여우 하늘다람쥐 수달 너구리 삵 산양 무산쇠족제비 반달가슴곰 하회탈 신라_토우', plant: '무궁화 민들레 연꽃 진달래 억새 유자 가는동자꽃 동백나무 섬초롱꽃 감 참외 큰구와꼬리풀 사과 백목련 복숭아 대청부채 단양쑥부쟁이 층층둥굴레 미선나무 매화마름 밤나무 호두 가시연 구상나무 감귤 대나무 화경솔밭버섯 벼 탱자나무 풍란 자주땅귀개 석곡 애기송이풀 대흥란 눈잣나무 얼음새꽃 제주고사리삼' }, CRYF = {}; for (const [k, v] of Object.entries(CRYK)) for (const f of v.split(' ')) CRYF[f.replace('_', ' ')] = k;
const cryOf = (x) => { const f = typeof x === 'string' ? x : x.f, m = MON[f], big = (typeof x === 'string' ? 0 : x.sg || 0) >= 1; if (isMyth(f)) return 'cry_legend'; const k = CRYF[f] || (/나무|현고수|석송령|측백|백송|주목|정이품송/.test(f) || m.cls === '보호수' ? 'plant' : 'spirit'); return 'cry_' + (big && k === 'bird' ? 'bigbird' : big && k === 'mam' ? 'bigmam' : k); };
