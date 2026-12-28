/* ===== 스케줄 날짜를 다른 탭과 분리, 종목 가나다순 ===== */
var cmS,sday;
function exFor(parts){const my=S.myex||[],seen={},out=[],ps=parts.length?parts:Object.keys(EXD),ko=(a,b)=>a.localeCompare(b,'ko');
ps.forEach(p=>{[...(EXD[p]||[]),...my.filter(x=>x.part===p).map(x=>x.name)].sort(ko).forEach(n=>{if(!seen[n]){seen[n]=1;out.push([p,n])}})});
if(!parts.length)my.filter(x=>!x.part||!EXD[x.part]).map(x=>x.name).sort(ko).forEach(n=>{if(!seen[n]){seen[n]=1;out.push(['기타',n])}});return out}
function calHTML(kind){const isC=kind==='cycle',isS=kind==='sched';if(isS&&!sday)sday=baseDay();
if(isC){if(!cmC)cmC=baseDay().slice(0,7)}else if(isS){if(!cmS)cmS=sday.slice(0,7)}else if(lastDM!==day.slice(0,7)){lastDM=day.slice(0,7);cm=lastDM}
const ym=isC?cmC:isS?cmS:cm,y=+ym.slice(0,4),m=+ym.slice(5,7),first=new Date(y,m-1,1).getDay(),n=new Date(y,m,0).getDate(),t=baseDay(),cy=isC?cycSets():null,sel=isS?sday:isC?cdayC:day;
let cells='';for(let i=0;i<first;i++)cells+='<span></span>';
for(let d=1;d<=n;d++){const k=ym+'-'+pad(d);let cls='cc',inner='<b>'+d+'</b>';if(k===t)cls+=' td';
if(kind==='meals'){const a=dm(k);if(a.length){const kc=Math.round(sum(a,'k'));inner+=`<small class="${kc>S.goal.k+sum(dw(k),'k')?'ov':''}">${kc}</small>`}}
else if(kind==='workouts'){const a=dw(k);if(a.length)inner+='<span class="dots">'+[...new Set(a.flatMap(x=>{const t=wt(x);return t.length?t:(x.g||[]).includes('PT')?['웨이트']:[]}))].slice(0,4).map(x=>`<i style="background:${wcol(x)}"></i>`).join('')+'</span>'}
else if(isS){const a=lessonsOn(k);if(a.length)inner+='<span class="dots">'+a.slice(0,3).map(l=>`<i style="background:${wcol(l.kind)}"></i>`).join('')+'</span>'}
else if(cy.p.has(k))cls+=' pr';else if(cy.f.has(k))cls+=' pd';else if(cy.o.has(k))cls+=' og';else if(cy.w.has(k))cls+=' fw';
if(k===sel)cls+=' sel';
cells+=`<button class="${cls}" data-a="${isC?'cycday':isS?'sday':'cday'}" data-d="${k}">${inner}</button>`}
const pa=isC?'cprev2':isS?'cprevS':'cprev',na=isC?'cnext2':isS?'cnextS':'cnext',
nav=`<div class="cn"><button data-a="${pa}" aria-label="이전 달">‹</button><b>${y}년 ${m}월</b><button data-a="${na}" aria-label="다음 달">›</button><button class="tdy" data-a="ctoday" data-k="${kind}">오늘</button></div>`,
lg=kind==='workouts'?'<div class="lgd">'+['웨이트','유산소','요가','필라테스','기타'].map(x=>`<span><i style="background:${wcol(x)}">\
</i>${x}</span>`).join('')+'</div>':kind==='meals'?'<div class="lgd"><span>숫자는 그날 섭취 kcal</span>\
</div>':isS?'<div class="lgd">'+[[ptKinds().join('·'),ptKinds()[0]],['요가','요가'],['필라테스','필라테스'],['기타','기타']].map(([t,k])=>`<span>\
<i style="background:${wcol(k)}"></i>${t}</span>`).join('')+'</div>':'<div class="lgd"><span>\
<i style="background:color-mix(in srgb,#F7799F 45%,transparent)"></i>생리</span><span><i style="border:1.5px dashed #F7799F"></i>생리 예정</span><span>\
<i style="background:color-mix(in srgb,#8FA8FF 55%,transparent)"></i>배란 예상</span><span>\
<i style="background:color-mix(in srgb,#8FA8FF 20%,transparent)"></i>가임기 추정</span></div>';
return nav+(kind==='workouts'?wgBox():'')+'<div class="cw">'+'일월화수목금토'.split('').map(x=>`<span>${x}</span>`).join('')+'</div><div class="cg">'+cells+'</div>'+lg}
/* ===== 생리 달력 날짜 선택, 오늘 버튼, + 버튼 스크롤 숨김 ===== */
var cdayC='',cycAll=false;
function cycSel(){if(!cdayC)return'';const en=S.cend||{},st=[...S.cycle].sort().find(x=>cdayC>=x&&cdayC<=(en[x]||addDays(x,4)));
const btn=st?`<button class="cp" data-a="cedit" data-s="${st}">수정</button>`:`<button class="cp" data-a="cycnew" data-d="${cdayC}">생리 시작일로 기록</button>`;
return`<div class="row" style="margin-top:10px"><span class="n"><b>${md(cdayC)}</b><small>${st?md(st)+' 시작 기록에 포함돼요':'기록 없음'}</small></span>${isRO()?'':btn}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,d=b.dataset;
if(a==='ctoday'){const t=baseDay();if(d.k==='sched'){sday=t;cmS=t.slice(0,7)}else if(d.k==='cycle'){cdayC=t;cmC=t.slice(0,7)}else{day=t;cm=lastDM=t.slice(0,7)}render()}
if(a==='cycday'){cdayC=d.d;render()}
if(a==='cycmore'){cycAll=!cycAll;render()}
if(a==='cycnew'){sheet('cycle');$('#f_d').value=d.d}
if(a==='pick'&&d.k==='cycle'&&cdayC&&$('#f_d'))$('#f_d').value=cdayC});
(function(){let y=scrollY;addEventListener('scroll',()=>{const f=$('.fab'),c=scrollY;if(!f)return;if(c>y+6&&c>80)f.classList.add('hide');else if(c<y-6||c<=80)f.classList.remove('hide');y=c},{passive:true})})();

/* ===== 드롭세트, 유산소 첫 줄 자동 표시 ===== */
const isWu=s=>s.dn===-1,SKN={'-1':'워밍업','-2':'실패'};
const sTxt=s=>(s.w!=null?+s.w+'kg':'')+(s.w!=null&&s.r!=null?' × ':'')+(s.r!=null?s.r+'회':'');
function setRows(wid,ex){const rows=[],ok=q=>String(q.w).trim()||String(q.r).trim();ex.forEach(e=>e.sets.forEach((s,j)=>{
rows.push({workout_id:wid,user_id:OID(),exercise:e.n,set_no:j+1,drop_no:s.t==='w'?-1:s.t==='f'?-2:0,weight_kg:parseFloat(s.w)||null,
reps:parseInt(s.r)||null,note:j===0&&e.cue?e.cue:null});(s.t==='w'?[]:s.d||[]).filter(ok).forEach((q,k)=>rows.push({workout_id:wid,
user_id:OID(),exercise:e.n,set_no:j+1,drop_no:k+1,weight_kg:parseFloat(q.w)||null,reps:parseInt(q.r)||null}))}));return rows}
document.addEventListener('input',e=>{const t=e.target,d=t.dataset||{};if(d.cue!=null&&wd.ex[+d.cue])wd.ex[+d.cue].cue=t.value;if(d.df&&wd.ex[+d.i]){const q=(wd.ex[+d.i].sets[+d.j].d||[])[+d.k];if(q)q[d.df]=t.value}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){const a=b.dataset.a,d=b.dataset;
if(a==='skind'){const s=wd.ex[+d.i].sets[+d.j];s.t=s.t==='w'?'f':s.t==='f'?'':'w';if(!s.t)delete s.t;if(s.t==='w')s.d=[];drawSets()}
if(a==='addcue'){wd.ex[+d.i].cue='';drawSets();const t=document.querySelector('[data-cue="'+d.i+'"]');t&&t.focus();return}
if(a==='adddrop'){const s=wd.ex[+d.i].sets[+d.j];(s.d=s.d||[]).push({w:'',r:s.r});drawSets()}
if(a==='rmdrop'){wd.ex[+d.i].sets[+d.j].d.splice(+d.k,1);drawSets()}}
if(e.target.closest('[data-g="wy"] .chip'))setTimeout(()=>{const w=$('#cdwrap');if(w&&!w.hidden){if(!wd.cd.length)drawCd();const r=w.querySelector('.cdr');if(r)r.scrollIntoView({block:'center',behavior:'smooth'})}},50)});

/* ===== 지난 중량 힌트 ===== */
function lastHint(n){const ref=wd.d||day,w=S.workouts.filter(x=>x.d<ref&&x.id!==wd.id&&(x.sets||[]).some(q=>q.n===n)).sort((a,b)=>a.d<b.d?1:-1)[0];if(!w)return'';
const L=[];w.sets.filter(q=>q.n===n&&!isWu(q)).forEach(q=>{const t=sTxt(q);if(q.dn>0&&L.length)L[L.length-1]+=' → '+t;else L.push(t)});const cu=(w.sets.find(q=>q.n===n&&q.c)||{}).c;return`<div class="hint">지난번 ${md(w.d)}: ${esc(L.join(', '))}</div>${cu?`<div class="hint">지난 큐잉: ${esc(cu)}</div>`:''}`}


/* ===== 운동 기록 간편 입력: 자주 하는 종목 버튼, 세트 − + 버튼, 분류 칸 접기 ===== */
/* 많이 한 종목 순서(같으면 최근에 한 순서)로 8개, 기록이 적으면 기본 종목으로 채워요 */
function partOf(n){let p=Object.keys(EXD).find(k=>EXD[k].includes(n));if(p)return p;const m=(S.myex||[]).find(x=>x.name===n);if(m&&m.part)return m.part;const w=(S.workouts||[]).find(x=>(x.b||[]).length===1&&(x.sets||[]).some(s=>s.n===n));return w?w.b[0]:''}
function freqEx(ps){ps=ps||[];const c={},la={};(S.workouts||[]).forEach(w=>{const seen={};(w.sets||[]).forEach(s=>{if(!seen[s.n]){seen[s.n]=1;c[s.n]=(c[s.n]||0)+1;if(!la[s.n]||w.d>la[s.n])la[s.n]=w.d}})});
const r=Object.keys(c).filter(n=>!ps.length||ps.includes(partOf(n))).sort((a,b)=>c[b]-c[a]||(la[a]<la[b]?1:-1)).slice(0,8);
const add=n=>{if(r.length<8&&!r.includes(n))r.push(n)};
ps.forEach(p=>{(S.myex||[]).filter(x=>x.part===p).forEach(x=>add(x.name));(EXD[p]||[]).forEach(add)});return r}
function drawQex(){const e=$('#exq');if(!e)return;const on=new Set(wd.ex.map(x=>x.n));e.innerHTML=!gv('wb').length?'':freqEx(gv('wb')).map(n=>`<button type="button" class="chip${on.has(n)?' on':''}" data-a="qex" data-n="${esc(n)}">${esc(n)}</button>`).join('')}
/* 지난번에 한 마지막 세트 값(kg·회)을 첫 세트에 미리 넣어 줘요 */
function lastSetOf(n){const w=(S.workouts||[]).filter(x=>x.id!==wd.id&&(x.sets||[]).some(q=>q.n===n&&q.dn<=0&&!isWu(q))).sort((a,b)=>a.d<b.d?1:-1)[0];if(!w)return{w:'',r:''};const L=w.sets.filter(q=>q.n===n&&q.dn<=0&&!isWu(q)).pop();return{w:L.w==null?'':String(L.w),r:L.r==null?'':String(L.r)}}
function wSum(){const e=$('#wsum');if(e)e.textContent=gv('wg').join(' · ')}
function addEx(n){if(!n)return;if(wd.ex.some(x=>x.n===n))return toast('이미 추가한 종목이에요');
wd.ex.push({n,sets:[lastSetOf(n)]});
const my=(S.myex||[]).find(x=>x.name===n),part=Object.keys(EXD).find(p=>EXD[p].includes(n))||(my&&my.part),on=(g,v)=>{const c=document.querySelector(`[data-g="${g}"] .chip[data-v="${v}"]`);if(c)c.classList.add('on')};
if(part)on('wb',part);if(!gv('wy').length)on('wy','웨이트');
drawSets();drawQex();refreshEx();wSum();kTot()}
document.addEventListener('click',e=>{const q=e.target.closest('[data-a="qex"]');if(q)return void addEx(q.dataset.n);
const b=e.target.closest('[data-a="stp"]');if(b){const r=wd.ex[+b.dataset.i]&&wd.ex[+b.dataset.i].sets[+b.dataset.j],f=b.dataset.f;if(!r)return;const cur=parseFloat(String(r[f]).replace(',','.')),v=Math.max(0,Math.round(((isNaN(cur)?0:cur)+(+b.dataset.s))*10)/10);r[f]=String(v);const i=b.parentNode.querySelector('input');if(i)i.value=r[f];return}
if(e.target.closest('[data-g="wg"] .chip,[data-g="wy"] .chip,[data-g="wb"] .chip')){wSum();drawQex()}});

/* ===== 운동 이름 자동 만들기: PT는 'PT 12회차', 그 외는 '웨이트 · 하체' (저장하지 않고 보여줄 때 계산해요) ===== */
function ptOn(d){return(S.lessons||[]).filter(l=>l.d===d&&l.kind==='PT'&&l.status!=='cancelled').sort((a,b)=>a.h*60+a.m-(b.h*60+b.m))[0]||null}
function wName(x){if((x.g||[]).includes('PT')){const l=ptOn(x.d);return l&&l.no?`PT ${l.no}회차`:'PT'}
const b=(x.b||[]).filter(p=>p!=='유산소'&&p!=='필라테스'),h=wt(x).join(' · ')||'운동';return b.length?h+' · '+b.join('·'):h}
/* 지금이 PT 수업 시간대(수업 1시간 전~끝난 뒤 3시간)이거나 지난 날짜에 PT가 있었으면 그 수업을 돌려줘요 */
function autoPT(){const l=ptOn(day);if(!l)return null;if(day<baseDay())return l;if(day>baseDay())return null;const n=sp(new Date().toISOString()),t=n.h*60+n.m,s=l.h*60+l.m;return t>=s-60&&t<=s+240?l:null}
/* 수업 일정 종류 → 운동 종류. 그날(오늘이면 수업 1시간 전~끝난 뒤 4시간) 수업이 있으면 자동으로 골라 줘요 */
const LK={PT:'웨이트',OT:'웨이트','요가':'요가','필라테스':'필라테스','기타':'기타'};
function autoLs(){const a=lessonsOn(day);if(day<baseDay())return a;if(day>baseDay())return[];const n=sp(new Date().toISOString()),t=n.h*60+n.m;return a.filter(l=>t>=l.h*60+l.m-60&&t<=l.h*60+l.m+240)}
/* ===== 종목별 증량 단위: 직접 바꾼 값 > 내 기록에서 실제로 올리고 내린 간격 > 기구별 기본값 ===== */
/* 3.5·7은 핀 머신(한 칸 7kg, 반 칸 3.5kg), 1·2는 덤벨이에요 */
const STEPS=[1,2,2.5,3.5,5,7,10];
const stepKey=()=>'wstep2_'+OID();
function stepMap(){try{const o=JSON.parse(localStorage.getItem(stepKey())||'{}'),r={};Object.keys(o).forEach(k=>r[xRen(k)]=o[k]);return r}catch(e){return{}}}
/* 최근 8번의 기록에서 세트 사이 무게 간격을 모아, 3분의 1 넘게 쓴 간격 중 가장 작은 것을 골라요(드롭세트 제외, 10kg 넘는 간격은 10kg) */
function stepLog(n){const c={};let t=0;(S.workouts||[]).filter(x=>(x.sets||[]).some(s=>s.n===n&&+s.w>0)).sort((a,b)=>a.d<b.d?1:-1).slice(0,8).forEach(x=>{
const w=x.sets.filter(s=>s.n===n&&+s.w>0&&!(s.dn>0)).sort((a,b)=>(a.no||0)-(b.no||0)).map(s=>+s.w);
w.forEach((v,i)=>{const g=i?Math.min(10,Math.abs(v-w[i-1])):0;if(!g)return;const k=STEPS.reduce((a,s)=>Math.abs(s-g)<Math.abs(a-g)?s:a);c[k]=(c[k]||0)+1;t++})});
return STEPS.find(s=>c[s]>t/3)||0}
function stepFor(n){const m=stepMap();if(m[n])return+m[n];const k=stepLog(n);if(k)return k;
const p=partOf(n),q=((xInfo(n)||{}).e||'').split('/')[0];if(q==='덤벨')return 1;if(q==='바벨')return p==='하체'?10:p==='팔'||p==='어깨'?2.5:5;if(q)return q==='머신(원판)'&&p==='하체'?5:2.5;
return p==='하체'?5:p==='어깨'||p==='팔'||p==='복근'?1:2.5}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a="stpk"]');if(!b)return;const x=wd.ex[+b.dataset.i];if(!x)return;const m=stepMap(),i=STEPS.indexOf(stepFor(x.n));m[x.n]=STEPS[(i+1)%STEPS.length];try{localStorage.setItem(stepKey(),JSON.stringify(m))}catch(e){}drawSets()});

/* ===== 최고 기록(PR) 알림: 저장한 운동이 이전 기록보다 무겁거나 추정 1RM이 높으면 알려 줘요 ===== */
function prCheck(nw){const N=v=>+v>0?+v:0,best=(L,n)=>{let w=0,r=0;L.forEach(x=>(x.sets||[]).forEach(s=>{if(s.n!==n||s.dn>0||isWu(s)||!N(s.w)||!N(s.r))return;w=Math.max(w,N(s.w));r=Math.max(r,N(s.w)*(1+N(s.r)/30))}));return{w,r}},old=(S.workouts||[]).filter(x=>x.id!==nw.id),out=[];
[...new Set((nw.sets||[]).map(s=>s.n))].forEach(n=>{const a=best([nw],n),b=best(old,n);if(!b.w||!a.w)return;
if(a.w>b.w)out.push(`${n} 최고 중량 ${a.w}kg (이전 ${b.w}kg)`);else if(a.r>b.r*1.005)out.push(`${n} 추정 1RM ${Math.round(a.r*10)/10}kg (이전 ${Math.round(b.r*10)/10}kg)`)});
if(!out.length)return;setTimeout(()=>{const e=document.createElement('div');e.className='toast pr';e.innerHTML='<b>🏆 최고 기록!</b>'+out.slice(0,3).map(t=>'<div>'+esc(t)+'</div>').join('');document.body.appendChild(e);setTimeout(()=>e.remove(),5200)},1900)}
