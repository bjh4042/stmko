// 경북편(넷째 고장): 첨성대 들판의 꽃밭 울타리 세우기, 감포 바닷가의 방위 돌, 이사부 지킴이. 자료는 pilot/tools/gb.py
Object.assign(SPR, { deokman: 'deokman', g_kid: 'kid', g_aunt: 'uaunt', gstaff: 'ustaff', g_agent1: 'agent', g_agent2: 'agentf', g_walker: 'hiker', g_angler: 'angler', isabu: 'isabu' });
Object.assign(FACE, { '이사부 지킴이': 'isabu', '덕만 연구원': 'deokman' });
['deokman', 'isabu'].forEach((k) => FULL.add(k));
const FENCES = ['fence1', 'fence2', 'fence3'], DIRS4 = ['북', '서', '동', '남'];
window.gbGoal = () => { if (!F('badge_ulsan') && !F('gb_open')) return ''; if (!F('gb_open')) return '태화강역에서 기차를 타면 경주로 갈 수 있어요'; if (!F('g_told')) return '경주 생태 연구소의 덕만 연구원과 이야기해 보자'; if (!F('cheomseong_restored')) { const n = FENCES.filter((k) => F('up_' + k)).length; return n < 3 ? `첨성대 들판의 꽃밭 울타리 세우기 ${n} / 3` : '들판 길의 행동대원과 겨루자'; } if (!F('compass_ok')) return '감포 바닷가의 방위 돌을 살펴보자'; if (!F('badge_gb')) return '감포의 이사부 지킴이와 겨루자'; return '경북편을 마쳤어요! 수첩을 채우며 다음 고장을 기다려요'; };
Object.assign(Story, {
  async toGyeongju() { await trainRide('경주'); const first = !F('gb_open'); setF('gb_open'); await Field.load('in_gstation', 7, 6, 'down'); await fade(false); if (first) await say('', '경주역에 내렸다. 멀리 둥근 언덕 같은 옛 무덤들이 보인다.'); save(true); },
  async gstaff() { const f = { face: U('img/f_ustaff.webp') }; await say('역무원', '경주역입니다. 울산 태화강역으로 돌아가는 기차를 타시겠어요?', { ...f, keep: true }); const c = await pick(['울산으로 간다', '더 둘러본다']); closeTalk(); if (c !== 0) return; await trainRide('울산'); await Field.load('in_ustation', 7, 6, 'down'); await fade(false); save(true); },
  async deokman() { const n = '덕만 연구원', f = { face: U('img/f_deokman.webp') };
    if (!F('g_told')) { await say(n, '방위 조각을 셋이나 되찾은 친구구나! 별자리처럼 반가운 소식이야.', f); await say(n, '첨성대 들판 꽃밭에 사는 붉은모시가 요즘 통 보이지 않아. 애벌레가 먹는 기린초가 자꾸 밟힌대.', f); await say(n, '꽃밭 울타리가 쓰러져 있다는데, 서쪽 들판을 살펴봐 주겠니?', f); setF('g_told'); return save(true); }
    if (!F('cheomseong_restored')) return say(n, '첨성대 들판은 서쪽 길이야. 쓰러진 울타리를 찾아봐.', f); if (!F('badge_gb')) return say(n, '붉은모시가 돌아왔구나! 조각의 떨림은 이제 동쪽 감포 바닷가에서 와. 이사부 지킴이를 찾아가 보렴.', f); return say(n, '경북의 증표도 얻었구나. 오늘 밤 별이 유난히 밝겠는걸.', f); },
  async fence(e) { if (!F('g_told')) return say('', '꽃밭을 두른 나무 울타리가 쓰러져 있다.'); if (F('up_' + e.id)) return say('', '반듯하게 선 울타리다. 꽃밭이 안전해졌다.'); setF('up_' + e.id); Sound.fx('ok'); Field.refresh(); const n = FENCES.filter((k) => F('up_' + k)).length; await say('', n < 3 ? `쓰러진 울타리를 일으켜 세웠다. (${n} / 3)` : '울타리를 모두 세웠다! 들판 길 쪽에서 누가 투덜거린다.'); save(true); },
  fence1(e) { return this.fence(e); }, fence2(e) { return this.fence(e); }, fence3(e) { return this.fence(e); },
  async cheomseongdae() { await say('', '돌을 층층이 쌓아 올린 첨성대다. 신라 때 별을 살피려고 쌓았다고 전한다.'); return say('', '아래는 둥글고 위는 네모나다. 가운데에 네모난 창이 하나 나 있다.'); },
  async g_agent1() { if (FENCES.some((k) => !F('up_' + k))) return sayN('행동대원', '울타리는 그냥 둬! 꽃밭 어딘가에 조각이 있을 거라고.'); await sayN('행동대원', TR.g_agent1.before); const r = await duel('g_agent1'); if (r !== 'win') return; setF('g_agent1_done', 'cheomseong_restored'); await sayN('행동대원', TR.g_agent1.after); await fade(true); Field.refresh(); await fade(false); await say('', '꽃밭이 조용해지자 기린초 잎 사이에서 까만 애벌레들이 꼬물꼬물 나온다.'); await say('', '붉은 점이 박힌 흰 날개의 붉은모시가 꽃 위로 날아올랐다!'); give('고향쌈지', 1); Sound.fx('item'); await say('', '울타리 곁에 떨어져 있던 고향쌈지를 주웠다.'); save(true); },
  async compass() { if (!F('cheomseong_restored')) return say('', '네 방향이 새겨진 둥근 돌이다. 가운데가 움푹 패어 있다.'); if (F('compass_ok')) return say('', '방위 돌의 네 글자가 은은하게 빛난다.');
    await say('', '돌 둘레에 글이 새겨져 있다. “해가 뜨는 곳에서 시작해, 해가 가는 길을 따라 한 바퀴.”'); const want = ['동', '남', '서', '북'], left = [...DIRS4], got = [];
    while (left.length) { await say('', `어느 쪽을 짚을까? (${got.join(' → ') || '아직 없음'})`, { keep: true }); const c = await pick(left, { cancel: false }); closeTalk(); got.push(left[c]); left.splice(c, 1); }
    if (got.join() !== want.join()) { Sound.fx('status'); return say('', '돌은 잠잠하다. 해는 어느 쪽에서 떠서 어디를 지나 어느 쪽으로 질까? 다시 생각해 보자.'); } setF('compass_ok'); Sound.fx('aid'); await say('', '동 → 남 → 서 → 북. 네 글자가 차례로 빛났다!'); await say('', '해는 동쪽에서 떠서 남쪽 하늘을 지나 서쪽으로 진다.'); save(true); },
  async isabu() { const n = '이사부 지킴이'; if (F('badge_gb')) return sayN(n, '동쪽 바다 멀리 울릉도와 독도가 있지. 바다는 이어져 있으니 여기서 아끼는 마음이 거기까지 닿는단다.'); if (!F('cheomseong_restored')) return sayN(n, '첨성대 들판의 붉은모시가 사라졌다더구나. 그쪽부터 살펴 주겠니?'); if (!F('compass_ok')) return sayN(n, '저기 방위 돌을 먼저 읽어 보렴. 길을 아는 사람과 겨루고 싶구나.');
    await sayN(n, TR.isabu.before); const r = await duel('isabu'); if (r !== 'win') return; setF('badge_gb', 'beat_isabu'); Sound.fx('badge'); await badgeShow('gb', 1); await sayN(n, TR.isabu.after); await say('', '경북의 증표와 방위 조각의 넷째 조각을 받았다!'); give('색동쌈지', 2); await say('', '색동쌈지 2개도 받았다.'); save(true); },
});
{ const sp = Story.spark, bt = Story.beaten, bv = window.busanVisible, pl = window.propLive;
  window.busanVisible = (e) => { if (e.id === 'g_agent1') return !F('g_agent1_done'); return bv(e); };
  window.propLive = (n, x, y) => { if (n === 'fenceoff') { const e = mapOf(Field.map?.id)?.entities.find((q) => q.x === x && q.y === y); if (e) return { live: (d) => (F('up_' + e.id) ? { ...d, n: 'fenceon', s: DATA.layers.size.fenceon } : d) }; } return pl(n, x, y); };
  Story.spark = function (e) { if (FENCES.includes(e.id)) return F('g_told') && !F('up_' + e.id); if (e.id === 'compass') return F('cheomseong_restored') && !F('compass_ok'); return sp.call(this, e); };
  Story.beaten = function (e) { if (e.id === 'isabu' || e.id === 'g_agent1') return true; return bt.call(this, e); }; }
