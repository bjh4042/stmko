// 독도 서브 퀘스트: 경북의 증표를 얻으면 감포의 안내원에게 말해 포항·울릉도를 거쳐 배로 오간다. 바다 쓰레기 셋 줍기, 안용복 지킴이. 자료는 pilot/tools/dokdo.py
Object.assign(SPR, { anyongbok: 'anyongbok', dguide: 'dguide', dguide2: 'dguide' });
Object.assign(FACE, { '안용복 지킴이': 'anyongbok', '독도 안내원': 'dguide' });
['anyongbok', 'dguide'].forEach((k) => FULL.add(k));
const TRASH = ['trash1', 'trash2', 'trash3'];
window.dokdoGoal = () => { if (!F('dokdo_open') || F('dokdo_done')) return ''; const n = TRASH.filter((k) => F('got_' + k)).length; return n < 3 ? `독도 바닷가의 쓰레기 줍기 ${n} / 3` : '독도의 안용복 지킴이와 겨루자'; };
Object.assign(Story, {
  // 독도에는 울릉도에서만 들어간다. 울릉도 배는 겨울에도 뜨는 포항에서 탄다(2026-12 확인). 물결이 높은 날에는 독도에 배를 댈 수 없다
  async dguide() { const n = '독도 안내원', f = { face: U('img/f_dguide.webp') }; if (!F('badge_gb')) return say(n, '독도에 가려면 포항에서 배를 타고 울릉도로 간 뒤, 거기서 다시 배를 타야 해요. 경북의 증표를 얻으면 함께 가요.', f);
    if (['heavy', 'snow'].includes(Sky.now('dokdo').k)) return say(n, '오늘은 바다의 물결이 높아서 독도에 배를 댈 수 없대요. 날씨가 좋아지면 다시 와 주세요.', f);
    await say(n, F('dokdo_open') ? '포항에서 울릉도를 거쳐 독도로 가요. 타시겠어요?' : '경북의 증표를 얻었군요! 포항에서 울릉도로, 울릉도에서 다시 독도로 가는 배를 타 볼래요?', { ...f, keep: true }); const c = await pick(['독도로 간다', '다음에 탄다']); closeTalk(); if (c !== 0) return;
    await trainRide('울릉도', 1); await trainRide('독도', 1); const first = !F('dokdo_open'); setF('dokdo_open'); await Field.load('dokdo', 14, 15, 'up'); await fade(false); if (first) { await say('', '울릉도에서 배를 갈아타고 독도 동도 선착장에 내렸다. 파도 소리와 갈매쪼 울음소리가 가득하다.'); await say('', '바다 건너 뾰족한 서도가 보인다. 우리나라의 가장 동쪽 끝이다.'); } save(true); },
  async dguide2() { const n = '독도 안내원', f = { face: U('img/f_dguide.webp') }; await say(n, '울릉도를 거쳐 경북으로 돌아가는 배를 타시겠어요?', { ...f, keep: true }); const c = await pick(['경북으로 간다', '더 둘러본다']); closeTalk(); if (c !== 0) return; await trainRide('울릉도', 1); await trainRide('포항', 1); await Field.load('gampo', 18, 9, 'down'); await fade(false); save(true); },
  async trash(e) { setF('got_' + e.id); Sound.fx('item'); const n = TRASH.filter((k) => F('got_' + k)).length; Field.refresh(); await say('', n < 3 ? `파도에 밀려온 그물과 부표를 주워 담았다. (${n} / 3)` : '바다 쓰레기를 모두 주워 담았다! 바닷가가 말끔해졌다.'); save(true); },
  trash1(e) { return this.trash(e); }, trash2(e) { return this.trash(e); }, trash3(e) { return this.trash(e); },
  async dkstone() { await say('', '둥근 바위로 만든 표지석이다. “대한민국 동쪽 땅끝”이라고 새겨져 있다.'); return say('', '동도는 높이가 98.6m, 서도는 168.5m예요. 두 섬 사이에는 맑은 바다가 흘러요.'); },
  async anyongbok() { const n = '안용복 지킴이'; if (F('dokdo_done')) return sayN(n, '이 섬에는 바닷새 생태몬들이 알을 낳으러 찾아온단다. 그래서 섬 전체를 조용히 지켜 주는 거야.');
    if (TRASH.some((k) => !F('got_' + k))) { await sayN(n, '먼 길을 왔구나. 나는 이 섬을 돌보는 안용복이야.'); return sayN(n, '파도에 밀려온 쓰레기가 바닷가 세 곳에 걸려 있어. 친구들이 다치기 전에 주워 주겠니?'); }
    await sayN(n, '고맙다! 덕분에 바닷가가 깨끗해졌어.'); await sayN(n, TR.anyongbok.before); const r = await duel('anyongbok'); if (r !== 'win') return; setF('dokdo_done', 'beat_anyongbok'); Sound.fx('badge'); await sayN(n, TR.anyongbok.after); give('색동쌈지', 3); give('씨앗:밀물몰이', 1); Sound.fx('item'); await say('', '독도 지킴이 도장을 수첩에 받았다! 색동쌈지 3개와 기술 씨앗(밀물몰이)도 받았다.'); save(true); },
});
{ const pl = window.propLive;
  HOOK.vis.push((e) => { if (TRASH.includes(e.id)) return !F('got_' + e.id); });
  window.propLive = (n, x, y) => { if (n === 'trash') { const e = mapOf(Field.map?.id)?.entities.find((q) => q.x === x && q.y === y); if (e) return { live: (d) => (F('got_' + e.id) ? null : d) }; } return pl(n, x, y); };
  HOOK.spark.push(function (e) { if (TRASH.includes(e.id)) return !F('got_' + e.id); if (e.id === 'dguide') return F('badge_gb') && !F('dokdo_open'); });
  HOOK.beaten.push(function (e) { if (e.id === 'anyongbok') return F('dokdo_done'); }); }
