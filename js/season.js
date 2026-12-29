// 철(계절): 철새와 꽃·열매 생태몬은 제철에만 들에 나온다(사용자 12-25 확정). 실제 달로 정하고, 연구소 쉼터에서 바꿔 볼 수 있다.
const SEASON = { 봄: [3, 4, 5], 여름: [6, 7, 8], 가을: [9, 10, 11], 겨울: [12, 1, 2] };
const WHEN = { 재두루미: '겨울', 큰고니: '겨울', 떼까마귀: '겨울', 독수리: '겨울', 팔색조: '여름', 매미: '여름', 진달래: '봄', 민들레: '봄', 무궁화: '여름', 연꽃: '여름', 가는동자꽃: '여름', 섬초롱꽃: '여름', 참외: '여름', 감: '가을', 억새: '가을', 유자: '가을 겨울', 동백나무: '겨울 봄', 참수리: '겨울', 붉은배새매: '여름', 대흥란: '여름' };
const seasonReal = () => { const m = new Date().getMonth() + 1; return Object.keys(SEASON).find((k) => SEASON[k].includes(m)); }, seasonNow = () => S?.season || seasonReal();
window.seasonOK = (l) => !WHEN[l.family] || WHEN[l.family].split(' ').includes(seasonNow());
window.seasonLine = (f) => (WHEN[f] ? `<p><b>만나는 철</b> ${WHEN[f].split(' ').join(' ').replace('가을 겨울', '가을과 겨울').replace('겨울 봄', '겨울과 봄')}에 들에서 만날 수 있어요. 다른 철에는 연구소 쉼터에서 철을 바꿔 보세요.</p>` : '');
