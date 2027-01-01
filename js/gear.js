// 생태 라디오와 생태폰: 거제도편의 라디오·섬폰을 그대로 가져왔다(사용자 12-26 20:35). 그림도 거제도편 것(u_radio, u_phone, u_gear).
// 라디오에서 고른 곡은 지도를 옮겨 배경 음악이 바뀔 때까지 이어진다(대결·사건 음악이 끝나면 다시 그 곡).
const Gear = (() => {
  const SONGS = [['title', '생태몬스터 주제곡'], ['town', '벚꽃 기찻길 마을'], ['forest', '숲의 노래'], ['wetland', '물안개 늪'], ['field', '들판 산책'], ['coast', '파도 소리 해안길'], ['cave', '동굴의 물방울'], ['lab', '연구소의 오후'], ['indoor', '포근한 집 안'], ['station', '설레는 기차역'],
    ['busan', '부산 항구의 아침', 'busan'], ['ulsan', '태화강 고래 노래', 'ulsan'], ['gyeongju', '별 헤는 낙동강', 'gyeongju'], ['daegu', '사과꽃 오후', 'daegu'], ['dokdo', '독도의 바람', 'dokdo'], ['daejeon', '반짝이는 과학 마을', 'daejeon'], ['sejong', '고니 쉬는 호수', 'sejong'], ['jeju', '유채꽃 바람길', 'jeju'], ['gangneung', '솔숲에 내리는 눈', 'gangneung'], ['jeonju', '한옥 골목의 저녁', 'jeonju'], ['gwangju', '빛고을 광장', 'gwangju'], ['incheon', '항구와 비행기', 'incheon'], ['seoul', '강변의 불빛', 'seoul'], ['suwon', '성곽길 벚꽃 행진', 'suwon'], ['yesan', '사과 마을 온천', 'yesan'], ['bond', '인연의 실'], ['event', '수상한 발소리'], ['restore', '되살아난 보금자리'], ['final', '끝까지 함께', '!'], ['ending', '다시 만날 날', '!']];
  const OPEN = { busan: 'busan_open', ulsan: 'ulsan_open', gyeongju: 'gb_open', daegu: 'dg_open', daejeon: 'dj_open', sejong: 'sj_open', ...Object.fromEntries((window.NSPEC || []).map((r) => [r.town[0], r.p + '_open'])), dokdo: 'dokdo_open' }, titleOf = (id) => SONGS.find((s) => s[0] === id)?.[1] || '';
  const songs = () => { const here = musicOf(Field.map?.id), L = SONGS.filter(([id, , k]) => id === here || !k || (k === '!' ? F('ending_seen') : S.been?.[k] || F(OPEN[k]) || S.home === { busan: 'busan', ulsan: 'ulsan', gyeongju: 'gb', daegu: 'dg', daejeon: 'dj', sejong: 'sj', ...Object.fromEntries((window.NSPEC || []).map((r) => [r.town[0], r.p])) }[k])); return [...L.filter((s) => s[0] === here), ...L.filter((s) => s[0] !== here)]; };
  // 대결·사건처럼 잠깐 바뀌는 음악. 이것 말고 다른 음악이 불리면 지도가 바뀐 것이니 라디오 곡을 끈다.
  const TEMP = new Set(['', 'wild', 'trainer', 'leader', 'rival', 'agent', 'legend', 'bond', 'event', 'restore', 'ending']), m0 = Sound.music; Sound.radio = null;
  Sound.music = function (n) { const r = this.radio; if (r) { if (n === r.base) n = r.song; else if (!TEMP.has(n)) this.radio = null; } return m0.call(this, n); };
  const tune = (id) => { const base = musicOf(Field.map?.id); Sound.radio = id && Sound.radio?.song !== id ? { song: id, base } : null; Sound.music(base); };

  const FACT = [['food', '먹이'], ['home', '사는 곳'], ['active', '사는 모습']], encOf = (id) => DATA.encounters.find((e) => e.map === id);
  const near = () => { const m = Field.map; if (encOf(m.id)) return { id: m.id, name: m.name, near: false }; for (const w of m.warps || []) if (encOf(w.to)) return { id: w.to, name: MAPS[w.to].name, near: true }; return null; };
  const facts = () => { const h = near(), a = h ? encOf(h.id).list.map((l) => l.family) : [], b = Object.keys(S.dex).filter((f) => S.dex[f] && !a.includes(f)), L = [...new Set([...a, ...b])]; return (L.length ? L : [S.starter || '담비']).flatMap((f) => FACT.filter(([k]) => MON[f]?.dex?.[k]).map(([k, label]) => ({ f, label, text: MON[f].dex[k] }))); };
  const names = (L, n = 6) => { const sum = L.reduce((a, l) => a + l.weight, 0) || 1, s = L.slice().sort((a, b) => b.weight - a.weight).slice(0, n).map((l) => (S.dex[l.family] ? nameOf(l.family) + (l.weight / sum >= .3 ? '(자주)' : l.weight / sum < .1 ? '(드물게)' : '') : '???')); return s.join(' · ') + (L.length > n ? ` 외 ${L.length - n}종` : ''); };
  const today = () => { const h = near(); if (!h) return ['이 근처에는 야생 생태몬이 나오지 않아요.', '들이나 바닷가로 나가서 다시 틀어 보세요.']; const all = encOf(h.id).list.filter((l) => (!l.starter || (l.family !== S.starter && (!l.need || F(l.need)))) && (!l.legend || window.legendOK?.(l)) && seasonOK(l, h.id)), offs = encOf(h.id).list.filter((l) => !l.legend && !seasonOK(l, h.id)), fish = h.near ? [] : (window.fishPool?.() || []), by = (w) => all.filter((l) => l.when === w && !fish.includes(l));
    const o = [h.near ? `${Field.map.name}에는 야생 생태몬이 나오지 않아요. 가까운 ${h.name} 소식이에요!` : `지금 ${h.name}에서 만날 수 있는 생태몬이에요!`]; if (by('always').length) o.push('걸어서: ' + names(by('always'))); if (by('night').length) o.push('밤에만: ' + names(by('night'), 4)); if (by('afterRain').length) o.push('비 온 뒤에: ' + names(by('afterRain'), 4)); if (fish.length) o.push('소리찌 놀이로: ' + names(fish, 4)); if (o.length < 2) o.push('오늘은 조용한 날이에요.'); if (offs.length) o.push('다른 철에만: ' + names(offs, 4) + '. 연구소 쉼터에서 철을 바꿔 보세요.'); o.push(`지금은 ${seasonNow(h.id)}이에요. ???는 아직 만나지 못한 친구예요.`); return o; };

  async function radio() {
    const s = sheet('생태 라디오'); s.classList.add('gearsheet'); let ch = 'facts', at = 0, fi = (Math.random() * 99) | 0;
    for (;;) {
      s.w.innerHTML = ''; const box = el('<div class="radio"><div class="rset"><div class="lcd"></div></div><div class="rpanel"><nav class="rtabs"></nav><div class="rbody"></div><p class="rhint"></p></div></div>'); s.w.append(box);
      const tabs = [['facts', '생태 상식'], ['today', '오늘의 출현'], ['music', '음악']].map(([k, t]) => { const b = el(`<button type="button" class="rtab ${k === ch ? 'cur' : ''}">${t}</button>`); $('.rtabs', box).append(b); return { el: b }; }), body = $('.rbody', box), lcd = $('.lcd', box); let list = [];
      const play = Sound.radio ? titleOf(Sound.radio.song) : '';
      if (ch === 'facts') { const L = facts(), f = L[fi % L.length]; lcd.innerHTML = `<b>오늘의 생태 상식</b><span>${esc(f.f)} · ${f.label}</span>`; body.append(el(`<div class="card"><span class="grow"><small>${esc(f.f)} · ${f.label}</span><b>${esc(f.text)}</b></span></div>`)); $('.rhint', box).textContent = '생태 상식을 한 번 더 누르면 다음 이야기로 넘어가요.'; }
      else if (ch === 'today') { const T = today(); lcd.innerHTML = `<b>오늘의 출현</b><span>${esc(near()?.name || Field.map.name)}</span>`; body.append(el(`<div class="card"><span class="grow">${T.map((t, i) => (i ? `<small>${esc(t)}</small>` : `<b>${esc(t)}</b>`)).join('')}</span></div>`)); $('.rhint', box).textContent = '채널을 고르면 방송이 나와요.'; }
      else { list = songs(); const here = musicOf(Field.map?.id); lcd.innerHTML = `<b>생태 음악 방송</b><span>${play ? '♪ ' + esc(play) : OPT.bgm ? '듣고 싶은 곡을 골라요' : '배경 음악이 꺼져 있어요'}</span>`;
        const rows = el('<div class="rows rsongs"></div>'); body.append(rows); list = list.map(([id, t]) => { const on = Sound.radio?.song === id, b = el(`<button type="button" class="card ${on ? 'cur' : ''}"><span class="grow"><b>${on ? '♪ ' : ''}${esc(t)}</b>${id === here ? '<small>이곳의 곡</small>' : ''}</span><span class="r">${on ? '끄기' : '틀기'}</span></button>`); rows.append(b); return { el: b, id }; });
        $('.rhint', box).textContent = OPT.bgm ? '고른 곡은 다른 곳으로 가서 음악이 바뀔 때까지 흘러요. 같은 곡을 한 번 더 고르면 꺼져요.' : '배경 음악이 꺼져 있어요. 설정에서 켜면 들을 수 있어요.'; }
      const i = await pick([...tabs, ...list], { host: s, at }); if (i < 0) break; at = i;
      if (i < 3) { const k = ['facts', 'today', 'music'][i]; if (k === ch && k === 'facts') fi++; ch = k; Sound.fx('cursor'); } else { tune(list[i - 3].id); }
    }
    s.end();
  }

  // 생태폰: 길에서 겨루어 이긴 사람과 번호를 주고받는다. 전화를 걸 수 있고, 가끔 다시 겨루자는 전화가 온다.
  const CHAT = ['여보세요? 요즘 물가에 대모날개가 부쩍 많아졌어. 너도 봤니?', '아, 너구나! 내 친구가 너랑 다시 겨루고 싶대. 조금만 더 연습하고 연락할게.', '오늘 바람이 좋더라. 들에서 처음 보는 생태몬을 봤어!', '행동대원들 이야기 들었어? 네 덕분에 우리 고장이 조용해졌대. 고마워!', '생태 수첩은 얼마나 채웠어? 나는 우리 동네 친구를 거의 다 만났어.'];
  const WAIT = 8 * 60e3, okId = (id) => { const t = TR[id]; return t && t.after && !t.leader && !/agent|guard|^yeoul$|^rival/.test(id); }, tel = () => (S.tel ||= {}), rec = (id) => (tel()[id] ||= { t: Date.now(), ready: 0 });
  const contacts = () => DATA.trainers.list.filter((t) => okId(t.id) && F('beat_' + t.id)).map((t) => ({ t, c: rec(t.id), place: MAPS[t.map]?.name || '' }));
  async function phone() {
    const s = sheet('생태폰'); s.classList.add('gearsheet'); let at = 0; const C = contacts();
    s.w.append(el(`<div class="phone"><i class="dev"></i><div class="gscreen"><h3>연락처</h3><p>길에서 겨루어 이기면 번호를 주고받아요. 번호를 고르면 전화를 걸 수 있고, 가끔 다시 겨루자는 전화가 와요.</p><div class="rows"></div><p class="reply" hidden></p></div></div>`));
    const rows = $('.rows', s.w), reply = $('.reply', s.w); if (!C.length) rows.append(el('<p>아직 주고받은 번호가 없어요.</p>'));
    const B = C.map(({ t, c, place }) => { const b = el(`<button type="button" class="card ${c.ready ? 'cur' : ''}"><span class="grow"><b>${esc(t.name)}</b><small>${esc(place)}${c.ready ? ' · 다시 겨루자고 연락이 왔어요!' : ''}</small></span><span class="r">전화</span></button>`); rows.append(b); return { el: b }; });
    for (;;) { const i = await pick(B, { host: s, at }); if (i < 0) break; at = i; const { t, c, place } = C[i]; reply.hidden = false; reply.textContent = `${t.name}에게 전화를 거는 중… 따르릉`; Sound.fx('notify'); await wait(900); reply.textContent = `${t.name}: ` + (c.ready ? `${place}에서 기다리고 있어. 어서 와, 다시 겨루자!` : CHAT[(i + Math.floor(Date.now() / 6e4)) % CHAT.length]); }
    s.end();
  }
  // 전화가 옴: 들에서 한가할 때만. 이야기 장면을 끊지 않는다.
  let last = Date.now();
  async function ring(id) { const t = TR[id], c = rec(id), v = el('<div class="callpop"><i class="dev"></i></div>'); $('#layer').append(v); try { Sound.fx('notify'); await say('', '따르릉! 생태폰이 울린다.'); await sayN(t.name, `나야! ${MAPS[t.map]?.name || '그곳'}에서 기다릴게. 다시 겨루자!`); c.ready = 1; save(true); } finally { v.remove(); } }
  const up = Field.update; Field.update = function (dt) { up.call(this, dt); const now = Date.now(); if (now - last < 20000) return; last = now; if (typeof S === 'undefined' || !S || !S.tel || this.busy || Input.stack.length || Battle.on || !this.p || this.p.mv || !F('opening_done')) return; const L = Object.keys(S.tel).filter((id) => okId(id) && F('beat_' + id) && !S.tel[id].ready && now - S.tel[id].t > WAIT); if (!L.length || Object.values(S.tel).some((c) => c.ready) || Math.random() > .3) return; this.do(() => ring(L[(Math.random() * L.length) | 0])); };
  // 번호 주고받기와 다시 겨루기
  const tr0 = Story.trainer; Story.trainer = async function (e) { const id = e.id, t = TR[id];
    if (okId(id) && F('beat_' + id) && S.tel?.[id]?.ready) { const c = S.tel[id]; await sayN(t.name, '기다리고 있었어. 자, 다시 겨루자!'); const lv = Math.max(2, Math.min(capNow(), Math.max(...S.party.map((m) => m.lv)) - 1)); c.ready = 0; c.t = Date.now(); const r = await duel(id, { lv }); if (r === 'win') { c.n = (c.n || 0) + 1; await sayN(t.name, '역시 대단해. 또 연락할게!'); save(true); } return r; }
    const was = F('beat_' + id), r = await tr0.call(this, e); if (!was && okId(id) && F('beat_' + id)) { rec(id); Sound.fx('item'); await say('', `${josa(t.name, '과', '와')} 번호를 주고받았다. 차림표의 ‘생태폰’에서 전화를 걸 수 있다.`); save(true); } return r; };
  return { radio, phone, tune, songs, contacts, today, facts };
})();
