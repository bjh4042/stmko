// 울산편(셋째 고장): 태화강 십리대숲의 탐조등 끄기, 반구대 바위 그림 차례 맞추기, 박상진 지킴이. 자료는 pilot/tools/ulsan.py
Object.assign(SPR, { choihyeonbae: 'choihyeonbae', u_kid: 'boykid', u_aunt: 'uaunt', ustaff: 'ustaff', u_agent1: 'agentf', u_agent2: 'agent', u_walker: 'hiker', u_angler: 'angler', parksangjin: 'parksangjin' });
Object.assign(FACE, { '박상진 지킴이': 'parksangjin', '최현배 연구원': 'choihyeonbae', '산책하는 사람': 'hiker' });
['choihyeonbae', 'parksangjin', 'ustaff'].forEach((k) => FULL.add(k));
window.ART_DAESUP = 1;
const FLOODS = ['flood1', 'flood2', 'flood3'], ROCK = ['고래', '사슴', '물결', '배'];
window.ulsanGoal = () => { if (!F('badge_busan') && !F('ulsan_open')) return ''; if (!F('ulsan_open')) return '부산역에서 기차를 타면 울산으로 갈 수 있어요'; if (!F('u_told')) return '울산 생태 연구소의 최현배 연구원과 이야기해 보자'; if (!F('daesup_restored')) { const n = FLOODS.filter((k) => F('off_' + k)).length; return n < 3 ? `십리대숲의 탐조등 끄기 ${n} / 3` : '대숲 길의 행동대원과 겨루자'; } if (!F('rock_ok')) return '반구대 골짜기의 바위 그림을 살펴보자'; if (!F('badge_ulsan')) return '반구대의 박상진 지킴이와 겨루자'; return (window.gbGoal && gbGoal()) || '울산편을 마쳤어요! 수첩을 채우며 다음 고장을 기다려요'; };
Object.assign(Story, {
  async toUlsan() { await trainRide('울산'); const first = !F('ulsan_open'); setF('ulsan_open'); await Field.load('in_ustation', 7, 6, 'down'); await fade(false); if (first) await say('', '태화강역에 내렸다. 강바람에 대나무 잎 스치는 소리가 실려 온다.'); save(true); },
  async ustaff() { const f = { face: U('img/f_ustaff.webp') }; const gb = F('badge_ulsan'); await say('역무원', gb ? '태화강역입니다. 어디로 가는 기차를 타시겠어요?' : '태화강역입니다. 부산역으로 돌아가는 기차를 타시겠어요?', { ...f, keep: true }); const c = await pick(gb ? ['부산으로 간다', '경주로 간다', '더 둘러본다'] : ['부산으로 간다', '더 둘러본다']); closeTalk(); if (gb && c === 1) return Story.toGyeongju(); if (c !== 0) return; await trainRide('부산'); await Field.load('in_bstation', 7, 6, 'down'); await fade(false); save(true); },
  async choihyeonbae() { const n = '최현배 연구원', f = { face: U('img/f_choihyeonbae.webp') };
    if (!F('u_told')) { await say(n, '방위 조각을 둘이나 되찾았다지? 반가워, 기다리고 있었어.', f); await say(n, '겨울 저녁마다 까막둥 떼가 십리대숲에서 잠을 자는데, 올해는 숲에 들지 못하고 하늘만 맴돈대.', f); await say(n, '밤새 누가 숲에 환한 불을 켜 둔다는구나. 서쪽 대숲을 살펴봐 주겠니?', f); setF('u_told'); return save(true); }
    if (!F('daesup_restored')) return say(n, '십리대숲은 서쪽 길이야. 환한 불빛을 찾아봐.', f); if (!F('badge_ulsan')) return say(n, '까막둥 떼가 돌아왔구나! 조각의 떨림은 이제 동쪽 반구대 골짜기에서 와. 박상진 지킴이를 찾아가 보렴.', f); return say(n, '울산의 증표도 얻었구나. 네 이야기를 고운 우리말로 적어 두마.', f); },
  async flood(e) { if (!F('u_told')) return say('', '대숲을 환하게 비추는 탐조등이다. 눈이 부시다.'); if (F('off_' + e.id)) return say('', '불이 꺼진 탐조등이다. 숲이 다시 어둑해졌다.'); setF('off_' + e.id); Sound.fx('ok'); const n = FLOODS.filter((k) => F('off_' + k)).length; await say('', n < 3 ? `탐조등을 껐다. (${n} / 3)` : '탐조등을 모두 껐다! 대숲 길 쪽에서 발소리가 들린다.'); save(true); },
  flood1(e) { return this.flood(e); }, flood2(e) { return this.flood(e); }, flood3(e) { return this.flood(e); },
  async u_agent1() { if (FLOODS.some((k) => !F('off_' + k))) return sayN('행동대원', '불은 건드리지 마! 조각을 찾으려면 숲이 환해야 한다고.'); await sayN('행동대원', TR.u_agent1.before); const r = await duel('u_agent1'); if (r !== 'win') return; setF('u_agent1_done', 'daesup_restored'); await sayN('행동대원', TR.u_agent1.after); const off = window.ART_DAESUP ? await scene('daesup') : null; if (!off) { await fade(true); Field.refresh(); await fade(false); } else Field.refresh(); await say('', '숲이 어둑해지자 하늘을 맴돌던 까막둥 떼가 물결치듯 춤을 춘다.'); await say('', '까막둥들이 하나둘 대숲에 내려앉았다!'); if (off) await off(); give('고향쌈지', 1); Sound.fx('item'); await say('', '대숲 길에 떨어져 있던 고향쌈지를 주웠다.'); save(true); },
  async rockart() { if (!F('daesup_restored')) return say('', '바위에 고래와 사슴 그림이 새겨져 있다. 아주 오래된 그림 같다.'); if (F('rock_ok')) return say('', '옛사람들이 새긴 바위 그림이다. 새김 선이 은은하게 빛난다.');
    await say('', '바위 그림 앞에 안내판이 있다. “바다에서 뭍으로, 물에서 배로. 옛사람이 본 차례대로 짚어 보세요.”'); const want = ['고래', '물결', '배', '사슴']; const left = [...ROCK], got = [];
    while (left.length) { await say('', `어느 그림을 짚을까? (${got.join(' → ') || '아직 없음'})`, { keep: true }); const c = await pick(left, { cancel: false }); closeTalk(); got.push(left[c]); left.splice(c, 1); }
    if (got.join() !== want.join()) { Sound.fx('status'); return say('', '바위는 잠잠하다. 바다의 큰 친구부터, 물을 건너, 뭍의 친구까지… 다시 생각해 보자.'); } setF('rock_ok'); Sound.fx('aid'); await say('', '고래 → 물결 → 배 → 사슴. 새김 선이 차례로 빛났다!'); await say('', '옛사람들은 바다의 고래와 뭍의 사슴을 함께 바위에 남겼다.'); save(true); },
  async parksangjin() { const n = '박상진 지킴이'; if (F('badge_ulsan')) return sayN(n, '옳다고 믿는 길을 끝까지 가는 것, 그게 가장 어려우면서도 가장 값진 일이야.'); if (!F('daesup_restored')) return sayN(n, '십리대숲의 까막둥 떼가 잠을 못 잔다더구나. 그쪽부터 살펴 주겠니?'); if (!F('rock_ok')) return sayN(n, '저 바위 그림을 먼저 살펴보렴. 옛사람들의 마음을 읽은 사람과 겨루고 싶구나.');
    await sayN(n, TR.parksangjin.before); const r = await duel('parksangjin'); if (r !== 'win') return; setF('badge_ulsan', 'beat_parksangjin'); Sound.fx('badge'); await badgeShow('ulsan', 1); await sayN(n, TR.parksangjin.after); await say('', '울산의 증표와 방위 조각의 셋째 조각을 받았다!'); give('색동쌈지', 2); await say('', '색동쌈지 2개도 받았다.'); save(true); },
});
{
  HOOK.vis.push((e) => { if (e.id === 'u_agent1') return !F('u_agent1_done'); });
  HOOK.spark.push(function (e) { if (FLOODS.includes(e.id)) return F('u_told') && !F('off_' + e.id); if (e.id === 'rockart') return F('daesup_restored') && !F('rock_ok'); });
  HOOK.beaten.push(function (e) { if (e.id === 'parksangjin' || e.id === 'u_agent1') return true; }); }
