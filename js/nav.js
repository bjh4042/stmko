// 나침판: 화면 위 할 일 옆에서 갈 곳의 방향을 화살표로, 방위와 거리를 글로 알려 준다(사용자 2027-01-02 16:09).
// 다른 지도에 있으면 그리로 가는 문이나 길목을, 다른 고장으로 가야 하면 기차역을 가리킨다.
{
  const not = (a, pre) => a.filter((k) => !F(pre + k)), A = (m, ids) => ({ map: m, ids }), regOfMap = (m) => RGN[m] || (m === 'town' || m === 'lab' ? 'gn' : Object.keys(HOME).find((r) => HOME[r].town === m || HOME[r].lab === m || HOME[r].st === m));
  const npcOf = { busan: 'jangyeongsil', ulsan: 'choihyeonbae', gb: 'deokman', dg: 'sanghwa', dj: 'hoyeonjae', sj: 'ido' };
  const old = { // 먼저 만든 여섯 고장: [이야기 들음, 첫 들, 물건들, 깃발 앞말, 행동대원, 되살림, 둘째 들, 물건들, 깃발 앞말, 마침, 지킴이]
    busan: ['b_told', 'eulsuk', ['net1', 'net2', 'net3'], 'got_', 'b_agent1', 'igidae', ['light1', 'light2', 'light3'], '', () => F('lights_ok'), 'bakchajeong'],
    ulsan: ['u_told', 'daesup', ['flood1', 'flood2', 'flood3'], 'off_', 'u_agent1', 'bangudae', ['rockart'], '', () => F('rock_ok'), 'parksangjin'],
    gb: ['g_told', 'cheomseong', ['fence1', 'fence2', 'fence3'], 'up_', 'g_agent1', 'gampo', ['compass'], '', () => F('compass_ok'), 'isabu'],
    dg: ['d_told', 'palgong', ['camp1', 'camp2', 'camp3'], 'off_', 'd_agent1', 'geumho', ['track1', 'track2', 'track3', 'track4'], 'read_', () => F('tracks_ok'), 'sangdon'],
    dj: ['j_told', 'gapcheon', ['mud1', 'mud2', 'mud3'], 'off_', 'j_agent1', 'jangtae', ['crev1', 'crev2', 'crev3', 'crev4'], 'read_', () => F('crev_ok'), 'chaeho'],
    sj: ['s_told', 'geumgang', ['rut1', 'rut2', 'rut3', 'rut4', 'rut5'], 'post_', 's_agent1', 'janggun', ['gate1', 'gate2', 'gate3'], 'set_', () => ['gate1', 'gate2', 'gate3'].every((k) => F('set_' + k)), 'kimjongseo'] };
  const gnAt = () => {
    if (!F('met_rival')) return A('town', ['rival_intro']); if (!F('agent1_done') && !F('learned_main')) return A('wetland', [['bori', 'talk_bori'], ['grandpa', 'talk_gp'], ['board_ttaogi', 'read_board']].filter((q) => !F(q[1])).map((q) => q[0]).concat(F('talk_bori') && F('talk_gp') && F('read_board') ? ['dodam'] : []));
    if (!F('agent1_done')) return A('wetland', ['agent1']); if (!F('agent2_done')) return A('wetland', ['agent2']); if (!F('wetland_restored')) return A('wetland', ['gate', 'paddy', 'shore'].filter((k) => !F(k + '_ok')).map((k) => 'puzzle_' + k).concat(['gate', 'paddy', 'shore'].every((k) => F(k + '_ok')) ? ['yeoul'] : [])); if (!F('badge_gyeongnam')) return A('wetland', ['yeoul']); if (!F('ending_seen')) return A('wetland', ['bori']); if (!F('hangyeol_seen')) return A('wetland', ['hangyeol']);
    if (!F('protect_on')) return A('wetland', ['dodam']); if (!F('protect_done')) { const s = rest3().filter((q) => !F('safe_' + q)), t = s.length && DATA.trainers.list.find((q) => q.after_badge && q.starter === s[0]); return t ? A(t.map, [t.id]) : A('wetland', ['dodam']); } return null;
  };
  const regAt = (r) => {
    if (r === 'gn') return gnAt(); const o = old[r]; if (o) { const [told, f1, a, p1, ag, f2, b, p2, ok2, gd] = o; if (!F(told)) return A(HOME[r].lab, [npcOf[r]]); if (!F(f1 + '_restored')) { const L = not(r === 'sj' ? a.filter((k) => !F('seen_' + k)) : a, p1); const done = r === 'sj' ? a.filter((k) => F(p1 + k)).length >= 3 : !L.length; return A(f1, done ? [ag] : L); } if (!ok2()) return A(f2, p2 ? not(b, p2) : b); return A(f2, [gd]); }
    const n = NSPEC.find((q) => q.p === r); if (!n) return null; const I = (c, z) => z.items.map((_, i) => r + c + (i + 1)).filter((k) => !F('ok_' + k)); if (!F(r + '_told')) return A(HOME[r].lab, [r + '_res']); if (!F(n.f1[0] + '_restored')) { const L = F(r + '_pz1') ? [] : I('a', n.pz1); return A(n.f1[0], L.length ? L : [r + '_agent1']); } if (!F(r + '_pz2')) return A(n.f2[0], I('b', n.pz2)); return A(n.f2[0], [r + '_lead']);
  };
  const Nav = {
    // 지금 할 일이 있는 곳. 없으면 null
    target() {
      if (!S || !Field.map) return null; const m = Field.map.id, home = far() ? HOME[S.home].town : 'town';
      if (!F('met_rival')) return A(home, ['rival_intro']); if (!F('searching')) return A(labId(), ['siyun', HOME[S.home]?.who]); if (!F('opening_done')) return A(labId(), Object.entries(OH()).filter(([s]) => !F('found_' + s)).map(([, id]) => id));
      if (window.Tutor?.on()) { const k = Tutor.STEPS.find(([q]) => !F(q))?.[0], re = k === 'tut_heal' ? /heal$/ : k === 'tut_shop' ? /(mart|shop)$/ : null; if (re) { const w = MAPS[Tutor.town()].warps.find((q) => re.test(q.to)); if (w) return A(w.to, MAPS[w.to].entities.filter((e) => e.role === 'heal' || e.role === 'shop' || /heal|shopkeeper|mart/.test(e.id)).map((e) => e.id)); } if (k === 'tut_bond') { if (DATA.encounters.some((e) => e.map === m)) return null; return A(far() ? old[S.home]?.[1] || NSPEC.find((q) => q.p === S.home)?.f1[0] : 'forest', []); } }
      if (F('opening_done') && !(far() || S.order?.length > 1 || F('protect_done'))) return gnAt();
      if (allBadges()) { if (F('nation_done')) return F('beat_fin_rival') ? null : A('jungangtap', ['fin_rival2']); const n = FIN.WIND.find(([id]) => !F('beat_' + id)); return A('saeneul', [n ? n[0] : 'fin_boss']); }
      const o = orderOf(), here = regOfMap(m); for (const r of [here, ...o]) if (o.includes(r) && !regDone(r)) { const t = regAt(r); if (t) return t; }
      return { rail: 1 };
    },
    // 다음 지도로 가는 문: 지도끼리 이은 길을 가까운 차례로 찾는다
    door(to) {
      const from = Field.map.id; if (from === to) return null; const q = [[from, null]], seen = new Set([from]); while (q.length) { const [m, w0] = q.shift(); for (const w of MAPS[m]?.warps || []) { if (seen.has(w.to) || (/^sea_/.test(w.to) && !/^sea_/.test(from))) continue; const f = w0 || w; if (w.to === to) return f; seen.add(w.to); q.push([w.to, f]); } } return undefined;
    },
    near(cells) { const p = Field.p; return cells.map(([x, y]) => [x - p.x, y - p.y]).sort((a, b) => Math.abs(a[0]) + Math.abs(a[1]) - Math.abs(b[0]) - Math.abs(b[1]))[0]; },
    // 가리킬 칸까지의 거리 [오른쪽, 아래]. 가리킬 곳이 없으면 null
    point() {
      let t = this.target(); if (!t) return null; const m = Field.map.id, here = regOfMap(m), st = HOME[here]?.st;
      let d = t.rail ? undefined : this.door(t.map); if (d === undefined) { if (!st) { const w = MAPS[m].warps[0]; return w ? this.near(w.cells) : null; } if (m === st) { const e = Field.ents.find((q) => /staff$/.test(q.id)); return e ? this.near([[e.x, e.y]]) : null; } d = this.door(st); }
      if (d) return this.near(d.cells); const E = Field.ents.filter((e) => t.ids.includes(e.id)).map((e) => [e.x, e.y]); return E.length ? this.near(E) : null;
    },
    DIR: ['동', '남동', '남', '남서', '서', '북서', '북', '북동'], a: 0,
    draw() {
      const g = $('#goal'); if (!g || !g.textContent) return; const c = g.querySelector('.cmp'); if (!c) return; let v = null; try { v = this.point(); } catch (e) { v = null; }
      if (!v) { c.hidden = true; g.removeAttribute('data-way'); return; } c.hidden = false; const n = Math.abs(v[0]) + Math.abs(v[1]), close = n <= 1, r = Math.atan2(v[1], v[0]) * 180 / Math.PI; c.classList.toggle('on', close);
      if (!close) { let k = (r + 90 - this.a) % 360; if (k > 180) k -= 360; if (k < -180) k += 360; this.a += k; c.firstChild.style.transform = `rotate(${this.a.toFixed(1)}deg)`; }
      const s = close ? '바로 앞이에요' : `${this.DIR[(Math.round(r / 45) + 8) % 8]}쪽으로 ${n}걸음`; if (g.dataset.way !== s) g.dataset.way = s;
    },
  };
  window.Nav = Nav;
  Field.goal = function () { const g = $('#goal'), t = goalText(); g.textContent = t; if (t) { g.prepend(el(`<i class="cmp" aria-hidden="true"><img src="${U('img/u_navpin.webp')}" alt=""></i>`)); Nav.draw(); } };
  setInterval(() => { if (S && Field.map && !Battle.on && !document.hidden) Nav.draw(); }, 120);
}
