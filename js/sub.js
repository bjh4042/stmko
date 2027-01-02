// 곁이야기(부산·울산·경북): 관찰 수첩, 보여 주기, 겨루기 도전, 우리말 수수께끼, 밤 별 보기, 탐방 도장. 그림을 새로 쓰지 않고 마을 사람에게 붙였다.
{ const fam = (m) => m.family || m.f, typeOf = (m) => { const d = MON[fam(m)] || {}; return [d.type, d.subType]; };
  const EUL = () => [...new Set(DATA.encounters.filter((e) => e.map === 'eulsuk').flatMap((e) => e.list.map((l) => l.family)))].filter((f) => S.dex[f]).length;
  const WORDS = [['‘윤슬’은 무슨 뜻일까?', ['햇빛이나 달빛에 비쳐 반짝이는 잔물결', '비 온 뒤 땅에 고인 물', '아침에 풀잎에 맺힌 물방울'], 0], ['‘둔치’는 어디를 말할까?', ['산꼭대기의 평평한 곳', '물가의 언덕', '밭과 밭 사이의 길'], 1], ['‘너덜’은 어떤 곳일까?', ['갈대가 우거진 늪', '모래가 쌓인 바닷가', '돌이 많이 흩어져 깔린 비탈'], 2]];
  const STAMP = ['sign_gyeongju', 'cheomseongdae', 'sign_gampo'], SN = { sign_gyeongju: '안동역 앞', cheomseongdae: '첨성대', sign_gampo: '감포 바닷가' }, stamps = () => STAMP.filter((k) => F('st_' + k)).length;
  const reward = async (flag, money, item, n, text) => { setF(flag); S.money += pay(money); give(item, n); Sound.fx('item'); await say('', text); save(true); };
  const W = (id, fn) => { const o = Story[id]; Story[id] = function (e) { return fn.call(this, e, o ? () => o.call(this, e) : () => say('', e.text || '')); }; };
  W('b_kid', async function (e) { const n = '부산 아이'; if (F('q_note_done')) return say(n, '내 수첩에 네가 만난 친구 이야기를 다 적었어. 고마워!');
    if (!F('q_note_on')) { setF('q_note_on'); await say(n, e.text); await say(n, '나는 관찰 수첩을 쓰고 있어. 을숙도 갈대밭에서 서로 다른 친구 셋을 만나고 와서 이야기해 줄래?'); await say('', '가까이 가지 않고 멀리서 본 것만 이야기해 주기로 했다.'); return save(true); }
    const c = EUL(); if (c < 3) return say(n, `을숙도에서 만난 친구가 아직 ${c}종류야. 셋이 되면 꼭 들려줘!`); await say(n, '우아, 벌써 셋이나! 어디서 무얼 하고 있었는지 다 적을게.'); await reward('q_note_done', 40, '비단쌈지', 2, '아이가 모아 둔 ' + won(pay(40)) + '과 비단쌈지 2개를 받았다!'); });
  W('b_aunt', async function (e) { const n = '부산 아주머니'; if (F('q_sea_done')) return say(n, '바다 친구랑 걷는 바닷길, 참 보기 좋더라.');
    if (!F('q_sea_on')) { setF('q_sea_on'); await say(n, e.text); await say(n, '나는 바다 속성 친구를 한 번도 가까이서 못 봤어. 함께 다니는 친구가 생기면 한번 들러 주겠니?'); return save(true); }
    const m = S.party.find((x) => typeOf(x).includes('바다')); if (!m) return say(n, '바다 속성 친구와 함께 오면 꼭 보여 주렴. 이기대 바닷가에 많이 산단다.'); await say(n, `어머, ${nameOf(fam(m))}! 짠 내음이 나는 것 같네. 나는 여기서 눈으로만 볼게.`); await reward('q_sea_done', 30, '식혜', 2, '' + won(pay(30)) + '과 식혜 2개를 받았다!'); });
  W('u_kid', async function (e, old) { const n = '울산 아이'; if (F('q_duel_done')) return say(n, '나도 크면 너처럼 친구들이랑 마음을 맞출 거야!');
    if (!F('q_duel_on')) { setF('q_duel_on'); await old(); await say(n, '대숲을 산책하는 사람이랑 반구대 소리찌꾼 아저씨가 울산에서 겨루기를 제일 잘한대. 두 사람 다 이기고 오면 이거 줄게!'); return save(true); }
    const a = F('beat_u_walker'), b = F('beat_u_angler'); if (!a || !b) return say(n, `산책하는 사람 ${a ? '이김' : '아직'} · 소리찌꾼 ${b ? '이김' : '아직'}. 힘내!`); await say(n, '진짜 둘 다 이겼어? 약속대로 이거 줄게!'); await reward('q_duel_done', 60, '색동쌈지', 1, '' + won(pay(60)) + '과 색동쌈지 1개를 받았다!'); });
  W('u_aunt', async function (e, old) { const n = '울산 아주머니'; if (F('q_word_done')) return say(n, '고운 우리말은 쓸수록 빛이 난단다.');
    if (!F('q_word_on')) { setF('q_word_on'); await old(); await say(n, '최현배 연구원님께 배운 고운 우리말 수수께끼를 내 볼까? 다시 말을 걸면 시작할게.'); return save(true); }
    for (const [q, a, ok] of WORDS) { await say(n, q, { keep: true }); const c = await pick(a, { cancel: false }); closeTalk(); if (c !== ok) { Sound.fx('status'); return say(n, `아쉽구나. 답은 ‘${a[ok]}’이란다. 처음부터 다시 해 보자.`); } Sound.fx('ok'); }
    await say(n, '셋 다 맞혔구나! 강가에 가면 윤슬도 둔치도 찾아보렴.'); await reward('q_word_done', 40, '약과', 2, '' + won(pay(40)) + '과 약과 2개를 받았다!'); });
  W('g_kid', async function (e, old) { const n = '안동 아이'; if (F('q_star_done')) return say(n, '별 이야기 들려줘서 고마워. 나도 밤에 어른이랑 가 볼래!');
    if (!F('q_star_on')) { setF('q_star_on'); await old(); await say(n, '첨성대는 별을 보던 곳이래. 밤에 첨성대 앞에 서면 별이 얼마나 보이는지 보고 와서 알려 줄래?'); await say('', '밤에 첨성대를 살펴보자. (연구소 쉼터의 시계로 밤으로 바꿀 수도 있다.)'); return save(true); }
    if (!F('q_star_seen')) return say(n, '밤에 첨성대 앞에서 하늘을 올려다보고 와 줘!'); await say(n, '북쪽 하늘에 국자 모양 별이 보였다고? 우아!'); await reward('q_star_done', 40, '고향쌈지', 1, '' + won(pay(40)) + '과 고향쌈지 1개를 받았다!'); });
  W('cheomseongdae', async function (e, old) { await old(); if (F('q_stamp_on') && !F('st_cheomseongdae')) { setF('st_cheomseongdae'); Sound.fx('ok'); await say('', `탐방 수첩에 첨성대 도장을 찍었다. (${stamps()} / 3)`); save(true); }
    if (F('q_star_on') && !F('q_star_seen')) { if (!isNight()) return say('', '아직 하늘이 밝다. 밤에 다시 와 보자.'); setF('q_star_seen'); Sound.fx('aid'); await say('', '첨성대 위로 별이 총총하다. 북쪽 하늘에 국자 모양으로 늘어선 일곱 별이 또렷하다.'); await say('', '불빛이 적은 들판이라 별이 잘 보인다. 안동 아이에게 알려 주자.'); save(true); } });
  W('g_aunt', async function (e, old) { const n = '안동 아주머니'; if (F('q_stamp_done')) return say(n, '탐방 수첩을 다 채웠구나. 경북이 조금 더 가깝게 느껴지지?');
    if (!F('q_stamp_on')) { setF('q_stamp_on'); await old(); await say(n, '경북 탐방 수첩을 하나 주마. 안동역 앞 안내판, 첨성대, 감포 바닷가 안내판을 살펴보면 도장이 찍힌단다.'); return save(true); }
    if (stamps() < 3) return say(n, `도장이 ${stamps()}개구나. ${STAMP.filter((k) => !F('st_' + k)).map((k) => SN[k]).join(', ')}에 더 가 보렴.`);
    await say(n, '도장 셋을 다 모았구나! 마지막으로 하나만 묻자. 첨성대 가운데에 난 네모난 창은 몇 개였지?', { keep: true }); const c = await pick(['하나', '둘', '넷'], { cancel: false }); closeTalk(); if (c !== 0) { Sound.fx('status'); return say(n, '어머, 다시 가서 찬찬히 보고 오렴.'); } await say(n, '그렇지, 하나란다. 눈여겨보았구나!'); await reward('q_stamp_done', 50, '오곡밥', 1, '' + won(pay(50)) + '과 오곡밥 1개를 받았다!'); });
  const tk = Story.talk; Story.talk = async function (e) { const r = await tk.call(this, e); if (e.kind === 'sign' && STAMP.includes(e.id) && F('q_stamp_on') && !F('st_' + e.id)) { setF('st_' + e.id); Sound.fx('ok'); await say('', `탐방 수첩에 ${SN[e.id]} 도장을 찍었다. (${stamps()} / 3)`); save(true); } return r; };
  const ql = window.questList; window.questList = function () { const q = ql(); const add = (open, kind, name, on, done, text, fin) => { if (F(on) || F(done)) q.push({ kind, name, text: F(done) ? fin : text(), done: F(done) }); };
    add('busan_open', '관찰 수첩', '을숙도의 세 친구', 'q_note_on', 'q_note_done', () => `을숙도에서 서로 다른 친구 만나기 ${Math.min(3, EUL())} / 3 → 부산 아이에게`, '부산 아이의 수첩을 채워 주었다.');
    add('busan_open', '보여 주기', '바다 내음 나는 친구', 'q_sea_on', 'q_sea_done', () => '바다 속성 친구와 함께 부산 아주머니를 찾아가자', '바다 친구를 보여 드렸다.');
    add('ulsan_open', '겨루기 도전', '울산의 두 맞수', 'q_duel_on', 'q_duel_done', () => `산책하는 사람 ${F('beat_u_walker') ? '이김' : '아직'} · 소리찌꾼 ${F('beat_u_angler') ? '이김' : '아직'}`, '두 사람을 모두 이겼다.');
    add('ulsan_open', '수수께끼', '고운 우리말 셋', 'q_word_on', 'q_word_done', () => '울산 아주머니의 우리말 수수께끼를 풀자', '우리말 수수께끼를 모두 맞혔다.');
    add('gb_open', '밤 관찰', '첨성대의 별', 'q_star_on', 'q_star_done', () => (F('q_star_seen') ? '안동 아이에게 별 이야기를 들려주자' : '밤에 첨성대를 살펴보자'), '별 이야기를 들려주었다.');
    add('gb_open', '탐방 도장', '경북 탐방 수첩', 'q_stamp_on', 'q_stamp_done', () => `도장 ${stamps()} / 3 (안동역 앞 · 첨성대 · 감포 바닷가)`, '탐방 수첩을 다 채웠다.'); return q; };
  HOOK.spark.push(function (e) { if (e.id === 'cheomseongdae') return (F('q_star_on') && !F('q_star_seen') && isNight()) || (F('q_stamp_on') && !F('st_cheomseongdae')); }); }

// 마을 회복 센터와 골목 주민(2026-12-27). 자료는 pilot/tools/towns.py
Object.assign(SPR, { healer: 'guide', t_res_b: 'v2', t_res_u: 'v3', t_res_g: 'v1', t_res_d: 'v4', t_res_j: 'v2' });
Story.healer = async function () { await say('회복 센터 선생님', '어서 와요. 함께 다니는 친구들을 쉬게 해 줄까요?', { keep: true }); const c = await pick(['쉬어 가기', '보관함', '그만두기']); closeTalk(); if (c === 0) { await fade(true); healAll(); S.rest = { map: Field.map.id, x: Field.p.x, y: Field.p.y }; Sound.fx('heal'); await wait(500); await fade(false); toast('모두 기운을 되찾았어요!'); await sayN('회복 센터 선생님', '모두 기운을 되찾았어요. 조심히 다녀와요!'); save(true); } else if (c === 1) await boxScreen(); };
// 숨은 물건(사용자 12-27): 벤치·우체통·가로등 곁에 누가 흘리고 간 것. 두 칸 안에 가면 옅게 반짝이고, 한 번 주우면 다시 나오지 않는다. 자리는 pilot/tools/hid.py
{ const near = (e) => Math.abs(Field.p.x - e.x) + Math.abs(Field.p.y - e.y) <= 2, pickUp = async function (e) { if (F(e.id)) return say('', '누가 쉬어 가는 자리다. 깨끗하다.'); setF(e.id); Sound.fx('item'); if (e.item === '냥40') { S.money += pay(40); await say('', '누가 흘리고 간 ' + won(pay(40)) + '을 주웠다.'); } else { give(e.item, 1); await say('', `누가 흘리고 간 ${josa(e.item, '을', '를')} 주웠다.`); } save(true); };
  for (const m of DATA.maps.maps) for (const e of m.entities) if (e.id.startsWith('hid_')) Story[e.id] = pickUp;
  HOOK.vis.push((e) => { if (e.id.startsWith('hid_')) return true; });
  HOOK.spark.push(function (e) { if (e.id.startsWith('hid_')) return !F(e.id) && near(e); }); }

// 전통놀이 아이(사용자 12-27): 고장마다 놀이가 다르다. 놀이마당 안내판 곁에 서 있고, 처음 이기면 놀이 도장과 떡국 한 그릇(레벨 1)을 준다. 놀이는 mg.js, 자리는 pilot/tools/play.py
{ const PL = { play_gn: ['줄다리기하는 아이', 'tug', '줄다리기', 'bori', 'mugung'], play_bs: ['딱지 치는 아이', 'ddakji', '딱지치기', 'boykid', 'dalgona'], play_us: ['굴렁쇠 굴리는 아이', 'hoop', '굴렁쇠 굴리기', 'kid', 'guseul'], play_gb: ['널뛰는 아이', 'neol', '널뛰기', 'rgirl', 'rope'], play_dg: ['사방치기하는 아이', 'sabang', '사방치기', 'bori', 'ojing'] };
  window.PLAYKEYS = [...Object.keys(PL).map((id) => 'q_' + id), ...(window.PLAYKEYS || [])]; const stamps = () => PLAYKEYS.filter((k) => F(k + '_done')).length;
  window.playWin = async function (n, key) { setF(key + '_done'); S.money += pay(40); give('떡국', 1); Sound.fx('item'); await say(n, '졌다! 약속대로 놀이 도장을 찍어 줄게. 놀이마당 떡국도 한 그릇 받아.'); await say('', `놀이 도장을 받았다. 지금까지 ${stamps()}개! 떡국 한 그릇과 ' + won(pay(40)) + '도 받았다.`); await say('', '떡국은 가방에서 꺼내 친구와 나누면 레벨이 1 오른다.'); save(true); };
  window.playKid = async function (n, kind, name, key, intro, extra) { if (F(key + '_done')) { const L = [name, ...(extra ? [MG.INFO[extra][0]] : []), '다음에']; await say(n, '또 놀래? 골목에서 하는 다른 놀이도 있어.', { keep: true }); const c = await pick(L); closeTalk(); if (c < 0 || c === L.length - 1) return; const k2 = c === 0 ? kind : extra, w = await MG.play(k2); if (w && c === 1 && !F(key + '_x')) { setF(key + '_x'); give('약과', 2); Sound.fx('item'); await say(n, '이것도 잘하네! 약과 나눠 먹자.'); await say('', '약과 2개를 받았다.'); return save(true); } return say(n, w ? '와, 또 졌네! 넌 정말 잘한다.' : '이번엔 내가 이겼다! 또 놀자.'); }
    setF(key + '_on'); await say(n, intro); await say(n, '나를 이기면 놀이 도장을 찍어 주고, 놀이마당 떡국도 한 그릇 줄게!'); if (!(await MG.play(kind))) return say(n, '다음에 또 하자! 언제든 와.'); return playWin(n, key); };
  for (const [id, [n, kind, name, spr, extra]] of Object.entries(PL)) { SPR[id] = spr; Story[id] = function (e) { return playKid(n, kind, name, 'q_' + id, e.text, extra); }; }
  const ql = window.questList; window.questList = function () { const q = ql(); if (PLAYKEYS.some((k) => F(k + '_on'))) q.push({ kind: '전통놀이', name: '고장 놀이 한마당', text: `마을마다 놀이마당이 있다. 놀이 도장 ${stamps()}개를 모았다.`, done: false }); return q; }; }
