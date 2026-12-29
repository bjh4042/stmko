// 놀이 상태, 생태몬 한 마리, 저장
const mapOf = (id) => DATA.maps.maps.find((m) => m.id === id), kindOf = (id) => mapOf(id)?.kind || id, musicOf = (id) => { const m = mapOf(id); return !m ? 'town' : id === 'lab' || /lab$/.test(id) ? 'lab' : /station$/.test(id) ? 'station' : m.indoor ? 'indoor' : id === 'cave' ? 'cave' : ['busan', 'ulsan', 'gyeongju', 'daegu', 'dokdo'].includes(id) ? id : id === 'daejeon' || id === 'sejong' || (window.NSPEC && NSPEC.some((r) => r.town[0] === id)) ? 'town' : id === 'busan' || id === 'ulsan' || id === 'gyeongju' || id === 'daegu' ? 'town' : id === 'cave' ? 'forest' : kindOf(id); }; // kind: 다른 고장의 지도가 따르는 바닥·소리 갈래
const MON = Object.fromEntries(DATA.monsters.map((m) => [m.family, m])), MOVE = Object.fromEntries(DATA.moves.map((m) => [m.id, m])), ITEM = Object.fromEntries(DATA.items.list.map((i) => [i.id, i])), MAPS = Object.fromEntries(DATA.maps.maps.map((m) => [m.id, m]));
const TYPE = { 햇살: '#d98a1f', 숲: '#3c7d42', 꽃: '#cf5a86', 민물: '#3a86b8', 바다: '#23558f', 흙돌: '#8a6a45', 하늘: '#6f8fc4', 밤: '#4b4380', 가시: '#8c3f6a', 얼음: '#2f98a8', 기본: '#77706a' };
const STAT = { hp: '체력', str: '힘', def: '단단함', spi: '기운', res: '끈기', spd: '날쌤' };
const SAVE = 'eco-kr-save-', rnd = Math.random;
// 진화: 친구마다 sg(0부터)가 자란 단계다. nameOf·baseOf·pic은 계통 이름(1단계)이나 친구(자란 단계)를 받는다
const stOf = (x) => (typeof x === 'string' ? MON[x].stages[0] : MON[x.f].stages[x.sg || 0]), nameOf = (x) => stOf(x).name, baseOf = (x) => stOf(x).base;
const sgAt = (f, lv) => { let g = 0; const st = MON[f].stages; while (st[g + 1] && st[g].evolve && lv >= st[g].evolve.favorite) g++; return g; };
const pic = (x, s) => { const f = typeof x === 'string' ? x : x.f, g = typeof x === 'string' ? 0 : x.sg || 0, no = (window.TMPM && TMPM[MON[f].no]) || MON[f].no; return g && s !== 'w' ? U(`img/e${no}_${g + 1}${s === 'b' ? 'b' : ''}.webp`) : U(`img/m${no}_${s}.webp`); }; // TMPM: 그림이 아직 없는 계통은 같은 속성의 앞 계통 그림을 잠깐 빌린다(nation_spec.js)
const SZ = { 소: '소형', 중: '중형', 대: '대형' }, sizeOf = (x) => stOf(x).size, isMyth = (x) => ['전설', '신화'].includes(MON[typeof x === 'string' ? x : x.f].cls); // 전설·신화급은 몸집·속성과 상관없이 길잡이 기술을 모두 배운다(사용자 12-26 11:49). // 몸집(tools/sizes.py)
const TYIC = { 햇살: 'sun', 숲: 'forest', 꽃: 'flower', 민물: 'fresh', 바다: 'sea', 흙돌: 'rock', 하늘: 'sky', 밤: 'night', 얼음: 'ice', 가시: 'thorn', 기본: 'basic' };
const tyTag = (t) => `<span class="ty" style="background:${TYPE[t]}">${TYIC[t] ? `<img class="tyi" src="${U(`img/i_t_${TYIC[t]}.webp`)}" alt="">` : ''}${t}</span>`;
let S = null, uid = 1;
const maxHp = (m) => R.statAt(baseOf(m).hp, m.lv, true);
const learnAt = (f, lv) => MON[f].learn.filter((l) => l.level === lv).map((l) => l.move);
function makeMon(f, lv) {
  const mv = MON[f].learn.filter((l) => l.level <= lv).map((l) => l.move); const keep = mv.length > 4 ? [...mv.filter((x) => MOVE[x].kind !== '보조' || MOVE[x].type !== '기본')].slice(-4) : mv; for (const x of [...mv].reverse()) if (keep.length < 4 && !keep.includes(x)) keep.unshift(x);
  const m = { id: uid++, f, lv, sg: sgAt(f, lv), exp: lv ** 3, st: null, mv: keep.map((id) => ({ id, pp: MOVE[id].pp })) }; m.hp = maxHp(m); return m;
}
// 전에 만난 친구도 레벨 3의 첫 보조 기술을 알게 한다
function fixMoves(s) { for (const [a, b] of [['바위밀기', '돌굴리기'], ['바위부수기', '돌길트기'], ['파도타기', '윤슬물길'], ['하늘날기', '구름바람길']]) if (s.bag?.['씨앗:' + a]) { s.bag['씨앗:' + b] = (s.bag['씨앗:' + b] || 0) + s.bag['씨앗:' + a]; delete s.bag['씨앗:' + a]; } for (const m of [...(s.party || []), ...(s.box || [])]) if (m.lv >= 3 && m.mv.length < 4) for (const id of learnAt(m.f, 3)) if (!m.mv.some((x) => x.id === id)) m.mv.push({ id, pp: MOVE[id].pp }); return s; }
const seen = (f, v = 1) => { S.dex[f] = Math.max(S.dex[f] || 0, v); };
function addMon(m) { seen(m.f, 2); if (S.party.length < 6) { S.party.push(m); return true; } S.box.push(m); return false; }
const healAll = () => S.party.concat(S.box).forEach((m) => { m.hp = maxHp(m); m.st = null; m.mv.forEach((x) => (x.pp = MOVE[x.id].pp)); });
const give = (id, n = 1) => { S.bag[id] = (S.bag[id] || 0) + n; if (S.bag[id] <= 0) delete S.bag[id]; };
const F = (k) => !!S.flags[k], setF = (...k) => k.forEach((x) => (S.flags[x] = 1));
const RGN = { forest: 'gn', wetland: 'gn', field: 'gn', coast: 'gn', cave: 'gn', busan: 'busan', eulsuk: 'busan', igidae: 'busan', dokdo: 'busan', ulsan: 'ulsan', daesup: 'ulsan', bangudae: 'ulsan', gyeongju: 'gb', cheomseong: 'gb', gampo: 'gb' }, NLV = { gn: 3, busan: 11, ulsan: 14, gb: 18 }, TLV = [3, 8, 13, 18], BK = (r) => (r === 'gn' ? 'badge_gyeongnam' : 'badge_' + r);
const lvShift = (map) => { const h = S && S.home, r = RGN[map]; if (!h || h === 'gn' || !r) return 0; const o = S.order || [h], i = o.indexOf(r); return TLV[Math.min(TLV.length - 1, i < 0 ? o.length : i)] - NLV[r]; };
// 상대 레벨을 내 친구들 레벨에 맞춘다(사용자 12-27 13:41). 내가 많이 앞서면 따라 올라오고, 많이 뒤처지면 내려온다. k: 0 들판, 1 겨루는 사람, 2 지킴이
// 고장 파일들이 끼워 넣는 판정(보이는가·반짝이는가·이미 겨뤘는가). 나중에 넣은 것부터 묻고, 답이 없으면(undefined) 앞의 것으로 넘어간다.
const HOOK = { vis: [], spark: [], beaten: [] }, hookRun = (L, self, a) => { for (let i = L.length - 1; i >= 0; i--) { const r = L[i].apply(self, a); if (r !== undefined) return r; } };
const myTop = () => { if (!(S && S.party && S.party.length)) return 0; const L = S.party.map((m) => m.lv).sort((a, b) => b - a).slice(0, 3); return Math.round((L[0] + L.reduce((a, b) => a + b, 0) / L.length) / 2); }; // 가장 센 친구와 앞 셋의 평균 사이(한 마리만 키운 아이에게 너무 세지 않게)
const fitLv = (lv, k = 0) => { const t = myTop(); if (!t || !F('opening_done')) return lv; const j = k ? 0 : (Math.random() * 3) | 0, hi = t - [3, 2, 0][k] - j, lo = t + [1, 2, 3][k] - (j > 1 ? 1 : 0); return Math.max(2, Math.min(60, capNow() + (k === 2 ? 2 : 0), lv < hi ? hi : lv > lo ? lo : lv)); };
const capNow = () => Math.min(60, 22 + 3 * badges()); // 증표 하나마다 3씩 더 자란다(사용자 확정)
const badges = () => (F('badge_gyeongnam') ? 1 : 0) + (F('badge_busan') ? 1 : 0) + (F('badge_ulsan') ? 1 : 0) + (F('badge_gb') ? 1 : 0) + (F('badge_dg') ? 1 : 0) + (F('badge_dj') ? 1 : 0) + (F('badge_sj') ? 1 : 0) + (window.NAT_ON && window.NSPEC ? NSPEC.filter((r) => F('badge_' + r.p)).length : 0);
const alive = () => S.party.some((m) => m.hp > 0);
const isNight = () => Sky.dark(window.Field?.map?.id || S.map) > .5;
const newState = () => ({ version: 1, slot: 1, name: '나', gender: 'boy', rival: { name: '친구', gender: 'girl' }, starter: null, party: [], box: [], bag: {}, money: 0, flags: {}, dex: {}, map: 'town', x: MAPS.town.start[0], y: MAPS.town.start[1], face: 'up', tv: MAPS.town.rev, rest: { map: 'town', x: MAPS.town.start[0], y: MAPS.town.start[1] }, night: null, wx: null, time: 0, lost: {} });
let canSave = true;
function save(quiet) { if (!S || !S.slot || window.NOSAVE) return; if (window.Field?.p) Object.assign(S, { map: Field.map.id, x: Field.p.x, y: Field.p.y, face: Field.p.face }); S.uid = uid; S.at = Date.now(); try { localStorage.setItem(SAVE + S.slot, JSON.stringify(S)); if (!quiet) { Sound.fx('save'); toast('저장했어요.'); } } catch { if (canSave) toast('이 브라우저에서는 저장할 수 없어요. 놀이는 할 수 있어요.', 3200); canSave = false; } }
function readSave(n) { try { const s = JSON.parse((localStorage.getItem(SAVE + n) || 'null').replace(/"(통영 벅수|가야 오리 토기)"/g, '"상괭이"').replace(/"(지네|몽돌|해금강 바위|무지개)"/g, (_, k) => `"${{ 지네: '가재', 몽돌: '집게', '해금강 바위': '거북손', 무지개: '달팽이' }[k]}"`)); if (!s || s.version !== 1 || !MAPS[s.map]) return s && s.version === 1 ? { ...s, ...s.rest, map: s.rest.map } : null; if ((s.tv || 1) !== MAPS.town.rev) { const [x, y] = MAPS.town.start; if (s.map === 'town') Object.assign(s, { x, y, face: 'up' }); if (s.rest?.map === 'town') Object.assign(s.rest, { x, y }); s.tv = MAPS.town.rev; } return s; } catch { return null; } }
const PEOPLE = Object.fromEntries(DATA.people.list.map((p) => [p.id, p]));
const who = (w) => w.replace('{라이벌}', S.rival.name).replace('{나}', S.name);
// 이름의 받침에 맞춘다: "{나}!" 같은 짧은 부름만 쓰므로 그대로 바꾼다
const fill = (t) => t.replaceAll('{나}', S.name).replaceAll('{라이벌}', S.rival.name);
const FACE = { 슬기: 'siyun', '도담 연구원': 'dodam', 보리: 'bori', '뱃사공 할아버지': 'grandpa', 여울: 'yeoul', 한결: 'hangyeol', '마을 어르신': 'elder', '바다 연구원': 'scientist', 행동대원: 'agent', '행동대원 1': 'agent', '행동대원 2': 'agent', '첫째 토막': 'v3', '둘째 토막': 'kid', '셋째 토막': 'v4', '곤충 관찰 학생': 'bug', 등산객: 'hiker', '화석 좋아하는 학생': 'fossil', 낚시꾼: 'angler', '새 관찰 학생': 'bird', '상점 주인': 'shop' };
const rg = () => (S.gender === 'boy' ? 'girl' : 'boy'); // 라이벌은 고르지 않은 쪽 주인공 그림(옛 rboy·rgirl 그림은 보관)
const faceOf = (w) => { const k = w === '{라이벌}' || w === S.rival.name ? rg() : w === '{나}' || w === S.name ? S.gender : FACE[w]; return k ? U(`img/f_${k}.webp`) : null; };

// 대결을 시작할 때 보이는 사람. 원화가 있으면 원화, 없으면 얼굴 그림
const FULL = new Set(['siyun', 'dodam', 'bori', 'scientist', 'bug', 'fossil', 'bird', 'hiker', 'angler', 'v1', 'v3', 'v4', 'caver', 'boy', 'girl', 'rboy', 'rgirl', 'yeoul', 'hangyeol', 'agent', 'agentf']), trainerPic = (k) => U(`img/${FULL.has(k) ? 't' : 'f'}_${k}.webp`);

const cryOf = (x) => { const f = typeof x === 'string' ? x : x.f, m = MON[f], big = (typeof x === 'string' ? 0 : x.sg || 0) >= 1; if (isMyth(f)) return 'cry_legend'; const t = m.type, mv = m.move; return mv === '날갯짓' ? (/벌|나비|잠자리|매미/.test(f) ? 'cry_wing' : big ? 'cry_bigbird' : 'cry_bird') : mv === '벌레 걷기' ? 'cry_bug' : mv === '헤엄' ? (t === '바다' ? 'cry_sea' : 'cry_fish') : mv === '흔들흔들' ? 'cry_plant' : mv === '기어가기' ? (t === '바다' ? 'cry_crab' : 'cry_rep') : mv === '통통 튀기' ? 'cry_frog' : t === '흙돌' || t === '밤' ? 'cry_spirit' : big ? 'cry_bigmam' : 'cry_mam'; }; // 울음소리 갈래(거제도편 소리)
