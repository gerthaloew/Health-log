/* ===== 생리주기 안내: 평균 주기로 지금 어느 시기인지 계산해서 운동·식단 안내 문구를 보여 줘요 ===== */
function cycPhaseFor(s0,en,d){const s=[...s0].sort();if(!s.length||!d)return null;let avg=28;if(s.length>1){const t=[];for(let i=1;i<s.length;i++)t.push(diff(s[i-1],s[i]));avg=Math.round(t.reduce((a,b)=>a+b)/t.length)}
const st=s.filter(x=>x<=d).pop();if(!st)return null;
const e=en[st]||addDays(st,4);if(d<=e)return{k:'mens',n:diff(st,d)+1};
const L=Math.min(45,Math.max(21,avg)),n=diff(st,d),ov=L-14;
if(n>=L+14)return null;if(n>=L)return{k:'late',n:n-L+1};
if(n>=L-7)return{k:'pms',n:L-n};if(n>=ov+2)return{k:'lut'};if(n>=ov-3)return{k:'ovu'};return{k:'fol'}}
const cycPhase=d=>cycPhaseFor(S.cycle,S.cend||{},d);
/* 트레이너 화면: 회원별 작은 표시(생리 중, PMS, 예정일 지남) */
let CYB={};
function cycBadges(rows,members,today){const g={},o={};rows.forEach(r=>{(g[r.user_id]=g[r.user_id]||{s:[],e:{}}).s.push(r.start_date);if(r.end_date)g[r.user_id].e[r.start_date]=r.end_date});
(members||[]).forEach(m=>{if(m.gender==='male'||!g[m.id])return;const p=cycPhaseFor(g[m.id].s,g[m.id].e,today);if(p&&p.k==='mens')o[m.id]='생리 '+p.n+'일차';else if(p&&p.k==='pms')o[m.id]='PMS';else if(p&&p.k==='late')o[m.id]='예정일 지남'});return o}
const cyb=id=>CYB[id]?`<em class="cyb">${esc(CYB[id])}</em>`:'';
/* 한 줄 안내(포스트잇). 앱을 열 때마다 다음 문구로 바뀌어요 */
let CYI=0;try{CYI=(+localStorage.getItem('cyi')||0)+1;localStorage.setItem('cyi',String(CYI))}catch(_){CYI=Math.floor(Math.random()*50)}
const CYG={
mens:n=>n<=2?['생리 '+n+'일차',['배 아프면 약 챙겨 먹고 무리하지 마세요','오늘은 걷기·스트레칭만 해도 충분해요','따뜻한 물이랑 철분 든 음식을 챙겨 보세요']]:['생리 '+n+'일차',['컨디션에 맞춰 강도를 낮춰도 괜찮아요','어지럽거나 아프면 쉬어 가요','수분이랑 철분 든 음식을 챙겨 주세요']],
fol:()=>['몸이 가벼운 시기',['에너지가 오르는 때예요, 중량 도전하기 좋아요','단백질 챙기면서 운동량을 늘려 봐요','새로운 운동을 시도하기 좋은 시기예요']],
ovu:()=>['컨디션 좋은 시기',['힘이 잘 나는 때예요, 대신 자세에 집중해요','무거운 중량은 자세부터 천천히 해요','관절이 느슨할 수 있어서 점프 동작은 조심해요']],
lut:()=>['쉽게 피곤한 시기',['쉽게 피곤할 수 있어요, 잠을 충분히 자요','나른해도 정상이에요, 루틴만 유지해요','컨디션 따라 운동량을 조금 줄여도 괜찮아요']],
pms:n=>['PMS 기간 · 예정 '+(n<=1?'내일':n+'일 전'),['식욕이 늘 수 있어요, 자책하지 말아요','단 게 당기면 과일·요거트·견과류를 드셔 보세요','짠 음식과 카페인을 줄이면 붓기에 도움이 돼요','체중은 수분 때문에 잠깐 늘 수 있어요','가벼운 걷기나 요가가 잘 맞는 시기예요']],
late:()=>['예정일이 지났어요',['주기는 며칠 달라질 수 있어요, 시작하면 기록해 주세요','한 달 넘게 없거나 평소와 다르면 병원 상담을 받아 보세요']]};
/* 트레이너가 회원 화면을 볼 때: 수업 참고용 한 줄 */
const CYT={mens:n=>[n<=2?'강도를 낮추고 컨디션을 먼저 물어봐 주세요':'컨디션을 보면서 강도를 조절해 주세요'],fol:()=>['컨디션이 오르는 시기예요, 중량 도전하기 좋아요'],ovu:()=>['컨디션 좋은 시기예요, 관절이 느슨할 수 있어 자세를 살펴봐 주세요'],lut:()=>['쉽게 피곤한 시기예요, 운동량을 조금 조절해도 좋아요'],pms:()=>['붓기·예민함이 있을 수 있어요, 컨디션을 살펴봐 주세요'],late:()=>['주기가 달라질 수 있어요, 컨디션을 물어봐 주세요']};
function cycTip(d){if(hideCyc()||!d)return'';const p=cycPhase(d);if(!p)return'';const g=CYG[p.k](p.n);
if(viewAs)return`<div class="postit" role="note">📌 <b>회원 컨디션 참고 · ${esc(g[0])}</b> ${esc(CYT[p.k](p.n)[0])}</div>`;
return`<div class="postit" role="note">📌 <b>${esc(g[0])}</b> ${esc(g[1][CYI%g[1].length])}</div>`}
