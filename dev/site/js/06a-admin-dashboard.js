/* ===== 트레이너/관리자 전체 접근, 회원 관리 대시보드, 식사 상세 ===== */
var DASH=null,dFilter='all';
function OID(){return viewAs?viewAs.id:me.id}
function mealAmt(){const q=$('#fqty'),g=$('#fg');return(typeof curFood!=='undefined'&&curFood&&q&&!q.hidden&&g&&g.value)?(+g.value+(curFood.s?'회분':'g')):null}
function setRo(){document.body.classList.toggle('ro',isRO());document.body.classList.toggle('vw',!!viewAs)}
function mkView(id){const m=(me.members||[]).concat(me.demos||[]).find(x=>x.id===id)||{};return{id,name:m.display_name||'',gender:m.gender,edit:!!m.staff_consent&&!m.is_demo}}
function seoulHour(){return +new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',hourCycle:'h23'}).format(new Date())}
function showVB(){let v=$('#vb');if(!v){v=document.createElement('div');v.id='vb';v.className='vb';document.body.appendChild(v)}
v.innerHTML=`<select id="vsel" aria-label="회원 선택">${(me.members||[]).concat(me.demos||[]).map(m=>`<option value="${m.id}" ${m.id===viewAs.id?'selected':''}>${esc(m.display_name)}</option>`).join('')}</select><span>${viewAs.edit?'회원 기록 관리 중':'열람만 가능'}</span><button class="cp" data-a="vback">회원 목록</button>`}
function mealDetailHTML(t){const a=dm(day).filter(x=>x.t===t),T=k=>Math.round(sum(a,k)*10)/10;
if(!a.length)return`<h2>${t}</h2><p class="empty">기록이 없어요.</p>`;
const can=!isRO();
return`<h2>${t}, ${a.reduce((n,x)=>n+(x.it?x.it.length:1),0)}가지</h2><div class="calc"><b>🔥 ${Math.round(sum(a,'k'))}</b> kcal<div class="mut">${macIc({c:T('c'),p:T('p'),f:T('f')})}</div></div>`+a.map(x=>mealCardHTML(x,can)).join('')}

async function qAll(build){let all=[];for(let i=0;;i++){const r=await build().range(i*1000,i*1000+999);if(r.error)return r;all=all.concat(r.data);if(r.data.length<1000)return{data:all,error:null}}}
async function _loadDashBase(){const today=baseDay(),from=addDays(today,-29),
pr=await sb.from('profiles').select('id,display_name,gender,staff_consent,staff_edit_ok,is_demo').eq('role','member'),
all=(pr.data||[]).sort((x,y)=>x.display_name<y.display_name?-1:1),ps=all.filter(x=>!x.is_demo);me.members=ps;me.demos=all.filter(x=>x.is_demo);if(me.demos.length){try{await sb.rpc('reset_demo')}catch(_){}}
const gq=await sb.from('goals').select('user_id,carb_g,protein_g,fat_g'),gm={};(Array.isArray(gq.data)?gq.data:[]).forEach(g=>gm[g.user_id]=Math.round(g.carb_g*4+g.protein_g*4+g.fat_g*9));
const[m,w,b,l,cy]=await Promise.all([
qAll(()=>sb.from('meal_logs').select('user_id,log_date,meal_type,calories').gte('log_date',from).order('log_date').order('id')),
qAll(()=>sb.from('workout_logs').select('user_id,log_date,categories').gte('log_date',from).order('log_date').order('id')),
qAll(()=>sb.from('body_logs').select('user_id,log_date').gte('log_date',from).order('log_date').order('id')),
qAll(()=>sb.from('lessons').select('*').gte('start_at',today+'T00:00:00+09:00').lte('start_at',addDays(today,14)+'T23:59:59+09:00').order('start_at').order('id')),
qAll(()=>sb.from('cycle_logs').select('user_id,start_date,end_date').order('start_date'))]);CYB=cycBadges(cy.data||[],ps,today);
const mm={};ps.forEach(p=>{mm[p.id]={p,kc:0,goal:gm[p.id]||1735,ty:new Set(),wk:0,last:'',next:null}});
(m.data||[]).forEach(r=>{const o=mm[r.user_id];if(!o)return;if(r.log_date===today){o.ty.add(r.meal_type);o.kc+=+r.calories||0}if(r.log_date>o.last)o.last=r.log_date});
(w.data||[]).forEach(r=>{const o=mm[r.user_id];if(!o)return;if(r.log_date===today){o.wk++;if(normCat(r.categories).includes('PT'))o.pt=true}if(r.log_date>o.last)o.last=r.log_date});
(b.data||[]).forEach(r=>{const o=mm[r.user_id];if(!o)return;if(r.log_date>o.last)o.last=r.log_date});
const lessons=[],now=Date.now();
(l.data||[]).forEach(r=>{const o=mm[r.member_id];if(!o||r.status==='cancelled'||(r.kind!=='PT'&&r.kind!=='OT'))return;const q=sp(r.start_at),x={d:q.d,h:q.h,m:q.m,kind:r.kind,no:r.session_no,name:o.p.display_name,id:o.p.id,ed:!!o.p.staff_consent,pt:!!o.pt,t:Date.parse(r.start_at)};if(q.d===today)lessons.push(x);if(!o.next&&x.t>=now-36e5)o.next=x});
const wkS={};[m,w,b].forEach(x=>(x.data||[]).forEach(r=>{if(mm[r.user_id])(wkS[r.log_date]=wkS[r.log_date]||new Set()).add(r.user_id)}));
DASH={today,hr:seoulHour(),week:[-6,-5,-4,-3,-2,-1,0].map(i=>{const d=addDays(today,i);return{d,n:(wkS[d]||new Set()).size}}),lessons,rows:Object.values(mm).map(o=>{const days=o.last?diff(o.last,today):null;return{...o,days,noMeal:!o.ty.size,stale:days==null||days>=3}})}}
function dRow(r){const p=r.p,over=r.kc>r.goal*1.2,att=r.stale||over||(r.noMeal&&DASH.hr>=12),
meals=r.ty.size?[...r.ty].sort((a,b)=>TYPES.indexOf(a)-TYPES.indexOf(b)).join(' '):'없음',
last=r.days==null?'기록 없음':r.days===0?'오늘':r.days+'일 전',
nx=r.next?(r.next.d===DASH.today?'오늘':md(r.next.d))+' '+pad(r.next.h)+':'+pad(r.next.m)+' '+r.next.kind+(r.next.no?' '+r.next.no+'회차':''):'일정 없음',
tag=r.stale?['기록 없음','no']:over?['열량 초과','no']:att?['확인 필요','wn']:r.days<=1?['기록 중','ok']:['','']
;return`<button type="button" class="dr${att?' att':''}" data-a="vm" data-i="${p.id}" data-n="${esc(p.display_name)}"><span class="dn">\
<i class="av">${esc((p.display_name||'?')[0])}</i>\
<b>${esc(p.display_name)}</b>${cyb(p.id)}${tag[0]?`<em class="stg ${tag[1]}">${tag[0]}</em>`:''}<small>${p.staff_consent?'입력·수정 가능':'열람만 가능'}</small>\
</span><span data-l="오늘 식사" class="${r.ty.size?'ok':'no'}">${meals}</span>\
<span data-l="섭취 / 목표" class="${over?'no':''}">${Math.round(r.kc)} / ${r.goal}</span>\
<span data-l="오늘 운동" class="${r.wk?'ok':'no'}">${r.wk?r.wk+'회':'없음'}</span><span data-l="마지막 기록" class="${r.stale?'no':''}">${last}</span><span data-l="다음 수업">${nx}</span>${dPT(p.id)}</button>`}
function dashHTML(){const D=DASH,rows=D.rows,att=r=>r.stale||r.kc>r.goal*1.2||(r.noMeal&&D.hr>=12),nM=rows.filter(r=>!r.noMeal).length,nW=rows.filter(r=>r.wk>0).length,nA=rows.filter(att).length,nR=rows.filter(r=>!r.noMeal||r.wk>0).length,pct=rows.length?Math.round(nR/rows.length*100):0,
nl=D.lessons.filter(l=>l.t>=Date.now()-36e5)[0],mx=Math.max(1,rows.length),DW='일월화수목금토';
const st=`<div class="dst"><div class="card"><span class="k">담당 회원</span><div class="v">${rows.length}<small> 명</small></div>\
<div class="k">샘플 계정 제외</div></div><div class="card"><span class="k">오늘 기록한 회원</span><div class="v">${pct}<small> %</small></div><div class="bar">\
<i style="width:${pct}%"></i></div><div class="k" style="margin-top:6px">식사 ${nM}명 · 운동 ${nW}명</div></div><div class="card">\
<span class="k">오늘 수업</span><div class="v">${D.lessons.length}<small> 건</small></div>\
<div class="k">${nl?'다음 수업 '+pad(nl.h)+':'+pad(nl.m)+' '+esc(nl.name):D.lessons.length?'오늘 수업이 모두 끝났어요':'오늘은 수업이 없어요'}</div></div></div>`;
const ch=`<div class="card"><h3>주간 회원 기록 트렌드<small>최근 7일 · 기록한 회원 수</small></h3><div class="dch">${(D.week||[]).map((w,i)=>`<div class="${i===6?'cur':''}"><b>${w.n}</b><i style="height:${Math.max(4,Math.round(w.n/mx*110))}px"></i>${DW[new Date(w.d+'T12:00:00').getDay()]}</div>`).join('')}</div></div>`;
const ls=`<div class="card dsc"><h3>오늘의 수업 일정</h3>${D.lessons.length?D.lessons.map(l=>`<div class="dlr"><button type="button" class="dl" data-a="vm" data-i="${l.id}" data-n="${esc(l.name)}"><b>${pad(l.h)}:${pad(l.m)}</b> ${esc(l.name)}${cyb(l.id)} · ${l.kind}${l.no?' '+l.no+'회차':''}</button>\
${l.ed?`<button type="button" class="dlw${l.pt?' on':''}" data-a="vlog" data-i="${l.id}">${l.pt?'일지 보기':'일지 쓰기'}</button>`:'<span class="dlro">열람만</span>'}</div>`).join(''):'<p class="empty">오늘 수업이 없어요.</p>'}<button type="button" class="save" data-a="dview" data-v="cal" style="margin-top:10px">수업 캘린더 열기</button></div>`;
const F=[['all','전체'],['meal','오늘 식사 없음'],['work','오늘 운동 없음'],['stale','3일 이상 기록 없음']],
fn={all:()=>true,meal:r=>r.noMeal,work:r=>!r.wk,stale:r=>r.stale}[dFilter]||(()=>true),
sc=r=>(r.stale?2:0)+(r.kc>r.goal*1.2?1:0)+(r.noMeal&&D.hr>=12?1:0),
list=rows.filter(fn).sort((x,y)=>sc(y)-sc(x)||(x.p.display_name<y.p.display_name?-1:1));
return st+`<div class="dg2">${ch}${ls}</div><div class="card"><h3>회원 기록 현황<small>${nA?'<em class="stg no">확인 필요 '+nA+'명</em>':''}</small></h3>\
<div class="chips">${F.map(([v,t])=>`<button type="button" class="chip${dFilter===v?' on':''}" data-a="dfil" data-v="${v}">${t}</button>`).join('')}</div>\
<div class="dtb"><div class="dth"><span>회원</span><span>오늘 식사</span><span>섭취 / 목표 (kcal)</span><span>오늘 운동</span><span>마지막 기록</span><span>다음 수업</span>\
<span>회원권</span></div>${list.map(dRow).join('')||'<p class="empty">해당하는 회원이 없어요.</p>'}</div></div>`+((me.demos||[]).length?'<div class="card">\
<h3>샘플 (체험용, 집계 제외)</h3><p class="mut" style="font-size:12px;margin:0 0 8px">보여주기용 계정이에요. 현황·확인 필요·수업 집계에 들어가지 않고, 눌러서 둘러보기만 할 수 \
있어요.</p>'+me.demos.map(p=>`<button class="mem" data-a="vm" data-i="${p.id}" data-n="${esc(p.display_name)}">${esc(p.display_name)} · 샘플</button>`).join('')+'</div>':'')}
function _renderDashBase(){const a=overlay(),role=me.p.role==='admin'?'관리자':'트레이너',t=DASH?DASH.today:baseDay();
a.className='au top';a.innerHTML=`<div class="ap wide"><div class="dtop"><div><h1>회원 관리</h1>\
<p class="mut">${md(t)} (${'일월화수목금토'[new Date(t+'T12:00:00').getDay()]}), ${role}</p></div><span style="display:flex;gap:6px;align-items:center">\
<button class="cp" data-a="drefresh">새로고침</button><button class="cp" data-a="acct">설정</button></span>\
</div>${dTabs()}${dView==='cal'?calDashHTML():dView==='wk'?weekHTML():dView==='reg'?regHTML():DASH?dashHTML():'<p class="empty">회원 현황을 불러오지 못했어요. 새로고침을 눌러 주세요.</p>'}</div>`}
async function adminUI(){document.body.classList.remove('in','ro','vw');viewAs=null;const a=overlay();a.className='au top';a.innerHTML='<div class="ap wide"><h1>회원 관리</h1><p class="mut">불러오는 중...</p></div>';
try{await loadDash()}catch(e){DASH=null}renderDash()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='dfil'){dFilter=b.dataset.v;renderDash()}if(b.dataset.a==='drefresh')adminUI()});

