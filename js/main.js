// 첫 화면, 새로 시작, 반복
const CITY = ['서울', '부산', '대구', '인천', '대전', '울산', '세종', '경기', '강원', '충북', '충남', '전북', '전남광주', '경북', '경남', '제주'];
const OPENC = () => ['경남', '부산', '울산', '경북', ...(HOME.dg ? ['대구'] : []), ...(HOME.dj ? ['대전'] : []), ...(HOME.sj ? ['세종'] : []), ...(window.NAT_ON && window.NSPEC ? NSPEC.filter((r) => HOME[r.p]).map((r) => r.name) : [])];
async function titleScreen() {
  { const b = $('#boot'); if (b) { b.classList.add('off'); setTimeout(() => b.remove(), 400); } }
  Sound.music('title'); for (;;) {
    const saves = [1, 2, 3].map(readSave), any = saves.some(Boolean); const t = el(`<div class="title" style="background-image:url(${U('img/art_title.webp')})"><h1><img src="${U('img/logo_kr.webp')}" alt="생태몬스터: 대한민국"></h1><div class="go"></div><p>베타 · 저장은 이 기기에만 돼요 · 날씨 정보 Open-Meteo.com · 글꼴 배달의민족 을지로체</p></div>`); $('#layer').append(t);
    const i = await pick([...(any ? ['이어서 하기'] : []), '새로 시작하기', '설정', '선생님 안내', '개인정보처리방침'].map((x) => ({ html: x, cls: 'btn' + (x === '개인정보처리방침' ? ' sm' : '') })), { host: t, into: $('.go', t), cancel: false }); const k = any ? i : i + 1; if (k === 3) { window.open('guide.html', '_blank'); t.remove(); continue; } if (k === 4) { window.open('privacy.html', '_blank'); t.remove(); continue; } if (k === 2) { await optScreen(); t.remove(); continue; }
    const s = sheet(k === 0 ? '어느 이야기를 이어 갈까?' : '어디에 저장할까?'), g = el('<div class="rows"></div>'); s.w.append(g); const n = await pick(saves.map((v, j) => ({ cls: 'card', off: k === 0 && !v ? '비어 있어요.' : '', html: v ? `${v.starter ? `<img src="${pic(v.starter, 'f')}" alt="">` : ''}<span class="grow"><b>${esc(v.name)} · ${MAPS[v.map].name}</b><small>친구 ${v.party.length + v.box.length}마리 · ${((n) => (n ? `증표 ${n}개` : '증표 없음'))(Object.keys(v.flags).filter((k) => k.startsWith('badge_') && v.flags[k]).length)} · ${Math.floor((v.time || 0) / 60)}분</small></span>` : `<span class="grow"><b>${j + 1}번 칸</b><small>비어 있음</small></span>` })), { host: s, into: g }); s.end(); t.remove(); if (n < 0) continue;
    if (k === 0) { S = fixMoves({ ...newState(), ...saves[n], slot: n + 1 }); uid = Math.max(S.uid || 1, ...S.party.concat(S.box).map((m) => m.id + 1), 1); return false; }
    if (saves[n] && !(await ask('이 칸의 이야기를 지우고 새로 시작할까요?', '새로 시작', '그만두기'))) continue; if (await setup(n + 1)) return true;
  }
}
// 첫 화면: 거제도편처럼 서 있는 모습을 크게 보며 고르고, 이름 카드에서 별명을 정한다
async function avatarStage() { const v = el('<div class="opn"><div class="opn-stage"><div class="opn-well"><img alt=""></div><div class="opn-menu"></div></div><div class="opn-talk"><p>생태 수첩을 처음 펼쳤어요. 나는 어떤 모습인가요?</p></div></div>'); $('#layer').append(v); const im = $('.opn-well img', v), show = (n) => { im.src = U(`img/t_${n ? 'girl' : 'boy'}.webp`); im.classList.remove('in'); void im.offsetWidth; im.classList.add('in'); }; show(0); const c = await pick([{ html: '남자아이' }, { html: '여자아이' }], { host: v, into: $('.opn-menu', v), cancel: false, focus: show }); v.remove(); return c ? 'girl' : 'boy'; }
async function nameBox(k, line, def, names) { const v = el(`<div class="opn name"><div class="opn-card"><img alt="" src="${U(`img/t_${k}.webp`)}"><div><label>별명 <input type="text" maxlength="6" value="${esc(def)}" aria-label="별명"></label><small>진짜 이름 말고 별명을 써요. (여섯 글자까지)</small></div><button type="button" class="btn ok">정했어요</button></div><div class="opn-names">${names.map((n) => `<button type="button">${n}</button>`).join('')}</div><div class="opn-talk"><p>${line}</p></div></div>`); $('#layer').append(v); const i = $('input', v); setTimeout(() => i.select(), 60); v.querySelectorAll('.opn-names button').forEach((b) => b.addEventListener('click', () => { i.value = b.textContent; Sound.fx?.('move'); })); const r = await new Promise((r) => { const go = () => { const t = i.value.trim().slice(0, 6); if (!t) return toast('별명을 적어 주세요.'); off(); r(t); }; const off = push((k) => k === 'A' && go()); $('.ok', v).addEventListener('click', go); }); i.blur(); v.remove(); return r; }
// 첫머리 이야기(사용자 12-30 20:11): 새로 시작하면 난이도를 고른 뒤, 캐릭터를 만들기 전에 나온다. 말하는 사람 없이 이 땅과 생태몬이 사는 곳을 보여 준다.
// 그림 속 생태몬은 모두 게임에 있는 생태몬이다(온 나라에서 만나는 생태몬과 전설만). 그림은 intro_art.py
const PROLOGUE = [
  ['pro1', ['2026년, 대한민국.', '산줄기에서 흘러내린 물이 강이 되어 들을 적시고, 섬이 많은 바다로 흘러간다.']],
  ['pro2', ['이 땅의 산과 강, 들과 바다에는 신비한 생명이 산다.', '사람들은 이들을 ‘생태몬’이라고 부른다.', '생태몬은 저마다 사는 곳을 닮았다. 그래서 고장마다 만나는 생태몬도 다르다.']],
  ['pro3', ['사람들은 오래전부터 생태몬과 이웃으로 살아왔다.', '멀리서 가만히 지켜보다가 마음이 통하면, 함께 길을 걷는 친구가 되기도 한다.']],
  ['pro4', ['그런데 요즘, 늪이 마르고 밤이 지나치게 밝아지면서 살 곳을 잃은 생태몬이 늘고 있다.', '고장마다 전해 오는 오래된 보물을 노리는 사람들도 나타났다.']],
  ['pro5', ['생태몬이 사는 곳을 살피고 지키려고 길을 나서는 사람들. 우리는 그들을 ‘탐험가’라고 부른다.', '오늘, 새로운 탐험가 한 사람이 첫걸음을 내딛는다.', '그 탐험가는 바로, 너다.']]];
async function prologue() {
  await fade(true); const v = el('<div class="pro"><button type="button" class="btn sm">건너뛰기</button></div>'); $('#layer').append(v); document.body.classList.add('is-sheet'); PROLOGUE.forEach(([n]) => { new Image().src = U(`img/art_${n}.webp`); });
  let stop = false; const b = $('button', v); const it = setInterval(() => { if (stop) Input.stack.at(-1)?.('A'); }, 40); b.addEventListener('click', (e) => { e.stopPropagation(); stop = true; b.remove(); }); await fade(false);
  for (const [n, L] of PROLOGUE) { if (stop) break; const old = $('i', v), i = el(`<i style="background-image:url(${U(`img/art_${n}.webp`)})${GS.h < 480 ? (n === 'pro4' ? ';animation:fadein 1s,prodown 5s ease-in-out 1s both' : `;background-position:center ${n === 'pro2' ? 27 : 10}%`) : ''}"></i>`); b.before(i); setTimeout(() => old?.remove(), 1100); await wait(stop ? 0 : 700); for (const t of L) { if (stop) break; await say('', t); } }
  clearInterval(it); await fade(true); v.remove(); document.body.classList.remove('is-sheet'); await fade(false);
}
async function setup(slot) {
  const dv = sheet('어떤 난이도로 할까?'), dg = el('<div class="rows"></div>'); dv.w.append(el('<p class="gintro">한 번 정하면 바꿀 수 없어요.</p>'), dg); const dn = await pick([['쉬움', '우리 생태몬이 1.5배 강해요. 경험치와 돈도 1.2배 받아요.'], ['보통', '알맞은 세기로 겨뤄요.'], ['어려움', '우리 생태몬의 힘이 0.8배예요. 경험치와 돈도 0.8배만 받아요.']].map(([n, t]) => ({ cls: 'card', html: `<span class="grow"><b>${n}</b><small>${t}</small></span>` })), { host: dv, into: dg, at: 1 }); dv.end(); if (dn < 0) return false;
  await prologue();
  const s = sheet('고향은 어디인가요?'), g = el('<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(118px,1fr))"></div>'); s.w.append(g); const c = await pick(CITY.map((n) => ({ cls: 'card col', off: OPENC().includes(n) ? '' : `준비 중이에요. 지금은 ${OPENC().join(', ')}에서 시작할 수 있어요.`, html: `<b>${n}</b><small>${OPENC().includes(n) ? '시작할 수 있어요' : '준비 중'}</small>` })), { host: s, into: g, at: 14 }); s.end(); if (c < 0) return false;
  S = newState(); S.slot = slot; if (dn === 0) S.flags.diff_easy = 1; if (dn === 2) S.flags.diff_hard = 1; S.home = { 부산: 'busan', 울산: 'ulsan', 경북: 'gb', 대구: 'dg', 대전: 'dj', 세종: 'sj', ...Object.fromEntries((window.NSPEC || []).map((r) => [r.name, r.p])) }[CITY[c]] || 'gn'; S.gender = await avatarStage(); S.name = await nameBox(S.gender, '내 별명을 정해요.', S.gender === 'boy' ? '바람' : '이슬', S.gender === 'boy' ? ['바람', '가람', '솔', '한울', '나루', '도담'] : ['이슬', '나래', '보리', '하늘', '다솜', '새벽']); S.rival.gender = rg(); S.rival.name = await nameBox(rg(), '함께 자랄 친구이자 라이벌이에요. 이 친구의 별명은?', S.rival.gender === 'boy' ? '우레' : '노을', S.rival.gender === 'boy' ? ['우레', '마루', '겨레', '다온', '여울', '산'] : ['노을', '미르', '아라', '단비', '소담', '별']); return true;
}
let lastT = 0; function loop(t) { const dt = Math.min(.05, (t - lastT) / 1000 || 0); lastT = t; if (S && Field.map) { S.time += dt; if (!Battle.on) try { Field.update(dt); Field.draw(); } catch (e) { console.error('그리기', e); } } requestAnimationFrame(loop); }
// 세로로 들고 있으면 한 번 알려 준다. 눕히지 않아도 화면은 이미 가로로 그려져 있다
function turnTip() { if (!GS.rot) return; const d = el('<div class="turn"><i></i><b>휴대폰을 옆으로 눕혀 주세요</b><small>이 게임은 가로 화면으로만 해요</small></div>'); $('#game').append(d); setTimeout(() => { d.style.opacity = 0; }, 2600); setTimeout(() => d.remove(), 3200); }
async function start() {
  setupPad(); turnTip(); Sky.init(); Field.resize(); addEventListener('resize', () => Field.resize()); const fresh = await titleScreen(); await (window.PKE || 0); await fade(true); if (fresh) { if (S.home !== 'gn') { S.map = HOME[S.home].town; [S.x, S.y] = MAPS[S.map].start; S.face = 'right'; } else { S.x = 14; S.y = 11; S.face = 'right'; } } if (MAPS[S.map].rows[S.y]?.[S.x] === undefined || (S.flags.sk_surf ? '#HP' : '#HWP').includes(MAPS[S.map].rows[S.y][S.x])) Object.assign(S, S.rest);
  await Field.load(S.map, S.x, S.y, S.face); await fade(false); if (fresh) await Story.begin(); else if (!F('met_rival')) await Story.begin(); else await Story.enter(S.map);
}
$('#fade').classList.remove('on'); requestAnimationFrame(loop); start();
