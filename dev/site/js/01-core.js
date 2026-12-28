const $=s=>document.querySelector(s),pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const baseDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()); // 서울 시간 자정에 날짜가 바뀜
const addDays=(k,n)=>{const d=new Date(k+'T12:00:00');d.setDate(d.getDate()+n);return fmt(d)};
const diff=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
const md=k=>{const[,m,d]=k.split('-');return +m+'월 '+ +d+'일'};
const TYPES=['아침','점심','저녁','간식'];
let S={meals:[],workouts:[],body:[],cycle:[]},day=baseDay();var dayBy={},lastTab='';

S.goal=S.goal||{c:220,p:90,f:55};S.goal.k=S.goal.c*4+S.goal.p*4+S.goal.f*9;S.dday=S.dday||[];

const sum=(a,f)=>a.reduce((s,x)=>s+(+x[f]||0),0),dm=k=>S.meals.filter(m=>m.d===k).sort((a,b)=>(a.ts||0)-(b.ts||0)),dw=k=>S.workouts.filter(w=>w.d===k);
const tab=()=>{const h=location.hash.slice(1);return['today','meals','workouts','body','schedule'].includes(h)?h:'today'};
const guess=()=>{const h=+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',hourCycle:'h23'}).format(new Date());return h<10?'아침':h<15?'점심':h<20?'저녁':'간식'};
function head(t,nav=true){const d=new Date(day+'T12:00:00'),b=baseDay(),lab=day===b?'오늘, ':day===addDays(b,-1)?'어제, ':'';
return`<header class="top"><h1><span>${t}</span>${t==='오늘'&&!viewAs?'<span>'+nbBtn('gear')+' <button class="gear" data-a="goal">목표</button> <button class="gear" data-a="acct">설정</button></span>':''}</h1>${nav?`<div class="dn"><button data-a="prev" aria-label="전날">‹</button><span>${lab}${md(day)} (${'일월화수목금토'[d.getDay()]})</span><button data-a="next" aria-label="다음날" ${day>=b?'disabled':''}>›</button></div>`:''}</header>`}
const bar=(l,v,g,c)=>`<div class="mb"><div class="ml"><span>${l}</span><b>${Math.round(v)}<i> / ${g}g</i></b></div><div class="bt"><div class="bf ${c}" style="width:${Math.min(v/g*100,100)}%"></div></div></div>`;
const lastW=()=>[...S.body].filter(b=>b.w&&b.d<=day).sort((a,b)=>a.d<b.d?1:-1)[0];
/* 오늘 탭 사진 줄: 식사 목록과 같은 순서(아침 -> 점심 -> 저녁 -> 간식, 같은 끼니는 올린 순서), 사진마다 끼니 이름표 */
const ph=a=>{const p=TYPES.flatMap(t=>a.filter(x=>x.t===t&&x.img));return p.length?`<div class="ths">${p.map(x=>`<span class="thb"><img class="th" data-a="det" data-k="meal" data-t="${x.t}" src="${x.img}" alt="${esc(x.n)}"><em>${x.t}</em></span>`).join('')}</div>`:''};
const wt=x=>x.y&&x.y.length?x.y:[...new Set([...(x.g||[]).filter(p=>p==='필라테스'),...(x.b||[]).map(p=>p==='유산소'||p==='필라테스'?p:'웨이트')])];
function ddCard(){const t=baseDay(),a=[...S.dday].sort((x,y)=>{const p=u=>u.d<t?1:0;return p(x)-p(y)||(x.d<y.d?-1:1)});if(!a.length)return'';return`<section class="card"><h3>디데이</h3>${a.slice(0,3).map(x=>{const n=diff(t,x.d);return`<div class="row"><span class="n">${esc(x.n)}<small>${md(x.d)}</small></span><b class="cy2">${n===0?'D-Day':n>0?'D-'+n:'D+'+(-n)}</b></div>`}).join('')}</section>`}
const effLbl=e=>e>=9?'매우 어려움':e>=7?'어려움':e>=4?'보통':'가벼움',
/* 운동 시간: 웨이트 등 본 운동 시간(초)과 유산소 시간(초)을 더해서 분으로 */
wSec=x=>x.ds!=null?x.ds:(x.du||0)*60,cSec=x=>(x.cardio||[]).reduce((t,c)=>t+(+c.t||0),0),
wMin=x=>{const c=cSec(x),o=wt(x).some(k=>k!=='유산소');return Math.round((o||!c?wSec(x)+c:c)/60)}, /* 유산소만 있는 기록(애플워치 등)은 운동 시간과 유산소 시간이 같은 시간이라 더하지 않아요 */
mTxt=m=>m>=60?Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':''):m+'분';
const wHM=v=>{const d=new Date(v);return isNaN(d)?'':new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d)};
function duSec(){const v=i=>+(($('#f_'+i)||{}).value||0);return v('dh')*3600+v('dm')*60+v('ds')}
function wExtra(){const iv=i=>Math.round(nv(i))||null,e=iv('ef'),t=$('#f_tm'),ds=duSec();return{duration_min:ds?Math.round(ds/60):null,duration_sec:ds||null,avg_hr:iv('hr'),effort:e&&e>=1&&e<=10?e:null,distance_km:nv('di')||null,...(t?{start_at:t.value?t.dataset.d+'T'+t.value+':00+09:00':null}:{})}}
function wStats(x){const t=[];if(wMin(x))t.push(['운동 시간',mTxt(wMin(x))]);if(x.hr)t.push(['평균 심박',x.hr+' bpm']);if(x.ef)t.push(['운동 강도',effLbl(x.ef)+' ('+x.ef+')']);if(x.di){t.push(['거리',x.di+' km']);const m=wMin(x);if(m)t.push(['평균 페이스',Math.floor(m/x.di)+"'"+pad(Math.round((m/x.di%1)*60))+'"/km'])}return t.length?`<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px 14px">${t.map(([k,v])=>`<span class="mut">${k} <b style="color:var(--ink)">${v}</b></span>`).join('')}</div>`:''}
function todayWk(x){const bp=(x.b||[]).filter(p=>p!=='유산소'&&p!=='필라테스').join('·'),cn=(x.cardio||[]).map(c=>c.n).filter(Boolean).join('·'),t=(x.g||[]).includes('PT')?[wName(x)]:wt(x).map(k=>k==='웨이트'?'웨이트'+(bp?` (${esc(bp)})`:''):k==='유산소'?'유산소'+(cn?` (${esc(cn)})`:''):esc(k)),m=wMin(x);return`<div><i style="background:${wcol((wt(x)[0])||(x.g||[])[0])}"></i><b>${t.join(' · ')}</b><span>${m?mTxt(m):(x.k||0)+' kcal'}</span></div>`}
function todayWkCard(w,burn){const bg=S.goal.bg||300,C=2*Math.PI*44,pct=Math.min(burn/bg,1),mn=w.reduce((t,x)=>t+wMin(x),0),hrs=w.filter(x=>x.hr).map(x=>x.hr),efs=w.filter(x=>x.ef).map(x=>x.ef),
ft=[mn?[mTxt(mn),'운동 시간']:null,hrs.length?[Math.round(hrs.reduce((a,b)=>a+b,0)/hrs.length),'평균 심박']:null,efs.length?[effLbl(Math.max(...efs)),'운동 강도']:null].filter(Boolean);
return`<section class="card tap wxc" role="button" tabindex="0" data-a="det" data-k="work"><h3>운동<span>소모 목표 대비</span></h3><div class="wxk">\
<div class="wxr"><svg width="104" height="104" viewBox="0 0 104 104"><circle cx="52" cy="52" r="44" class="t"/>\
<circle cx="52" cy="52" r="44" class="p" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-pct)).toFixed(1)}"/></svg><div class="c">\
<b${w.length?'':' class="z"'}>${Math.round(burn)}</b><small>/ ${bg} kcal</small></div></div><div class="wxl">${w.map(todayWk).join('')||'\
<p class="empty">오늘 운동 기록이 없어요</p>'}</div></div>${ft.length?`<div class="wxf">${ft.map(([v,l])=>`<div><b>${v}</b>${l}</div>`).join('')}</div>`:''}</section>`}
function _vTodayBase(){const m=dm(day),w=dw(day),eat=sum(m,'k'),burn=sum(w,'k'),cap=S.goal.k+burn,left=cap-eat,C=2*Math.PI*54,pct=Math.min(eat/cap,1),bw=lastW(),ib=[...S.body].filter(b=>(b.m||b.f)&&b.d<=day).sort((a,b)=>a.d<b.d?1:-1)[0],bp=ib&&ib.f&&(ib.w||(bw&&bw.w))?(ib.f/(ib.w||bw.w)*100).toFixed(1):null;
const rows=TYPES.map(t=>{const a=m.filter(x=>x.t===t);return a.length?`<div class="row tap" role="button" tabindex="0" data-a="det" data-k="meal" data-t="${t}"><span class="n">${t}<small>${a.map(x=>esc(x.n)).join(', ')}</small></span><b>${sum(a,'k')} kcal</b></div>`:''}).join('');
return head('오늘')+lessonCard()+ddCard()+(day===baseDay()?cycTip(day):'')+`<section class="card hero"><div class="rw"><svg viewBox="0 0 140 140"><circle class="tr" cx="70" cy="70" r="54"/><circle class="pg ${left<0?'over':''}" cx="70" cy="70" r="54" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}" transform="rotate(-90 70 70)"/></svg><div class="rc"><b>${Math.abs(left)}</b><small>${left<0?'kcal 초과':'kcal 남음'}</small></div></div>
<div class="lg"><div>섭취<b>${eat}</b></div><div>운동 소모<b>${burn}</b></div><div>목표<b>${S.goal.k}</b></div></div></section>
<section class="card"><h3>영양소</h3>${bar('탄수화물',sum(m,'c'),S.goal.c,'c1')}${bar('단백질',sum(m,'p'),S.goal.p,'c2')}${bar('지방',sum(m,'f'),S.goal.f,'c3')}</section>
<section class="card tap wsq" role="button" tabindex="0" data-a="det" data-k="body"><h3>체중</h3><div class="big">${bw?bw.w:'-'}<small class="mut"> kg</small></div>${bw?'':'<div class="mut">기록 없음</div>'}${ib?`<div class="mut" style="margin-top:8px">${ib.d!==day?'인바디 '+md(ib.d)+'<br>':''}골격근 ${ib.m||'-'} kg<br>체지방 ${ib.f||'-'} kg<br>체지방률 ${bp?bp+'%':'-'}</div>`:''}</section>
<section class="card"><h3>식사 <a href="#meals">전체 보기</a></h3>${ph(m)}${rows||'<p class="empty">아직 기록이 없어요. 아래 + 버튼으로 추가해 보세요.</p>'}</section>
${todayWkCard(w,burn)}<button class="save" data-a="tshare" style="margin:4px 0 14px;background:var(--pt);color:var(--pine)">오늘 기록 이미지로 저장</button>`}
function vWork(){const a=dw(day);
/* 넓은 화면(2단)에서는 검색칸을 맨 위에: 2단 중간에 가로로 걸친 칸이 있으면 아이패드 사파리가 달력 조각을 겹쳐 그려요 */
const wide=matchMedia('(min-width:700px)').matches;
return head('운동')+(wide?wSearchBox()+rtCard():rtCard()+wSearchBox())+calCard('workouts')+`<section class="card"><h3>기록<span>${sum(a,'k')} kcal</span>\
</h3>${a.map(x=>`<div class="row"><span class="n tap" data-a="wdet" data-i="${x.id}">${esc(wName(x))}<small>${wt(x).map(g=>`<span \
class="tag">${esc(g)}</span>`).join('')}${(x.g||[]).map(g=>`<span class="tag">${esc(g)}</span>`).join('')}${(x.b||[]).map(g=>`<span \
class="tag">${esc(g)}</span>`).join('')}${x.c?`<span class="tag">컨디션 ${esc(x.c)}</span>`:''}</small>\
</span><b>${x.k||0} kcal</b><button class="x" data-a="del" data-k="workouts" data-i="${x.id}" aria-label="삭제">×</button></div>`).join('')||'<p \
class="empty">이 날은 운동 기록이 없어요.</p>'}${mCard(a)}${a.length?`<button class="save" data-a="wshare" style="margin-top:12px;background:var(--pt);color:var(--pine)">${day===baseDay()?'오늘':'이 날'} 기록 이미지로 저장</button>`:''}</section>
`}
function cyc(){const s=[...S.cycle].sort();if(!s.length)return null;let avg=28;if(s.length>1){const d=[];for(let i=1;i<s.length;i++)d.push(diff(s[i-1],s[i]));avg=Math.round(d.reduce((a,b)=>a+b)/d.length)}const last=s[s.length-1];return{last,avg,next:addDays(last,avg),n:s.length}}
function _vBodyBase(){const a=[...S.body].filter(b=>b.w).sort((x,y)=>x.d<y.d?-1:1),l=a[a.length-1],ch=a.length>1?+(l.w-a[0].w).toFixed(1):0,ib=[...S.body].filter(b=>b.m||b.f).sort((x,y)=>y.d<x.d?-1:1)[0],c=cyc(),dd=c?diff(baseDay(),c.next):0;
return head('신체',false)+`<section class="card"><h3>체중 변화</h3>\
<div class="chips" style="margin:0 0 8px">${[['1m','1개월'],['3m','3개월'],['all','전체']].map(([v,l])=>`<button type="button" class="chip${bRange===v?' \
on':''}" data-a="brange" data-v="${v}">${l}</button>`).join('')}</div>${chart()}<div class="st">\
<div class="mut">현재<b>${l?l.w+' kg':'-'}</b></div><div class="mut">변화<b>${a.length>1?(ch>0?'+':'')+ch+' kg':'-'}</b></div><div class="mut">골격근 / 체지방\
<b>${ib?(ib.m||'-')+' / '+(ib.f||'-'):'-'}</b></div></div></section>
${bodyList()}${S.goal.w&&l?`<section class="card"><h3>목표 체중</h3><div class="big">${S.goal.w} kg</div>\
<div class="mut">${Math.abs(l.w-S.goal.w)<.05?'목표를 달성했어요':'목표까지 '+Math.abs(l.w-S.goal.w).toFixed(1)+' kg '+(l.w>S.goal.w?'감량':'증량')}</div>\
</section>`:''}<section class="card" ${hideCyc()?'hidden':''}>\
<h3>생리주기추적${isRO()?'':`<button class="cp" data-a="cycnew" data-d="${cdayC||baseDay()}">+ 기록</button>`}</h3>${cycTip(cdayC||baseDay())}${c?`<div class="big cy">${md(c.next)}</div>\
<div class="mut">다음 예정일 ${dd>=0?'D-'+dd:'D+'+(-dd)}, 평균 주기 ${c.avg}일</div>\
<div class="mut" style="margin-top:8px">마지막 시작일 ${md(c.last)}. 기록 ${c.n}회${c.n<5?' (5회 이상이면 더 정확해져요)':''}</div>`:'<p class="empty">시작일을 기록하면 다음 예정일을 계산해 드려요.</p>'}${calHTML('cycle')}${cycSel()}${cycList()}</section>`}
/* 자주 먹는 음식: 가장 많이 기록한 순서(같으면 최근 것) */
function freqFoods(){const g={};S.meals.forEach(x=>{const o=g[x.n]||(g[x.n]={n:x.n,c:0,last:x});o.c++;if((x.ts||0)>=(o.last.ts||0))o.last=x});return Object.values(g).sort((a,b)=>b.c-a.c||(b.last.ts||0)-(a.last.ts||0)).slice(0,6).map(o=>o.last)}
/* 바로 추가할 끼니: 그날 아직 기록이 없는 아침→점심→저녁, 셋 다 있으면 간식 */
function nextMeal(d){const have=new Set(dm(d).map(x=>x.t));return['아침','점심','저녁'].find(t=>!have.has(t))||'간식'}
function vMeals3(){const rec=freqFoods(),all=TYPES.flatMap(t=>dm(day).filter(x=>x.t===t));
const sub=TYPES.map(t=>{const a=dm(day).filter(x=>x.t===t);return a.length?t+' '+sum(a,'k')+' kcal':''}).filter(Boolean).join(', ');
return head('식사')+calCard('meals')+(rec.length?`<section class="card"><h3>자주 먹는 음식</h3>\
<div class="chips" style="margin:0">${rec.map(x=>`<button class="chip" data-a="qa" data-i="${x.id}">${esc(x.n)}</button>`).join('')}</div>\
<p class="mut" style="margin:8px 0 0">누르면 ${nextMeal(day)}에 바로 추가돼요.</p></section>`:'')+`<section class="card">\
<h3>식사 기록<span>${sum(all,'k')} kcal</span></h3>${sub?`\
<p class="mut" style="margin:0 0 10px">${sub}</p>`:''}${all.length?`<div class="gal">${all.map(x=>`<button class="gi" data-a="mview" \
data-i="${x.id}">${x.img?`<img src="${x.img}" alt="${esc(x.n)}">`:`<span class="ph0">${esc(x.n.slice(0,2))}</span>`}<span class="bd">${x.t}</span>\
<span class="gt">${esc(x.n)}<small>🔥 ${Math.round(x.k)} kcal</small><small>${macIc(x)}</small></span></button>`).join('')}</div>`:'<p \
class="empty">아직 기록이 없어요.</p>'}${isRO()?'':'<button type="button" class="save" data-a="pick" data-k="meal" \
style="background:var(--pt);color:var(--pine);margin:12px 0 0">+ 식사 등록</button>'}${ycopyBtn()}${all.length?'<button class="save" data-a="mshare" \
style="margin-top:8px;background:var(--pt);color:var(--pine)">식사만 이미지로 저장</button>':''}</section>`}
let rmImg=false;
/* 탄수화물·단백질·지방을 '탄 00g · 단 00g · 지 00g' 한 줄로 (식사 목록, 확인 팝업 공통) */
const macIc=o=>`탄 ${Math.round((+o.c||0)*10)/10}g · 단 ${Math.round((+o.p||0)*10)/10}g · 지 ${Math.round((+o.f||0)*10)/10}g`;
/* 한 끼 확인 화면: 사진 -> 끼니 구성 -> 합계 -> 수정하기 */
function mealCardHTML(x,can,cl){const its=x.it&&x.it.length?x.it:[{n:x.n,amt:x.amt,k:x.k,c:x.c,p:x.p,f:x.f}];
return`<div class="mi">${x.img?`<img class="bimg" src="${x.img}" alt="${esc(x.n)}">`:''}<div class="mut" style="margin:2px 0 4px">${x.t} 구성, ${its.length}가지</div>${its.map(i=>`<div class="row" style="padding:7px 0">\
<span class="n"><b>${esc(i.n)}</b><small>${i.amt?esc(i.amt)+' · ':''}${macIc(i)}</small></span><b>${Math.round(i.k||0)} kcal</b>\
</div>`).join('')}<div class="calc" style="margin:8px 0 10px"><b>🔥 ${Math.round(x.k)}</b> kcal<div \
class="mut">${macIc(x)}</div></div>${cl?btnRow(can?`data-a="edit" data-i="${x.id}"`:''):can?`<button type="button" class="save" data-a="edit" data-i="${x.id}" style="margin:0 0 6px">수정</button>`:''}</div>`}
function mealView(id){const x=S.meals.find(m=>String(m.id)===String(id));if(!x)return;$('#sp').innerHTML=`<h2>${esc(x.n)}</h2>`+mealCardHTML(x,!isRO(),true);$('#sh').hidden=false}
const photoField=()=>`<label>사진 (선택)<input id="f_img" type="file" accept="image/*"></label>`;
function mealFields(){return`<input id="f_n" type="hidden">\
<label>음식 이름 (검색해서 고르거나 직접 입력)<input id="fq" placeholder="예: 닭가슴살, 밥, 라면" autocomplete="off"></label>\
<div id="fres" class="chips" style="margin:0 0 8px"></div><div id="fquick">${quickHTML()}</div><div id="fqty" hidden>\
<label>먹은 양 (g)<input id="fg" inputmode="decimal"></label><div class="mut" id="fcal" style="margin:-4px 0 10px"></div></div>\
<label>열량 (kcal) <small class="mut">탄·단·지를 넣으면 자동 계산돼요</small><input id="f_k" inputmode="decimal"></label><div class="g3">\
<label>탄수화물 g<input id="f_c" inputmode="decimal"></label><label>단백질 g<input id="f_p" inputmode="decimal"></label>\
<label>지방 g<input id="f_f" inputmode="decimal"></label></div>`}
function editSheet(id){const x=S.meals.find(m=>String(m.id)===String(id));if(!x)return;rmImg=false;mnameTouched=true;
mb=(x.it&&x.it.length?x.it:[{n:x.n,amt:x.amt,k:x.k,c:x.c,p:x.p,f:x.f}]).map(i=>({n:i.n,amt:i.amt||'',k:+i.k||0,c:+i.c||0,p:+i.p||0,f:+i.f||0}));
$('#sp').innerHTML=`<h2>식사 수정</h2>${x.img?`<img class="bimg" id="pv" src="${x.img}" alt="${esc(x.n)}">\
<button type="button" class="cp" data-a="rmimg" style="margin:-4px 0 12px">사진 삭제</button>`:''}${photoField()}${chips('mt',TYPES,[x.t])}<div id="mb">\
</div><div class="mut" style="margin:0 0 8px">음식을 더 넣으려면 아래에 입력하고 "담기"를 눌러 주세요.</div>${mealFields()}<button type="button" class="save" data-a="madd" \
style="background:var(--pt);color:var(--pine);margin-bottom:8px">+ 이 음식 담기 (다른 음식 더 추가)</button>\
<button class="save" data-a="upd" data-i="${x.id}">저장</button><button class="save" data-a="del2" data-i="${x.id}" style="background:none;color:var(--fat);margin-top:0">삭제</button>`;
renderMB();const mn=$('#f_mname');if(mn)mn.value=x.n;$('#sh').hidden=false}
function _renderBase(){const t=tab();if(t!==lastTab){if(lastTab)dayBy[lastTab]=day;day=(t==='body'||t==='schedule')?baseDay():(dayBy[t]||baseDay());lastTab=t}document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$('#main').innerHTML={today:vToday,meals:vMeals3,workouts:vWork,body:vBody,schedule:vSched}[t]()}
const chips=(g,o,sel,m)=>`<div class="chips" data-g="${g}" data-m="${m?1:0}">${o.map(x=>`<button type="button" class="chip${sel.includes(x)?' on':''}" data-v="${x}">${x}</button>`).join('')}</div>`;
const gv=g=>[...document.querySelectorAll(`[data-g="${g}"] .on`)].map(b=>b.dataset.v),fv=i=>$('#f_'+i).value.trim(),nv=i=>+fv(i)||0;
function _sheetBase(k){if(k==='workout')return wForm();if(k==='lesson')return lessonForm();const sp=$('#sp');let h='';
if(!k)h='<h2>무엇을 기록할까요?</h2><div class="menu"><button data-a="pick" data-k="meal">식사</button><button data-a="pick" data-k="workout">운동</button><button data-a="pick" data-k="body">체중</button><button data-a="pick" data-k="lesson">수업 일정</button>'+(hideCyc()?'':'<button data-a="pick" data-k="cycle">생리주기추적</button>')+'</div>';
else if(k==='meal')h=`<h2>식사 기록</h2>${photoField()}${chips('mt',TYPES,[guess()])}${mealFields()}<button class="save" data-a="save" data-k="meal">저장</button>`;
else if(k==='workout')h=`<h2>운동 기록</h2><label>종류</label>${chips('wy',['웨이트','요가','필라테스','유산소','기타'],[],1)}<label>구분</label>${chips('wg',['PT','개인 \
운동'],[],1)}<label>부위</label>${chips('wb',['하체','어깨','가슴','등','팔','복근'],[],1)}<label>메인 운동<input id="f_n" placeholder="예: 스쿼트, 랫 풀 다운" autocomplete="off">\
</label><label>소모 열량 (kcal)<input id="f_k" inputmode="decimal"></label><label>컨디션</label>${chips('wc',['상','중','하'],[])}<button class="save" data-a="save" data-k="workout">저장</button>`;
else if(k==='body')h=`<h2>체중 기록</h2><label>체중 (kg)<input id="f_w" inputmode="decimal" autofocus></label><div class="g3" style="grid-template-columns:1fr 1fr"><label>골격근량 (선택)<input id="f_m" inputmode="decimal"></label><label>체지방량 (선택)<input id="f_f" inputmode="decimal"></label></div><button class="save" data-a="save" data-k="body">저장</button>`;
else if(k==='goal'){const g=S.goal;h=`<h2>목표 설정</h2><div class="g3"><label>탄수화물 g<input id="f_gc" inputmode="decimal" value="${g.c}"></label>\
<label>단백질 g<input id="f_gp" inputmode="decimal" value="${g.p}"></label><label>지방 g<input id="f_gf" inputmode="decimal" value="${g.f}"></label></div>\
<div class="calc">하루 목표 열량 <b id="gk">${g.k}</b> kcal<div class="mut">탄수화물×4 + 단백질×4 + 지방×9로 계산해요</div></div>\
<label>목표 체중 (kg, 선택)<input id="f_gw" inputmode="decimal" value="${g.w||''}"></label>\
<label>하루 운동 소모 목표 (kcal)<input id="f_gb" inputmode="numeric" placeholder="300" value="${g.bg||''}"></label>\
<h2 style="margin-top:24px">디데이 (선택)</h2>${S.dday.map(x=>`<div class="row"><span class="n">${esc(x.n)}<small>${md(x.d)}</small></span>\
<button class="x" data-a="ddel" data-i="${x.id}" aria-label="삭제">×</button>\
</div>`).join('')}<label style="margin-top:10px">이름<input id="f_dn" placeholder="예: 바디프로필, 제주 여행" autocomplete="off"></label>\
<label>날짜<input id="f_dd" type="date"></label><button class="save" data-a="save" data-k="goal">저장</button>`}
else h=`<h2>생리주기 기록</h2><label>시작일<input id="f_d" type="date" value="${day}"></label><label>종료일 (선택)<input id="f_de" type="date"></label>\
<label>출혈량</label>${chips('cf',['점출혈','적음','보통','많음'],[])}<label>통증 정도 <b id="pv2">0</b> / 10<input id="f_pn" type="range" min="0" max="10" value="0" style="padding:0">\
</label><label style="display:flex;gap:8px;align-items:center;color:var(--ink)">\
<input id="f_pk" type="checkbox" style="width:auto;margin:0">진통제를 먹었어요</label><button class="save" data-a="save" data-k="cycle">저장</button>`;
sp.innerHTML=h;$('#sh').hidden=false}
function detail(k,t){let h='';
if(k==='meal'){h=mealDetailHTML(t)}
else if(k==='body'){const bw=lastW(),ib=[...S.body].filter(b=>(b.m||b.f)&&b.d<=day).sort((a,b)=>a.d<b.d?1:-1)[0],w=(ib&&ib.w)||(bw&&bw.w),bp=ib&&ib.f&&w?(ib.f/w*100).toFixed(1):'-';
h=`<h2>신체 기록</h2>${bw?`<div class="row"><span>체중 (${md(bw.d)})</span><b>${bw.w} kg</b></div>`:'<p class="empty">체중 기록이 없어요.</p>'}${ib?`<div class="row"><span>골격근량 (${md(ib.d)})</span><b>${ib.m||'-'} kg</b></div><div class="row"><span>체지방량</span><b>${ib.f||'-'} kg</b></div><div class="row"><span>체지방률</span><b>${bp}%</b></div>`:''}`}
else{const a=dw(day);h=`<h2>운동, ${sum(a,'k')} kcal 소모</h2>${a.map(x=>`<div class="row"><span class="n"><b>${esc(wName(x))}</b><small>${[...wt(x),...(x.g||[]),...(x.b||[]),x.c?'컨디션 '+x.c:''].map(g=>`<span class="tag">${esc(g)}</span>`).join('')}</small></span><b>${x.k||0} kcal</b></div>`).join('')||'<p class="empty">운동 기록이 없어요.</p>'}${a.length?'<button class="save" data-a="wshare" style="margin-top:12px;background:var(--pt);color:var(--pine)">이 날 기록 이미지로 저장</button>':''}`}
$('#sp').innerHTML=h+'<button class="save" data-a="shut" style="margin-top:12px">닫기</button>';$('#sh').hidden=false}
const closeS=()=>{$('#sh').hidden=true};
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),/못했어요|오류|실패/.test(t)?7000:1800)}
document.addEventListener('click',e=>{
const c=e.target.closest('.chip');if(c){const g=c.closest('[data-g]');if(g){if(g.dataset.m!=='1')g.querySelectorAll('.chip').forEach(x=>x!==c&&x.classList.remove('on'));c.classList.toggle('on');return}}
if(e.target.id==='sh')return closeS();
const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,d=b.dataset;
if(a==='go')location.hash='#'+d.t;
if(a==='fab')sheet();if(a==='edit')editSheet(d.i);if(a==='mview')mealView(d.i);if(a==='upd')upd(d.i);if(a==='rmimg'){rmImg=true;const p=$('#pv');if(p)p.remove();b.remove()}if(a==='det')detail(d.k,d.t);if(a==='shut')closeS();if(a==='goal')sheet('goal');if(a==='pick')sheet(d.k);if(a==='save')doSave(d.k);
if(a==='prev'){day=addDays(day,-1);render()}if(a==='next'&&day<baseDay()){day=addDays(day,1);render()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeS();if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.a==='det')e.target.click()});
document.addEventListener('input',e=>{if(/^f_g[cpf]$/.test(e.target.id)){const g=i=>+$('#f_'+i).value||0;$('#gk').textContent=g('gc')*4+g('gp')*4+g('gf')*9}});
addEventListener('hashchange',()=>{render();scrollTo(0,0)});


/* 화면 그리기: 기본 화면 + 운동 검색 중 표시 */
function render(){_renderBase();const m=$('#main');if(m)m.classList.toggle('wsearching',tab()==='workouts'&&!!(wq&&wq.trim()))}
/* 오늘 탭: 기본 + 트레이너 메모 카드 + 수면 카드 / 신체 탭: 기본 + 수면 카드 */
function vToday(){return weekToday(todaySleep(todayNotes(_vTodayBase())))}
function vBody(){return bodySleep(_vBodyBase())}
