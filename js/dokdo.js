// 독도 서브 퀘스트: 부산의 증표를 얻으면 이기대 선착장에서 배로 오간다. 바다 쓰레기 셋 줍기, 안용복 지킴이. 자료는 pilot/tools/dokdo.py
Object.assign(SPR, { anyongbok: 'anyongbok', dguide: 'dguide', dguide2: 'dguide' });
Object.assign(FACE, { '안용복 지킴이': 'anyongbok', '독도 안내원': 'dguide' });
['anyongbok', 'dguide'].forEach((k) => FULL.add(k));
const TRASH = ['trash1', 'trash2', 'trash3'];
window.dokdoGoal = () => { if (!F('dokdo_open') || F('dokdo_done')) return ''; const n = TRASH.filter((k) => F('got_' + k)).length; return n < 3 ? `독도 바닷가의 쓰레기 줍기 ${n} / 3` : '독도의 안용복 지킴이와 겨루자'; };
Object.assign(Story, {
  async dguide() { const n = '독도 안내원', f = { face: U('img/f_dguide.webp') }; if (!F('badge_busan')) return say(n, '독도로 가는 배는 부산의 증표를 얻은 지킴이 친구만 탈 수 있어요.', f);
    await say(n, F('dokdo_open') ? '독도로 가는 배가 곧 떠나요. 타시겠어요?' : '부산의 증표를 얻었군요! 동쪽 바다 끝, 독도로 가는 배를 타 볼래요?', { ...f, keep: true }); const c = await pick(['독도로 간다', '다음에 탄다']); closeTalk(); if (c !== 0) return;
    await trainRide('독도', 1); const first = !F('dokdo_open'); setF('dokdo_open'); await Field.load('dokdo', 14, 15, 'up'); await fade(false); if (first) { await say('', '독도 동도 선착장에 내렸다. 파도 소리와 갈매쪼 울음소리가 가득하다.'); await say('', '바다 건너 뾰족한 서도가 보인다. 우리나라의 가장 동쪽 끝이다.'); } save(true); },
  async dguide2() { const n = '독도 안내원', f = { face: U('img/f_dguide.webp') }; await say(n, '부산 이기대로 돌아가는 배를 타시겠어요?', { ...f, keep: true }); const c = await pick(['부산으로 간다', '더 둘러본다']); closeTalk(); if (c !== 0) return; await trainRide('부산', 1); await Field.load('igidae', 18, 9, 'down'); await fade(false); save(true); },
  async trash(e) { setF('got_' + e.id); Sound.fx('item'); const n = TRASH.filter((k) => F('got_' + k)).length; Field.refresh(); await say('', n < 3 ? `파도에 밀려온 그물과 부표를 주워 담았다. (${n} / 3)` : '바다 쓰레기를 모두 주워 담았다! 바닷가가 말끔해졌다.'); save(true); },
  trash1(e) { return this.trash(e); }, trash2(e) { return this.trash(e); }, trash3(e) { return this.trash(e); },
  async dkstone() { await say('', '둥근 바위로 만든 표지석이다. “대한민국 동쪽 땅끝”이라고 새겨져 있다.'); return say('', '동도는 높이가 98.6m, 서도는 168.5m예요. 두 섬 사이에는 맑은 바다가 흘러요.'); },
  async anyongbok() { const n = '안용복 지킴이'; if (F('dokdo_done')) return sayN(n, '이 섬에는 괭이갈매기와 바다제비 같은 바닷새가 알을 낳으러 찾아온단다. 그래서 섬 전체를 조용히 지켜 주는 거야.');
    if (TRASH.some((k) => !F('got_' + k))) { await sayN(n, '먼 길을 왔구나. 나는 이 섬을 돌보는 안용복이야.'); return sayN(n, '파도에 밀려온 쓰레기가 바닷가 세 곳에 걸려 있어. 친구들이 다치기 전에 주워 주겠니?'); }
    await sayN(n, '고맙다! 덕분에 바닷가가 깨끗해졌어.'); await sayN(n, TR.anyongbok.before); const r = await duel('anyongbok'); if (r !== 'win') return; setF('dokdo_done', 'beat_anyongbok'); Sound.fx('badge'); await sayN(n, TR.anyongbok.after); give('색동쌈지', 3); give('씨앗:밀물몰이', 1); Sound.fx('item'); await say('', '독도 지킴이 도장을 수첩에 받았다! 색동쌈지 3개와 기술 씨앗(밀물몰이)도 받았다.'); save(true); },
});
{ const sp = Story.spark, bt = Story.beaten, bv = window.busanVisible, pl = window.propLive;
  window.busanVisible = (e) => { if (TRASH.includes(e.id)) return !F('got_' + e.id); return bv(e); };
  window.propLive = (n, x, y) => { if (n === 'trash') { const e = mapOf(Field.map?.id)?.entities.find((q) => q.x === x && q.y === y); if (e) return { live: (d) => (F('got_' + e.id) ? null : d) }; } return pl(n, x, y); };
  Story.spark = function (e) { if (TRASH.includes(e.id)) return !F('got_' + e.id); if (e.id === 'dguide') return F('badge_busan') && !F('dokdo_open'); return sp.call(this, e); };
  Story.beaten = function (e) { if (e.id === 'anyongbok') return F('dokdo_done'); return bt.call(this, e); }; }
