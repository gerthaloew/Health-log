/* ===== 운동 분할(루틴) · 오늘 운동 추천 · 수업 일지 쓰기 =====
   분할은 '날'의 순서예요 (예: 가슴·이두 → 등 → 어깨·삼두 → 하체). 요일에 묶지 않고,
   마지막으로 한 날의 다음 차례를 추천해요. 쉬거나 밀려도 순서가 어긋나지 않아요. */
const RT_TAGS=['가슴','등','어깨','하체','이두','삼두','복근'],
RT_PRE=[
['2분할 · 상체 / 하체',[['가슴','등','어깨','이두','삼두'],['하체','복근']]],
['3분할 · 푸시 / 풀 / 레그',[['가슴','어깨','삼두'],['등','이두'],['하체']]],
['3분할 · 어깨가슴 / 등 / 하체',[['어깨','가슴'],['등'],['하체']]],
['4분할 · 가슴이두 / 등 / 어깨삼두 / 하체',[['가슴','이두'],['등'],['어깨','삼두'],['하체']]],
['4분할 · 가슴삼두 / 등이두 / 어깨 / 하체',[['가슴','삼두'],['등','이두'],['어깨'],['하체']]],
['4분할 · 가슴 / 등 / 어깨팔 / 하체',[['가슴'],['등'],['어깨','이두','삼두'],['하체']]],
['5분할 · 가슴 / 등 / 하체 / 어깨 / 팔',[['가슴'],['등'],['하체'],['어깨'],['이두','삼두']]],
['5분할 · 가슴 / 등 / 어깨 / 팔 / 하체',[['가슴'],['등'],['어깨'],['이두','삼두'],['하체']]]],
rtLbl=t=>t.join('·'),rtPart=t=>t==='이두'||t==='삼두'?'팔':t;
let XRM=null,RTE=null,RTPre=null,RTN=null;
/* 운동 이름 → 어느 근육 부위인지 (기본 목록 + 내가 만든 운동) */
function rtTagOf(n){if(!XRM){XRM={};XR.forEach(r=>XRM[r.n]=r)}const r=XRM[n];if(r){if(r.p==='팔')return r.s==='이두'||r.s==='삼두'?r.s:'';if(r.p==='복근')return'복근';return r.p}
const m=(S.myex||[]).find(x=>x.name===n);return m&&m.part&&m.part!=='팔'?(m.part==='복근'?'복근':m.part):''}
/* 한 번의 운동에서 한 부위들 (세트가 2개 이상인 부위만) */
function rtDone(w){const c={};(w.sets||[]).forEach(s=>{if(s.dn<0)return;const t=rtTagOf(s.n);if(t)c[t]=(c[t]||0)+1});let t=Object.keys(c).filter(k=>c[k]>=2);
if(!t.length)t=[].concat(...(w.b||[]).map(p=>p==='팔'?['이두','삼두']:[p]));return t}
/* 마지막으로 한 날 찾기: 분할의 어느 날과 가장 비슷한지 */
function rtMatch(days,t){let b=-1,bs=0;days.forEach((d,i)=>{const u=new Set([...d.t,...t]),n=d.t.filter(x=>t.includes(x)).length,s=n/u.size;if(s>bs+1e-9){bs=s;b=i}});return bs>=.5?b:-1}
function rtState(){const r=S.rt;if(!r||!(r.days||[]).length)return null;const days=r.days,ws=(S.workouts||[]).filter(w=>(w.sets||[]).length||(w.b||[]).length).sort((a,b)=>b.d.localeCompare(a.d)||(b.ts||0)-(a.ts||0));
let last=-1,lw=null;for(const w of ws){const i=rtMatch(days,rtDone(w));if(i>=0){last=i;lw=w;break}}
const today=baseDay(),doneToday=lw&&lw.d===today,next=last<0?0:(last+1)%days.length;
return{days,last,lw,next,doneToday,ago:lw?diff(lw.d,today):null,cur:doneToday?last:next}}
/* 그 날에 맞는 종목 추천: 지난번 구성 + 오랜만에 할 운동 */
function rtPick(st,i){const d=st.days[i],tg=d.t;let prev=null;for(const w of (S.workouts||[]).slice().sort((a,b)=>b.d.localeCompare(a.d))){if(w.d===baseDay()&&st.doneToday&&i===st.last)continue;if(rtMatch(st.days,rtDone(w))===i&&(w.sets||[]).length){prev=w;break}}
const list=prev?wGroup(prev).filter(g=>tg.includes(rtTagOf(g.n))||!rtTagOf(g.n)).map(g=>({n:g.n,k:g.sets.length})):[];
const last={},cut=addDays(baseDay(),-21);(S.workouts||[]).forEach(w=>(w.sets||[]).forEach(s=>{if(!last[s.n]||w.d>last[s.n])last[s.n]=w.d}));
const have=new Set(list.map(x=>x.n)),fresh=Object.keys(last).filter(n=>tg.includes(rtTagOf(n))&&last[n]<cut&&!have.has(n)).sort((a,b)=>last[a].localeCompare(last[b])).slice(0,3);
/* 지난번 구성에 오랜만에 하는 운동을 골고루 섞기: 같은 부위 마지막 종목과 바꾸고, 자리가 없으면 덧붙임 */
const mix=list.map(x=>({...x}));fresh.forEach(n=>{const t=rtTagOf(n),idx=mix.map((x,j)=>x.fr?-1:(rtTagOf(x.n)===t?j:-1)).filter(j=>j>=0);
if(idx.length>=2)mix[idx[idx.length-1]]={n,k:3,fr:1};else mix.push({n,k:3,fr:1})});
return{prev,list,fresh,mix}}
/* 운동 탭 맨 위 카드 */
function rtCard(){if(day!==baseDay())return'';const st=rtState(),ro=isRO();
if(!st)return ro?'':`<section class="card rtc"><h3>운동 분할</h3><p class="mut" style="margin:0 0 10px;font-size:13px">${viewAs?'아직 분할이 없어요. 회원이 모르면 대신 정해 줄 수 있어요':'분할을 정해 두면 오늘 할 부위와 종목을 추천해 드려요'}</p><button type="button" class="save" data-a="rtedit">분할 정하기</button></section>`;
const d=st.days[st.cur],pk=rtPick(st,st.cur),nxt=st.days[(st.last+1+st.days.length)%st.days.length];
return`<section class="card rtc"><h3>${st.doneToday?'오늘 운동 완료':'오늘의 추천'}${ro?'':'<button type="button" class="rtl" data-a="rtedit">분할 설정</button>'}</h3>
<div class="rtd">${d.t.map(x=>`<span class="tag">${esc(x)}</span>`).join('')}<b>${esc(rtLbl(d.t))}</b></div>
<p class="mut" style="margin:6px 0 0;font-size:13px">${st.lw?`지난운동: ${esc(rtLbl(st.days[st.last].t))} (${st.ago===0?'오늘':st.ago+'일 전'}) · ${esc(S.rt.name||st.days.length+'분할')} ${st.cur+1}/${st.days.length}`:'아직 기록이 없어서 첫 번째 날부터 시작해요'}</p>
${st.doneToday?`<p class="mut" style="margin:6px 0 0;font-size:13px">다음 차례는 \
<b>${esc(rtLbl(nxt.t))}</b>이에요</p>`:`${pk.mix.length?'<details class="fold rtf"><summary>오늘의 추천운동 보기</summary>\
<div class="rtx">'+pk.mix.map(x=>`<span class="tag${x.fr?' fr':''}">${x.fr?'✦ ':''}${esc(x.n)}</span>`).join('')+'</div>'+(pk.fresh.length?'<p \
class="mut" style="margin:6px 0 0;font-size:12px">✦ 3주 넘게 안 한 운동을 섞었어요</p>':'')+(ro?'':'<button type="button" class="save" data-a="rtstart" \
style="margin-top:12px">이 구성으로 기록 시작</button>')+'</details>':(ro?'':'<button type="button" class="save" data-a="rtstart" style="margin-top:12px">기록 시작</button>')}`}</section>`}
/* 기록 창을 부위·종목이 채워진 채로 열기 */
/* PT 일지(pt)는 운동을 트레이너가 고르니 부위만 채우고 운동은 비워요 */
function rtStart(pt){const st=rtState();if(!st){window.wPre={parts:[],ex:[],pt:!!pt};return wForm()}const i=st.cur,d=st.days[i],pk=rtPick(st,i);window.wPre={parts:[...new Set(d.t.map(rtPart))],ex:pt?[]:pk.mix.map(x=>({n:x.n,sets:Array.from({length:Math.max(1,Math.min(x.k,6))},()=>({w:'',r:''}))})),pt:!!pt};wForm()}
function wPreApply(){const p=window.wPre;window.wPre=null;if(!p)return;const on=(g,v)=>document.querySelectorAll('[data-g="'+g+'"] .chip').forEach(b=>b.classList.toggle('on',v.includes(b.dataset.v)));
on('wy',['웨이트']);on('wb',p.parts);if(p.pt)on('wg',['PT']);$('#wpart').hidden=false;if(!wd.ex.length)wd.ex=p.ex;if(!wd.main.length)wd.main=wd.ex.map(e=>e.n)}
/* 분할 설정 시트 */
function rtForm(){if(!RTE)RTE=JSON.parse(JSON.stringify((S.rt&&S.rt.days)||[]));if(RTN==null&&RTE.length>=2&&RTE.length<=5)RTN=RTE.length;
const rows=RTE.map((d,i)=>`<div class="rte"><div class="rth"><b>${i+1}번째 날</b><span><button type="button" class="x" data-a="rtup" data-i="${i}" aria-label="위로">↑</button><button type="button" class="x" data-a="rtdn" data-i="${i}" aria-label="아래로">↓</button><button type="button" class="x" data-a="rtdel" data-i="${i}" aria-label="삭제">×</button></span></div>${chips('rt'+i,RT_TAGS,d.t,1)}</div>`).join('');
$('#sp').innerHTML=`<h2>운동 분할 설정</h2>\
<p class="mut" style="font-size:13px;margin:0 0 8px">먼저 몇 분할인지 고르고, 구성을 고르거나 직접 만들어요. 위에서부터 차례대로 돌아가고, 마지막으로 한 날의 다음 차례를 추천해요.</p>\
<label>몇 분할로 할까요?</label>\
<div class="rtp rtn">${[2,3,4,5].map(n=>`<button type="button" class="chip${RTN===n?' on':''}" data-a="rtn" data-i="${n}">${n}분할</button>`).join('')}</div>${RTN?`<label>${RTN}분할 구성 고르기</label>\
<div class="rtp">${RT_PRE.map((p,i)=>[p,i]).filter(x=>x[0][1].length===RTN).map(x=>`<button type="button" class="chip${RTPre===x[1]?' on':''}" \
data-a="rtpre" data-i="${x[1]}">${esc(x[0][0].split(' · ')[1])}</button>`).join('')}</div>`:''}<label>날 구성 <small class="mut">한 날에 할 부위를 모두 골라요</small>\
</label>${rows||'<p class="empty">위에서 분할을 고르거나 아래 버튼으로 날을 추가해 주세요.</p>'}<button type="button" class="cp" data-a="rtadd">+ 날 추가</button><button \
type="button" class="save" data-a="rtsave" style="margin-top:14px">저장</button>${S.rt?'<button type="button" class="save" data-a="rtoff" \
style="margin-top:8px;background:var(--pt);color:var(--pine)">분할 해제</button>':''}`;$('#sh').hidden=false}
function rtRead(){RTE=RTE.map((d,i)=>({t:RT_TAGS.filter(x=>gv('rt'+i).includes(x))}))}
async function loadRoutine(){const uid=viewAs?viewAs.id:me.id;try{const r=await sb.from('user_routines').select('*').eq('user_id',uid).maybeSingle();S.rt=r.data||null}catch(e){S.rt=null}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i;
if(a==='rtedit'){RTE=null;RTPre=null;RTN=null;return rtForm()}
if(a==='rtn'){rtRead();RTN=i;RTPre=null;return rtForm()}
if(a==='rtpre'){RTPre=i;RTE=RT_PRE[i][1].map(t=>({t:[...t]}));return rtForm()}
if(a==='rtadd'){rtRead();RTE.push({t:[]});return rtForm()}
if(a==='rtdel'){rtRead();RTE.splice(i,1);return rtForm()}
if(a==='rtup'||a==='rtdn'){rtRead();const j=a==='rtup'?i-1:i+1;if(j>=0&&j<RTE.length){[RTE[i],RTE[j]]=[RTE[j],RTE[i]]}return rtForm()}
if(a==='rtsave'){rtRead();const days=RTE.filter(d=>d.t.length);if(!days.length)return toast('날을 하나 이상 만들어 주세요');const name=RTPre!=null?RT_PRE[RTPre][0].split(' · ')[0]:days.length+'분할',row={user_id:OID(),name,days,updated_at:new Date().toISOString()};
try{const r=await sb.from('user_routines').upsert(row,{onConflict:'user_id'});if(r.error)throw r.error;S.rt=row;RTE=null;RTPre=null;RTN=null;closeS();render();toast('분할을 저장했어요')}catch(er){toast('저장하지 못했어요. 잠시 뒤 다시 해 주세요')}return}
if(a==='rtoff'){try{const r=await sb.from('user_routines').delete().eq('user_id',OID());if(r.error)throw r.error;S.rt=null;RTE=null;closeS();render();toast('분할을 해제했어요')}catch(er){toast('해제하지 못했어요')}return}
if(a==='rtstart')return rtStart(false);
if(a==='wlog')return rtStart(true)});
