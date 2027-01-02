// 편의 기능(사용자 2027-01-03 00:15 "유저입장에서 편의성"): 눌러서 걷기, 할 일 쪽지 눌러 길 따라 걷기, 바로 가기 단추, 받은 물건 쪽지, 한꺼번에 기운 차리기
{ const G = Field, ok = () => S && G.p && !G.busy && !Battle.on && !Input.stack.length && F('opening_done');
  // ── 휴대폰·태블릿: 화면을 톡 누른 곳까지 걸어간다(PC의 마우스 누르기와 같다)
  const v = $('#view'); let t0 = null;
  v.addEventListener('pointerdown', (e) => { t0 = e.pointerType !== 'mouse' && e.isPrimary && !Input.stack.length && !Input.dir ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; });
  v.addEventListener('pointerup', (e) => { const a = t0; t0 = null; if (!a || Input.stack.length || Input.dir || performance.now() - a.t > 400 || Math.hypot(e.clientX - a.x, e.clientY - a.y) > 14) return; const q = GS.pt(e); G.goTo(q.x, q.y); });
  v.addEventListener('pointercancel', () => { t0 = null; });
  // ── 할 일 쪽지를 누르면 나침반이 가리키는 곳까지 걸어간다. 걷는 동안 다시 누르면 멈춘다. 지도를 넘으면 멈추니 둘러보고 다시 누르면 된다
  const walk = () => { if (!ok()) return; if (G.auto) { G.auto = null; toast('멈췄어요.', 900); return; } let d = null; try { d = Nav.point(); } catch (e) { /* 가리킬 곳 없음 */ } if (!d) { G.do(questScreen); return; }
    const x = G.p.x + d[0], y = G.p.y + d[1]; if (!d[0] && !d[1]) return; G.goCell(x, y); if (!G.auto) toast('막힌 길이 있어요. 나침반을 보고 돌아가 보세요.', 2200); else Sound.fx('cursor'); };
  const g = $('#goal'); g.setAttribute('role', 'button'); g.addEventListener('click', (e) => { e.stopPropagation(); walk(); }); window.autoWalk = walk;
  // ── 바로 가기 단추(터치 화면): 지도·친구들·가방
  const q = el(`<div id="quick">${[['map', '지도'], ['party', '친구들'], ['bag', '가방']].map(([k, n]) => `<button type="button" data-q="${k}" aria-label="${n}"><i class="gic" data-ic="${k}"></i></button>`).join('')}</div>`); $('#menuBtn').after(q);
  q.addEventListener('click', (e) => { const k = e.target.closest('button')?.dataset.q; if (!k || !ok() || G.p.mv) return; G.auto = null; if (k === 'party' && !S.party.length) return toast('아직 함께하는 친구가 없어요.'); G.do({ map: mapScreen, party: partyScreen, bag: () => bagScreen() }[k]); });
  setInterval(() => { const on = !!(S && G.map && F('opening_done')); if (q.classList.contains('on') !== on) q.classList.toggle('on', on); if (on && document.body.classList.contains('touch') && !F('tip_tap') && ok() && !(window.Tutor && Tutor.on())) { setF('tip_tap'); toast('가고 싶은 곳을 톡 누르면 걸어가요. 할 일 쪽지를 누르면 길을 따라가요.', 4200); } }, 700);
  // ── 받은 물건 쪽지: 그림과 개수를 오른쪽에 잠깐 보여 준다
  const box = el('<div id="got" aria-hidden="true"></div>'); $('#game').append(box); const note = (id, n) => { const o = [...box.children].find((c) => c.dataset.id === id); if (o) { o.n += n; $('b', o).textContent = `${itemName(id)} +${o.n}`; return; } const c = el(`<div class="gotc">${icon(id)}<b>${esc(itemName(id))} +${n}</b></div>`); c.dataset.id = id; c.n = n; box.append(c); setTimeout(() => c.classList.add('off'), 2100); setTimeout(() => c.remove(), 2500); };
  window.gotNote = (id, n) => { if (ITEM[id] && n > 0 && G.map) note(id, n); };
  // ── 친구 화면: 먹을거리를 알맞게 나누어 한꺼번에 기운 차리기. 작은 것부터 아껴 쓴다
  const plan = () => { const bag = { ...S.bag }, P = [], heal = Object.keys(ITEM).filter((k) => ITEM[k].kind === 'food' && ITEM[k].effect?.heal && !ITEM[k].effect.cure).sort((a, b) => (ITEM[a].effect.heal === 'all' ? 999 : ITEM[a].effect.heal) - (ITEM[b].effect.heal === 'all' ? 999 : ITEM[b].effect.heal));
    for (const m of S.party) { const M = maxHp(m); let hp = m.hp; if (hp <= 0) { const r = Object.keys(ITEM).filter((k) => ITEM[k].effect?.revive && bag[k] > 0).sort((a, b) => ITEM[a].effect.revive - ITEM[b].effect.revive)[0]; if (!r) continue; bag[r]--; P.push([r, m]); hp = Math.floor(M * ITEM[r].effect.revive); }
      for (let n = 0; n < 6 && hp < M * .7; n++) { const L = heal.filter((k) => bag[k] > 0); if (!L.length) break; const k = L.find((q) => ITEM[q].effect.heal === 'all' || hp + ITEM[q].effect.heal >= M * .9) || L.filter((q) => ITEM[q].effect.heal !== 'all').at(-1) || L[0]; bag[k]--; P.push([k, m]); hp = ITEM[k].effect.heal === 'all' ? M : Math.min(M, hp + ITEM[k].effect.heal); } } return P; };
  window.restAll = async () => { if (S.party.every((m) => m.hp >= maxHp(m) * .7)) return toast('모두 기운이 넘쳐요.'); const P = plan(); if (!P.length) return toast('나누어 먹을 음식이 없어요. 회복 센터나 쉼터에서 쉬어 가요.', 2800); const C = {}; P.forEach(([k]) => { C[k] = (C[k] || 0) + 1; });
    if (!(await ask(`${Object.entries(C).map(([k, n]) => `${itemName(k)} ${n}개`).join(', ')}를 나누어 먹을까요?`, '나누어 먹기', '그만두기'))) return; for (const [k, m] of P) await applyItem(k, m); Sound.fx('heal'); toast('모두 기운을 차렸어요!'); save(true); };
}
