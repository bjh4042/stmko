// 사건 음악: 행동대원과 말할 때 'event', 이기고 고장이 되살아나는 장면에 'restore', 끝나면 그 자리 음악으로
{ const back = () => { if (!Battle.on) Sound.music(musicOf(Field.map?.id)); };
  const d0 = duel; duel = async function (id, o) { const r = await d0(id, o); if (r === 'win' && /agent/.test(id)) Sound.music('restore'); return r; };
  for (const k of ['agent1', 'b_agent1', 'u_agent1', 'g_agent1', 'd_agent1']) { const f = Story[k]; if (!f) continue; Story[k] = async function (e) { Sound.music('event'); try { return await f.call(this, e); } finally { back(); } }; }
  const p0 = Story.puzzle; Story.puzzle = async function (id) { try { return await p0.call(this, id); } finally { if (Sound.name === 'restore') back(); } }; }
