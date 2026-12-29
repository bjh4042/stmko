// 길잡이(첫 시작 튜토리얼): 겨루기·인연 맺기·회복·상점을 차례로 해 보고, 다 마치면 보상. 처음에 건너뛸 수 있고, 차림표의 '다음에 어디 가지?'에서 언제든 그만둘 수 있다.
const Tutor = {
  STEPS: [['tut_battle', '겨루기에서 기술을 써 보기'], ['tut_heal', '회복 센터나 생태 쉼터에서 쉬어 가기'], ['tut_shop', '상점에 들러 보기'], ['tut_bond', '풀숲에서 생태몬과 인연 맺기']],
  REWARD: { items: { 비단쌈지: 3, 쑥떡: 2 }, money: 100 },
  on() { return !!S && F('tut_on') && !F('tut_done') && !F('tut_skip'); },
  count() { return this.STEPS.filter(([k]) => F(k)).length; },
  town() { return S.home && S.home !== 'gn' && HOME[S.home] ? HOME[S.home].town : 'town'; },
  // 마을 안에서 그 건물 문이 어느 쪽에 있는지 말로 알려 준다
  where(re) {
    const t = this.town(), w = MAPS[t]?.warps.find((x) => re.test(x.to)); if (!w) return ''; if (Field.map?.id !== t) return `${MAPS[t].name}에 있어요`;
    const [x, y] = w.cells[0], dx = x - Field.p.x, dy = y - Field.p.y, a = []; if (dy > 2) a.push('아래쪽'); if (dy < -2) a.push('위쪽'); if (dx > 2) a.push('오른쪽'); if (dx < -2) a.push('왼쪽'); return a.length ? `여기서 ${a.join(' ')}에 있어요` : '바로 가까이에 있어요';
  },
  hint() {
    const n = this.STEPS.find(([k]) => !F(k)); if (!n) return ''; const k = n[0];
    if (k === 'tut_battle') return '겨루기에서 기술을 골라 써 보자';
    if (k === 'tut_heal') return `회복 센터(하트 간판)에서 쉬어 가자. ${this.where(/heal$/)}`;
    if (k === 'tut_shop') return `상점(장바구니 간판)에 들러 보자. ${this.where(/(mart|shop)$/)}`;
    return '마을 밖 풀숲을 걸어 생태몬을 만나면 ‘인연 맺기’를 골라 보자';
  },
  goal(base) { if (!this.on()) return base; const h = this.hint(); return h ? `길잡이 ${this.count()}/${this.STEPS.length} · ${h}` : base; },
  async offer(who) {
    if (F('tut_asked')) return; setF('tut_asked'); await say(who, '모험이 처음이니? 겨루기, 인연 맺기, 회복 센터, 상점까지 하나씩 알려 주는 길잡이가 있단다. 끝까지 마치면 선물도 줄게.', { face: faceOf(who), keep: true });
    const c = await pick(['길잡이를 따라 한다', '건너뛴다'], { cancel: false }); closeTalk();
    if (c === 1) { setF('tut_skip'); return say(who, '그래, 이미 잘 아는구나. 그럼 바로 시작하자.', { face: faceOf(who) }); }
    setF('tut_on'); const f = { face: faceOf(who) };
    await say(who, '먼저 겨루기야. ‘기술’을 고르면 함께하는 친구가 기술을 써. 기술마다 속성이 있어서, 상대 속성에 잘 듣는 기술은 힘이 더 세지.', f);
    await say(who, '친구가 지치면 ‘친구 바꾸기’로 다른 친구를 내보내고, ‘도구’로 기운을 채워 줄 수 있어. 기술은 쓸 수 있는 횟수가 정해져 있으니 아껴 쓰렴.', f);
    await say(who, '이제 직접 해 보자. 져도 괜찮으니 기술을 골라 써 봐.', f);
  },
  async brief(who) {
    if (!this.on() || F('tut_brief')) return; setF('tut_brief', 'tut_battle'); const f = { face: faceOf(who) };
    await say(who, '잘했어! 다음은 인연 맺기야. 마을 밖 풀숲을 걷다 보면 생태몬을 만나. 그때 ‘인연 맺기’를 고르고 쌈지를 펼치면 친구가 될 수 있어.', f);
    await say(who, '겨루기로 상대 기운을 조금 덜어 낸 뒤에 쌈지를 펼치면 더 잘 돼. 억지로 붙잡는 게 아니라 마음을 여는 거란다.', f);
    await say(who, '친구들이 지치면 마을의 회복 센터나 길가의 생태 쉼터에서 쉬어 가렴. 쌈지와 먹을거리는 상점에서 살 수 있어.', f);
    await say(who, '화면 위 ‘할 일’에 길잡이가 차례로 뜰 거야. 그만두고 싶으면 차림표의 ‘다음에 어디 가지?’를 누르면 돼.', f); Field.goal?.();
  },
  mark(k) { if (!this.on() || F(k)) return; setF(k); Sound.fx('notify'); if (this.STEPS.every(([s]) => F(s))) return this.finish(); toast(`길잡이 ${this.count()}/${this.STEPS.length} 완료!`, 2200); Field.goal?.(); save(true); },
  finish() { setF('tut_done'); const r = this.REWARD; Object.entries(r.items).forEach(([k, n]) => give(k, n)); S.money += r.money; Sound.fx('item'); toast(`길잡이를 모두 마쳤어요! 선물: ${Object.entries(r.items).map(([k, n]) => `${k} ${n}개`).join(', ')}, ${r.money}냥`, 4200); Field.goal?.(); save(true); },
  async panel() {
    const s = sheet('길잡이'); s.w.append(el(`<div class="col" style="gap:8px;padding:4px 2px">${this.STEPS.map(([k, t]) => `<p style="margin:0">${F(k) ? '✔' : '□'} ${t}</p>`).join('')}<p style="margin:6px 0 0;opacity:.8">${esc(this.hint())}</p><p style="margin:0;opacity:.8">모두 마치면 선물을 받아요.</p></div>`));
    const c = await pick(['계속한다', '길잡이 그만두기'], { host: s }); s.end(); if (c === 1) { setF('tut_skip'); toast('길잡이를 그만두었어요.'); Field.goal?.(); save(true); }
  },
};
window.Tutor = Tutor;
{ // 다른 화면에 손대지 않고 여기서 덧씌운다
  const g0 = goalText; goalText = function () { return S ? Tutor.goal(g0()) : g0(); };
  const sh0 = shopScreen; shopScreen = async function (...a) { Tutor.mark('tut_shop'); return sh0.apply(this, a); };
  const h0 = Story.healer; Story.healer = async function (...a) { const hp = () => S.party.map((m) => m.hp + ':' + m.mv.map((x) => x.pp).join()).join('|'), b = hp(); const r = await h0.apply(this, a); if (hp() !== b || S.party.every((m) => m.hp === maxHp(m))) Tutor.mark('tut_heal'); return r; };
  const r0 = Story.rest; Story.rest = async function (...a) { const r = await r0.apply(this, a); if (F('opening_done')) Tutor.mark('tut_heal'); return r; };
  const b0 = Battle.start; Battle.start = async function (foes, o) { const n = S.party.length + S.box.length; const r = await b0.call(this, foes, o); if (Tutor.on() && F('tut_brief')) { if (o?.kind === 'wild' && S.party.length + S.box.length > n) Tutor.mark('tut_bond'); } return r; };
}
