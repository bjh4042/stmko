// 철(계절): 철새와 꽃·열매 생태몬은 제철에만 들에 나온다(사용자 12-25 확정). 고장의 철로 정하고, 연구소 쉼터에서 바꿔 볼 수 있다.
const SEASON = { 봄: [3, 4, 5], 여름: [6, 7, 8], 가을: [9, 10, 11], 겨울: [12, 1, 2] };
const WHEN = { 재두루미: '겨울', 큰고니: '겨울', 떼까마귀: '가을 겨울', 독수리: '겨울', 팔색조: '봄 여름', 매미: '여름', 진달래: '봄', 민들레: '봄', 두루미: '겨울', 제비: '봄 여름', 흑두루미: '가을 겨울', 무궁화: '여름', 연꽃: '여름', 가는동자꽃: '여름', 참외: '여름', 감: '가을', 억새: '가을', 유자: '가을 겨울', 동백나무: '겨울 봄', 참수리: '겨울', 붉은배새매: '봄 여름', 대흥란: '여름' };
// 철은 달력이 아니라 고장마다 정해져 있다(사용자 12-31 14:02). 비와 눈은 전처럼 실제 날씨를 따른다. 연구소 쉼터에서 바꾸면(S.season) 온 나라가 그 철이 된다
const REGSEA = { 봄: 'incheon ganghwa baengnyeong seoul hangang namsan suwon yeoju gwangneung jeju daejeong gotjawal sea_w sea_j', 여름: 'town forest wetland field cave coast busan eulsuk igidae ulsan daesup bangudae sea_s', 가을: 'jeonju mangyeong maisan gwangju sinan jirisan daegu palgong geumho gyeongju cheomseong gampo dokdo sea_e', 겨울: 'gangneung odae seorak daejeon jangtae gapcheon sejong janggun geumgang yesan sinduri buyeo chungju jungangtap saeneul' };
const MAPSEA = {}; for (const k in REGSEA) for (const m of REGSEA[k].split(' ')) MAPSEA[m] = k;
const INSEA = { cn: '겨울', cb: '겨울', jb: '가을', jn: '가을', jj: '봄', ic: '봄', se: '봄', gg: '봄', gw: '겨울', b: '여름', u: '여름', g: '가을', d: '가을', j: '겨울', s: '겨울' }; // 집 안(in_고장+건물)은 그 고장의 철
const regSeason = (id) => MAPSEA[id] || INSEA[/^in_(cn|cb|jb|jn|jj|ic|se|gg|gw|[bugdjs])(?:station|lab|mart|heal)$/.exec(id || '')?.[1]] || '여름', seasonNow = (id = window.Field?.map?.id) => S?.season || regSeason(id);
window.seasonOK = (l, id) => !WHEN[l.family] || WHEN[l.family].split(' ').includes(seasonNow(id));
window.seasonLine = (f) => (WHEN[f] ? `<p><b>만나는 철</b> ${WHEN[f].split(' ').join(' ').replace('가을 겨울', '가을과 겨울').replace('겨울 봄', '겨울과 봄').replace('봄 여름', '봄과 여름')}인 고장의 들에서 만날 수 있어요. 다른 철인 고장에서는 연구소 쉼터에서 철을 바꿔 보세요.</p>` : '');

// 강원은 겨울 눈 고장(사용자 12-31 15:41). 겨울이면 눈 테마(sn), 쉼터에서 다른 철로 바꾸면 여름 바다 테마(gw)
if (window.THM) for (const m of ['gangneung', 'odae', 'seorak']) Object.defineProperty(THM, m, { configurable: true, enumerable: true, get: () => (seasonNow(m) === '겨울' ? 'sn' : 'gw') });

// 철마다 바뀌는 바닥과 나무(12-31 10:15). 눈은 겨울에 실제로(또는 쉼터에서 고른) 눈이 올 때 쌓인다. 바닥 그림은 seasonmap.py, 나무는 treecut.py
const SEAMAP = new Set(["gangneung", "odae", "seorak", "baengnyeong", "bangudae", "busan", "buyeo", "cheomseong", "chungju", "coast", "daegu", "daejeon", "daejeong", "daesup", "eulsuk", "field", "forest", "gampo", "ganghwa", "gapcheon", "geumgang", "geumho", "gotjawal", "gwangju", "gwangneung", "gyeongju", "hangang", "igidae", "incheon", "janggun", "jangtae", "jeju", "jeonju", "jirisan", "jungangtap", "maisan", "mangyeong", "namsan", "palgong", "saeneul", "sea_e", "sea_j", "sea_s", "sea_w", "sejong", "seoul", "sinan", "sinduri", "suwon", "town", "ulsan", "wetland", "yeoju", "yesan"]), STAG = { 봄: 'sp', 여름: 'su', 가을: 'au', 겨울: 'wi' };
const snowy = (id) => seasonNow(id) === '겨울' && !!id && Sky.outdoor(id) && Sky.now(id).k === 'snow';
window.groundTag = (id) => { if (!SEAMAP.has(id)) return ''; const t = snowy(id) ? 'sn' : STAG[seasonNow(id)]; return t === 'su' && id !== 'town' ? '' : '_' + t; };
const KINDT = { zelkova_cn: 'apple', zelkova_dg: 'apple', zelkova_cb: 'apple', zelkova_dj: 'meta', zelkova_se: 'ginkgo', zelkova_bs: 0, zelkova_jj: 0, zelkova_us: 0 }, HAS_SP = new Set(['zelkova', 'zelkova_gg', 'zelkova_ic', 'zelkova_jb', 'zelkova_sj', 'zelkova_dj', 'zelkova_se', 'willow']);
window.treeArt = (n, id) => {
  const b = TH('o_', n), se = seasonNow(id), sn = snowy(id) || window.THM?.[id] === 'sn';
  if (n === 'cherry') return se === '봄' ? 'cherry' : se === '겨울' ? (sn ? 'snow_cherry' : 'cherry_wi') : 'cherry_' + STAG[se];
  if (n === 'camellia' || n === 'bamboo' || n === 'bush') return sn ? 'snow_' + n : b; if (n === 'redpine' || n === 'fir') return sn ? n + '_sn' : b; if (n === 'reed') return se === '가을' || se === '겨울' ? 'reed_au' : b;
  if (n !== 'zelkova' && n !== 'willow') return b; const k = n === 'willow' ? 'willow' : KINDT[b] ?? 'zelkova'; if (k === 0) return sn ? 'snow_' + b : b;
  if (se === '겨울') return (sn ? 'snow_' : 'bare_') + k; if (se === '가을') return b === 'zelkova_se' ? b : b + '_au'; if (b === 'zelkova_se') return b + (se === '봄' ? '_sp' : '_su'); return se === '봄' && HAS_SP.has(b) ? b + '_sp' : b;
};
window.snowArt = (n, id) => ((snowy(id) || window.THM?.[id] === 'sn') && ['seonang', 'jangm', 'jangf'].includes(n) ? n + '_sn' : n === 'seonang' && STAG[seasonNow(id)] in { au: 1, wi: 1 } ? n + '_' + STAG[seasonNow(id)] : TH('o_', n));
// 겨루기 배경도 그 고장의 철로(seasonbg.py). 쉼터에서 철을 바꾸면 원래(여름) 그림
window.bgName = (id) => { const se = MAPSEA[id]; return se && se !== '여름' && seasonNow(id) === se ? `${id}_${STAG[se]}` : id; };
