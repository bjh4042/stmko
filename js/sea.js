// 바닷길(사용자 12-30 16:11): 윤슬물길로 바닷가 고장과 제주·독도를 잇는다. 지도 자료는 pilot/tools/sea.py
// 처음 닿은 고장은 기차로 간 것처럼 열린다. 독도는 생태몬의 보금자리라 선착장 앞 물길로만 다가가고, 물결이 높은 날에는 가지 못한다.
{ const SEA = (id) => /^sea_/.test(id || ''), REG = { sea_s: 'gn', sea_j: 'jj', sea_e: 'gb', sea_w: 'ic' }; window.isSea = SEA; window.seaReg = (id) => REG[id];
  const NEAR = { coast: '통영', igidae: '부산 이기대', sinan: '신안', daejeong: '제주 대정', gampo: '경주 감포', sinduri: '태안 신두리', ganghwa: '강화', baengnyeong: '백령도', dokdo: '독도' };
  if (window.Way) {
    const at = Way.at, cs = Way.canSurf, pl = Way.places;
    // 독도: 선착장 앞 물길 말고는 물결을 타고 들어갈 수 없다
    Way.at = function (x, y, keep) { if (Field.map?.id === 'dokdo' && Field.p?.surf && !keep && Field.tile(x, y) === 'W' && !(x <= 13 && y >= 16)) return true; return at.call(this, x, y, keep); };
    Way.canSurf = function () { const id = Field.map.id; if (SEA(id) || id === 'dokdo') { if (id === 'dokdo' && !(Field.p.x === 14 && Field.p.y >= 16)) return '이 바다는 바닷새와 물속 생태몬의 보금자리다. 선착장 서쪽 물길로만 드나들자.'; return Way.SK.surf.who() ? '' : '몸집이 큰 대형 바다·민물 속성 친구와 함께 와야 해요.'; } return cs.call(this); };
    Way.places = function () { return pl.call(this).filter((q) => !SEA(q.m.id)); };
    const cf = Way.canFly; Way.canFly = function () { return SEA(Field.map.id) ? '넓은 바다 위에서는 내릴 곳이 보이지 않아요. 뭍에 닿은 뒤에 써요.' : cf.call(this); };
    Way.SK.surf.on.push('바닷가에서 물결을 타고 바다 끝까지 나아가면 다른 고장이나 섬으로 가는 바닷길이 나온다.'); }
  const wp = Field.warp; Field.warp = async function (to, x, y, face) {
    const from = this.map.id, sea = SEA(from) || SEA(to); if (!sea) return wp.call(this, to, x, y, face);
    if (to === 'dokdo' && ['heavy', 'snow'].includes(Sky.now('dokdo').k)) { await say('', '바다의 물결이 높아 독도로 갈 수 없다. 날씨가 좋아지면 다시 오자.'); return; }
    const r = SEA(from) && to !== 'dokdo' ? RGN[to] : null, first = r && !F(r + '_open') && r !== S.home, dk = to === 'dokdo' && !F('dokdo_open'), new1 = SEA(to) && !F('saw_sea');
    if (first) { setF(r + '_open'); orderOf(); } if (r && (first || !S.rest || SEA(S.rest.map))) S.rest = { map: HOME[r].st, x: 7, y: 6 }; if (dk) setF('dokdo_open'); if (new1) setF('saw_sea');
    await wp.call(this, to, x, y, face);
    if (new1) { await say('', '물결이 넓게 트였다. 여기부터는 여러 고장을 잇는 바닷길이다.'); await say('', '섬의 표지판을 읽으면 어느 쪽이 어느 고장인지 알 수 있다. 쉼터에서 쉬어 가자.'); }
    if (first) await say('', `물결을 타고 ${NEAR[to] || HOME[r].name} 바닷가에 닿았다. 기차역이 있는 마을에도 들러 보자.`);
    if (dk) await say('', '물결을 타고 독도 동도 선착장 앞에 닿았다. 선착장으로 조용히 올라가자.');
    if (!SEA(to)) save(true); };
}
