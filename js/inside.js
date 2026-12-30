// 건물 안 사람들과 1분짜리 할 일(빵집 꿀빵, 교실 퀴즈, 역 안내, 전망대 서식지 찾기, 집 심부름). 자료는 maps.json의 in_* 지도
const QUIZ = [['따오미는 주로 어디에서 먹이를 찾을까?', ['얕은 물가와 논', '깊은 바다 속', '높은 산꼭대기'], '따오미는 얕은 물에서 미꾸라지 같은 먹이를 찾아요.'], ['나팔고둥이 즐겨 먹는 것은 무엇일까?', ['불가사리', '미역', '모래'], '나팔고둥은 불가사리를 먹어 바다 숲을 지켜 줘요.'], ['들에서 야생 동물을 만나면 어떻게 할까?', ['멀리서 조용히 본다', '먹이를 준다', '가까이 쫓아간다'], '먹이를 주거나 쫓으면 동물이 힘들어해요. 멀리서 지켜봐요.']];
const VIEW = [['북쪽 숲', 'forest', '나무가 우거진 숲이 보인다. 숲에는 나무 위와 덤불에 숨어 사는 친구들이 많다.'], ['우포늪', 'wetland', '물안개 낀 늪이 보인다. 얕은 물과 갈대밭은 물가 생태몬들의 쉼터다.'], ['남쪽 들판', 'field', '억새가 흔들리는 들판이 보인다. 트인 하늘에는 큰 생태몬이 바람을 탄다.'], ['바닷가', 'coast', '반짝이는 바다가 보인다. 바위 웅덩이에는 고둥과 게가 숨어 있다.']];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
Object.assign(Story, {
  async baker() {
    const f = { face: U('img/f_baker.webp') }, P = 12; await say('빵집 주인', `갓 구운 꿀빵이야. 하나에 ${won(P)}인데, 살래?`, { ...f, keep: true }); const i = await pick([`하나 산다 (${won(P)})`, '괜찮아요']); closeTalk();
    if (i !== 0) return say('빵집 주인', '냄새만 맡고 가도 좋아. 또 오렴!', f); if (S.money < P) return say('빵집 주인', '돈이 조금 모자라네. 다음에 또 오렴.', f);
    S.money -= P; give('꿀빵'); Sound.fx('money'); await say('', '꿀빵을 샀다! 지친 친구의 체력을 40 되찾아 준다.'); if (!F('bread_tip')) { setF('bread_tip'); await say('빵집 주인', '꿀빵은 통영에서 이름난 빵이야. 팥소를 넣고 달게 굴려 만들지.', f); } save(true);
  },
  async teacher() {
    const f = { face: U('img/f_teacher.webp') }; await say('선생님', F('quiz_done') ? '또 풀어 볼래? 생태 퀴즈 세 문제!' : '어서 와요. 생태 퀴즈 세 문제, 풀어 볼래요?', { ...f, keep: true }); const go = await pick(['풀어 본다', '다음에요']); closeTalk(); if (go !== 0) return; let n = 0;
    for (const [q, a, why] of QUIZ) { const o = shuffle(a); await say('선생님', q, { ...f, keep: true }); const i = await pick(o); closeTalk(); const ok = o[i] === a[0]; if (ok) n++; Sound.fx(ok ? 'ok' : 'error'); await say('선생님', (ok ? '맞았어요! ' : `아쉬워요. 답은 ‘${a[0]}’. `) + why, f); }
    if (n === 3 && !F('quiz_done')) { setF('quiz_done'); give('인절미', 2); Sound.fx('item'); await say('', '세 문제를 모두 맞혔다! 인절미 2개를 받았다.'); } else await say('선생님', n === 3 ? '모두 맞혔어요. 훌륭해요!' : `${n}문제를 맞혔어요. 또 도전해 봐요.`, f); save(true);
  },
  async staff() { const f = { face: U('img/f_staff.webp') }; await say('역무원', '벚꽃역에 오신 걸 환영합니다. 지금은 선로를 점검하고 있어요.', f); await say('역무원', '점검이 끝나면 기차를 타고 다른 고장으로 갈 수 있을 거예요.', f); },
  async scope() {
    for (;;) { await say('', '망원경이다. 어디를 볼까?', { keep: true }); const i = await pick([...VIEW.map((v) => v[0] + (F('view_' + v[1]) ? ' ✓' : '')), '그만 본다']); closeTalk(); if (i < 0 || i > 3) return; setF('view_' + VIEW[i][1]); await say('', VIEW[i][2]); if (VIEW.every((v) => F('view_' + v[1])) && !F('view_all')) { setF('view_all'); await say('', '네 곳을 모두 살펴봤다. 안내원에게 말해 보자.'); return; } }
  },
  scope1() { return this.scope(); }, scope2() { return this.scope(); },
  async guide() {
    const f = { face: U('img/f_guide.webp') }; if (F('view_done')) return say('안내원', '사는 곳이 다르면 사는 친구도 달라요. 잘 기억해 둬요.', f);
    if (!F('view_all')) return say('안내원', '망원경으로 숲, 늪, 들판, 바닷가를 모두 찾아보세요.', f);
    setF('view_done'); await say('안내원', '네 곳을 다 찾았군요! 생물마다 사는 곳이 달라요. 이건 선물이에요.', f); give('쑥떡'); Sound.fx('item'); await say('', '쑥떡을 받았다!'); save(true);
  },
  async granny() {
    const f = { face: U('img/f_granny.webp') }; if (F('errand_done')) return say('할머니', '덕분에 이웃과 정을 나눴구나. 고맙다, 얘야.', f);
    if (F('errand_given')) { setF('errand_done'); await say('할머니', '잘 전해 줬구나! 고맙다. 이건 심부름 값이란다.', f); S.money += 30; give('인절미'); Sound.fx('item'); await say('', '3,000원과 인절미를 받았다!'); return save(true); }
    if (!F('errand_on')) { setF('errand_on'); await say('할머니', '얘야, 초록 지붕 집에 이 꿀빵 꾸러미 좀 전해 주겠니?', f); Sound.fx('item'); return say('', '꿀빵 꾸러미를 맡았다. 옆집 초록 지붕 집으로 가자.'); }
    return say('할머니', '초록 지붕 집은 바로 옆이란다. 부탁하마.', f);
  },
  async dad() {
    const f = { face: U('img/f_dad.webp') }; if (F('errand_on') && !F('errand_given')) { setF('errand_given'); await say('이웃 아저씨', '옆집 할머니가 보내셨다고? 잘 먹겠다고 전해 주렴!', f); return say('', '꿀빵 꾸러미를 전했다. 할머니께 돌아가자.'); }
    return say('이웃 아저씨', F('wetland_restored') ? '늪에 물이 돌아왔다며? 주말에 식구들과 보러 가야겠어.' : '요즘 늪에 물이 줄었다던데, 생태몬들이 걱정이야.', f);
  },
});
