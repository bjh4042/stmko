// 규칙: pilot/reference에서 만든다. 직접 고치지 않는다.
window.R=(()=>{// 대결, 친구 맺기, 경험치 계산. 기획서 값 그대로 옮긴 기준 구현이다. rnd는 0 이상 1 미만의 난수 함수.
const STATS = ['hp', 'str', 'def', 'spi', 'res', 'spd']; // 체력 힘 단단함 기운 끈기 날쌤
const BEATS = { 햇살: ['밤', '얼음'], 숲: ['햇살', '민물'], 꽃: ['흙돌', '하늘'], 민물: ['햇살', '흙돌'], 바다: ['숲', '꽃'], 흙돌: ['바다', '얼음'], 하늘: ['바다', '가시'], 밤: ['민물', '하늘'], 가시: ['숲', '밤'], 얼음: ['꽃', '가시'], 기본: [] };
const effLevel = (L) => (L + 20) * 0.75;
const statAt = (base, L, isHp) => Math.floor((2 * base * effLevel(L)) / 100 + (isHp ? effLevel(L) + 10 : 5));
const matchup = (atk, def) => (BEATS[atk].includes(def) ? 1.2 : BEATS[def]?.includes(atk) ? 0.85 : 1);
function makeFighter(mon, level, moves) { // mon.base = {hp,str,...}
  const v = {}; for (const k of STATS) v[k] = statAt(mon.base[k], level, k === 'hp');
  return { mon, level, v, hp: v.hp, stage: { str: 0, def: 0, spi: 0, res: 0, spd: 0 }, status: null, statusTurns: 0, flinch: false, moves: moves.map((m) => ({ move: m, pp: m.pp })) };
}
const val = (f, k) => f.v[k] * (1 + 0.25 * f.stage[k]);
function baseDamage(a, d, m) { // 흔들림과 급소를 빼고 계산한 피해
  const body = m.kind === '힘';
  let z = (m.power * val(a, body ? 'str' : 'spi')) / val(d, body ? 'def' : 'res') * (1 + effLevel(a.level) / 12) / 15 + 1;
  if (m.type === a.mon.type) z *= 1.2 * matchup(m.type, d.mon.type); // 상성은 주 속성 기술에만
  if (a.status === '마름' && body) z *= 0.75;
  z *= (a.dk || 1) / (d.dk || 1); // 난이도: 우리 편의 공격과 방어 배율(사용자 12-30 20:10)
  return z;
}
const speed = (f) => val(f, 'spd') * (f.status === '저림' ? 0.75 : f.status === '움츠림' ? 0.5 : 1);
function goesFirst(a, ma, d, md, rnd) { // a가 먼저인가
  const x = speed(a) + (ma?.priority ? 9999 : 0), y = speed(d) + (md?.priority ? 9999 : 0);
  return x === y ? rnd() < 0.5 : x > y;
}
function useMove(a, d, i, rnd) { // i가 -1이면 쓸 기술이 없음. 결과를 순서대로 돌려준다
  const log = [];
  if (a.hp <= 0) return log;
  if (a.status === '겨울잠') return [{ t: 'asleep' }];
  if (a.status === '저림' && rnd() < 0.2) return [{ t: 'numb' }];
  if (i < 0) { const n = 1 + Math.floor(d.v.hp / 12); d.hp = Math.max(0, d.hp - n); return [{ t: 'struggle', dmg: n }]; }
  const slot = a.moves[i], m = slot.move; slot.pp--;
  let acc = (m.accuracy ?? 100) / 100; if (a.flinch) { acc *= 0.8; a.flinch = false; }
  const aimed = m.kind !== '보조' || m.effect?.target === 'foe';
  if (aimed && rnd() >= acc) return [{ t: 'miss' }];
  if (m.kind !== '보조') {
    let z = baseDamage(a, d, m); const crit = rnd() < 0.125; if (crit) z *= 1.5;
    z *= 0.75 + 0.01 * Math.floor(rnd() * 51);
    const n = Math.min(d.hp, Math.max(1, Math.floor(z))); d.hp -= n; log.push({ t: 'hit', dmg: n, crit });
  }
  const e = m.effect; if (!e) return log;
  if (e.kind === 'heal') { a.hp = Math.min(a.v.hp, a.hp + Math.floor(a.v.hp / 4)); return [...log, { t: 'heal' }]; }
  if (rnd() * 100 >= (e.chance ?? 100)) return log;
  if (e.kind === 'stage') { const z = e.target === 'foe' ? d : a; z.stage[e.stat] = Math.max(-3, Math.min(3, z.stage[e.stat] + e.amount)); log.push({ t: 'stage', target: e.target, stat: e.stat, amount: e.amount }); }
  else if (d.hp > 0) {
    if (e.status === '멈칫') { d.flinch = true; log.push({ t: 'status', status: '멈칫' }); }
    else if (!d.status) { d.status = e.status; d.statusTurns = e.status === '겨울잠' ? 2 + (rnd() < 0.5 ? 1 : 0) : e.status === '움츠림' ? 2 : 99; log.push({ t: 'status', status: e.status }); }
  }
  return log;
}
function endTurn(f) { // 차례 끝. 두 쪽 모두 기운이 남아 있을 때만 부른다
  const m = f.v.hp;
  if (f.status === '가시독') f.hp = Math.max(0, f.hp - Math.max(1, Math.floor(m / 10)));
  else if (f.status === '마름') f.hp = Math.max(0, f.hp - Math.max(1, Math.floor(m / 12)));
  else if (f.status === '겨울잠') f.hp = Math.min(m, f.hp + Math.floor(m / 46));
  if (f.status === '겨울잠' || f.status === '움츠림') if (--f.statusTurns <= 0) f.status = null;
}
function foeMove(a, d, rnd, wild) { // 상대가 고르는 기술. 야생은 아무거나, 사람은 가장 센 기술
  const ok = a.moves.map((s, i) => i).filter((i) => a.moves[i].pp > 0); if (!ok.length) return -1;
  if (wild) { // 야생은 아무거나 쓰되, 공격을 조금 더 자주 쓰고 더 오르내릴 데가 없는 보조 기술은 쓰지 않는다
    const w = ok.map((i) => { const m = a.moves[i].move, e = m.effect; if (m.kind !== '보조') return 2; if (e?.kind === 'heal') return a.hp < a.v.hp * 0.7 ? 1 : 0; if (e?.kind === 'status') return d.status ? 0 : 1; return e?.kind === 'stage' && Math.abs((e.target === 'foe' ? d : a).stage[e.stat]) >= 2 ? 0 : 1; });
    let x = rnd() * w.reduce((p, q) => p + q, 0); const k = w.findIndex((q) => (x -= q) < 0); return ok[k < 0 ? 0 : k];
  }
  const score = (i) => { const m = a.moves[i].move; return m.kind === '보조' ? 0 : baseDamage(a, d, m) * (m.accuracy ?? 100); };
  const best = ok.reduce((b, i) => (score(i) > score(b) ? i : b)), bm = a.moves[best].move;
  // 보조 기술은 한 대결에 한 번, 두 쪽 모두 체력이 넉넉하고 쓸모가 있을 때만 쓴다
  const foeBest = Math.max(0, ...d.moves.filter((s) => s.pp > 0 && s.move.kind !== '보조').map((s) => baseDamage(d, a, s.move)));
  if (!a.helped && d.hp > 2 * baseDamage(a, d, bm) && a.hp > 2 * foeBest) {
    const hits = d.moves.filter((s) => s.move.kind !== '보조').map((s) => s.move.kind), body = bm.kind === '힘', only = (k) => hits.length > 0 && hits.every((x) => x === k);
    const good = (e) => (e.target === 'self' ? (e.stat === (body ? 'str' : 'spi')) || (e.stat === 'def' && only('힘')) || (e.stat === 'res' && only('기운')) || (e.stat === 'spd' && speed(a) < speed(d)) : e.stat === (body ? 'def' : 'res') || (e.stat === 'str' && only('힘')) || (e.stat === 'spi' && only('기운')) || (e.stat === 'spd' && speed(a) < speed(d)));
    const i = ok.find((k) => { const m = a.moves[k].move; return m.kind === '보조' && m.effect?.kind === 'stage' && good(m.effect); });
    if (i !== undefined) { a.helped = true; return i; }
  }
  return best;
}
const CATCH = { 일반: 30, 희귀: 15, 전설: 5 }, FLEE = { 일반: 5, 희귀: 10, 전설: 15 };
const rarity = (cls) => (cls === '희귀' ? '희귀' : cls === '전설' || cls === '신화' ? '전설' : '일반');
// 전설·신화급은 교감을 가득 채워도 쌈지 하나에 1~2%(사용자 12-26 12:13 '포획률 극악으로'). 친밀도 0이면 0.1%
function mythRate(aff, id) { return Math.min(2, (.1 + aff * .009) * (id === '색동쌈지' ? 2 : id === '비단쌈지' || id === '고향쌈지' ? 1.3 : 1)); }
function catchRate(cls, movesUsed, fails, pouch) { // pouch: 삼베 비단 색동 고향, homeMatch는 pouch.match
  const r = rarity(cls), x = pouch.id === '비단쌈지' ? movesUsed >= 3 : pouch.id === '색동쌈지' ? r !== '일반' : pouch.id === '고향쌈지' ? !!pouch.match : false;
  return Math.max(5, Math.min(95, (CATCH[r] + 10 * movesUsed + 5 * fails) * (x ? 1.5 : 1)));
}
const levelOf = (exp) => { let l = 1; while ((l + 1) ** 3 <= exp) l++; return l; };
const expGain = (foeLevel, person) => (110 * foeLevel) / 7 * (person ? 1.9 : 1);
function shareExp(total, foeMaxHp, list) { // list: [{id, damage, helps, used, tired}] 겨룬 상대 한 마리마다
  const c = list.map((x) => (x.used ? x.damage + Math.min(0.2, 0.1 * x.helps) * foeMaxHp : 0)), sum = c.reduce((a, b) => a + b, 0);
  return list.map((x, i) => ({ id: x.id, exp: !x.used ? 0 : Math.round(total * ((x.tired ? 0 : 0.4) + 0.6 * (sum ? c[i] / sum : 0))) }));
}

return {BEATS,CATCH,FLEE,STATS,baseDamage,catchRate,effLevel,endTurn,expGain,foeMove,goesFirst,levelOf,makeFighter,matchup,mythRate,rarity,shareExp,speed,statAt,useMove}})();
window.PZ=(()=>{// 물높이 맞추기: 물은 높은 칸에서 낮은 칸으로만 한 번에 한 칸씩 흐른다.
const initial = (p) => ({ level: p.ponds.map((x) => x.start), clean: p.gates.map((g) => !g.trash), cleanLeft: p.cleanLimit ?? 0 });
const key = (s) => s.level.join() + '|' + s.clean.map(Number).join('') + '|' + s.cleanLeft;
function press(p, s, i) { // i번 수문을 누른다. 바뀌지 않으면 null
  const g = p.gates[i];
  if (!s.clean[i]) {
    if (s.cleanLeft <= 0) return null;
    const clean = s.clean.slice(); clean[i] = true;
    return { level: s.level.slice(), clean, cleanLeft: s.cleanLeft - 1 };
  }
  const up = s.level[g.from], down = g.to === null ? 0 : s.level[g.to];
  if (up <= down) return null;
  if (g.to !== null && s.level[g.to] >= p.max) return null;
  const level = s.level.slice(); level[g.from]--; if (g.to !== null) level[g.to]++;
  return { level, clean: s.clean.slice(), cleanLeft: s.cleanLeft };
}
const solved = (p, s) => s.level.every((v, i) => p.ponds[i].goal === undefined || v === p.ponds[i].goal);
function solve(p, from = initial(p)) { // 가장 짧은 풀이. 풀 수 없으면 null
  const q = [[from, []]], seen = new Set([key(from)]);
  for (let h = 0; h < q.length; h++) {
    const [s, path] = q[h]; if (solved(p, s)) return path;
    for (let i = 0; i < p.gates.length; i++) { const n = press(p, s, i); if (n && !seen.has(key(n))) { seen.add(key(n)); q.push([n, [...path, i]]); } }
  }
  return null;
}
function hint(p, s, step) { // 1: 볼 곳, 2: 다음 한 수, 3: 절반 풀기
  const path = solve(p, s);
  if (!path) return { type: 'undo', text: '여기서는 물이 모자라. 한 번 되돌려 볼까?' };
  if (!path.length) return { type: 'done' };
  if (step === 1) { const d = s.level.map((v, i) => v - (p.ponds[i].goal ?? v)); let k = 0; d.forEach((v, i) => { if (v > d[k]) k = i; }); return { type: 'look', pond: k }; }
  if (step === 2) return { type: 'gate', gate: path[0] };
  return { type: 'half', gates: path.slice(0, Math.ceil(path.length / 2)) };
}
function stats(p) { // 상태 수, 되돌려야만 풀리는 상태의 비율
  const q = [initial(p)], id = new Map([[key(q[0]), 0]]), back = [[]];
  for (let h = 0; h < q.length; h++) for (let i = 0; i < p.gates.length; i++) {
    const n = press(p, q[h], i); if (!n) continue; const k = key(n);
    if (!id.has(k)) { id.set(k, q.length); q.push(n); back.push([]); }
    back[id.get(k)].push(h);
  }
  const ok = new Set(q.flatMap((s, i) => (solved(p, s) ? [i] : []))), w = [...ok];
  while (w.length) for (const b of back[w.pop()]) if (!ok.has(b)) { ok.add(b); w.push(b); }
  return { states: q.length, deadRate: +(1 - ok.size / q.length).toFixed(2) };
}

return {hint,initial,press,solve,solved,stats}})();
window.GONE={"오륙도": "갯게", "자수정": "두더지", "반구대 암각화": "두더지", "비슬산 바위너덜": "고슴도치", "별똥별": "올빼미", "울산바위": "공룡 화석", "서리·상고대": "수리부엉이", "모래언덕": "달팽이", "마이산": "수동리 팽나무", "천일염": "아무르장지뱀", "용암과 주상절리": "애기뿔소똥구리", "갯벌": "꽃게", "무지개": "달팽이", "몽돌": "집게", "해금강 바위": "거북손", "첨성대": "도마뱀붙이", "도자기": "달팽이", "도깨비불": "반딧불이", "하회탈": "여우", "신라 토우": "멧돼지", "물레방아": "두루미", "장승": "가림성 느티나무", "터주와 터줏단지": "공룡 화석", "허수아비": "유자", "위도 띠배": "상괭이", "돌하르방": "애기뿔소똥구리", "삼신할망과 생명꽃": "무궁화", "몽당빗자루 도깨비": "귀뚜라미", "서낭당": "애기뿔소똥구리", "조왕신과 부뚜막 불씨": "아무르장지뱀", "오방신장": "솔개", "굿판의 방울": "귀뚜라미", "통영 벅수": "상괭이"};
