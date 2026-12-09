/* ===== 운동 상세(종목/세트/중량/횟수), 부위 연동 드롭다운, 검색 ===== */
var wd={main:[],ex:[],cd:[]},wq='';
const EXD={'하체':['파워 레그프레스','불가리안 스플릿 스쿼트','스쿼트','스쿼트(머신)','스쿼트 프레스','스티프 데드리프트','핵 스쿼트'],'등':['티바 로우','투암 덤벨 로우','프론트 풀 다운',
'루마니안 데드리프트','바벨 로우','풀 업','랫 풀 다운'],'어깨':['덤벨 숄더프레스','체스트 서포티드 리어델트 플라이','스미스 숄더 프레스','바이킹 프레스'],'가슴':['인클라인 벤치프레스','벤치프레스',
'푸쉬업'],'팔':['바벨 컬','덤벨 컬','트라이셉스 푸쉬다운'],'복근':['크런치','레그 레이즈','플랭크']};
function exOpts(first){const gs={};exFor(gv('wb')).forEach(([p,n])=>(gs[p]=gs[p]||[]).push(n));
return`<option value="">${first}</option><option value="__new">✏️ 직접 입력...</option>`+Object.keys(gs).map(p=>`<optgroup label="${p}">${gs[p].map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('')}</optgroup>`).join('')}
function refreshEx(){const a=$('#f_mp'),b=$('#f_ep');if(a)a.innerHTML=exOpts('메인 운동 선택 (고른 부위만 보여요)');if(b)b.innerHTML=exOpts('+ 다른 종목 고르기 (고른 부위만 보여요)')}
function drawMain(){const e=$('#mainsel');if(e)e.innerHTML=wd.main.map(n=>`<button type="button" class="chip on" data-a="rmmain" data-n="${esc(n)}">${esc(n)} ×</button>`).join('')}
function drawSets(){const I=(i,j)=>`data-i="${i}" data-j="${j}"`;$('#sets').innerHTML=wd.ex.map((e,i,_a,st=stepFor(e.n))=>`<div class="exb">\
<div class="exh"><span><b>${esc(e.n)}</b> <button type="button" class="stk" data-a="stpk" data-i="${i}" aria-label="증량 단위 바꾸기">±${st}kg</button>\
<button type="button" class="stk" data-a="xhist" data-n="${esc(e.n)}">기록</button></span><span class="mvb">\
<button type="button" class="x" data-a="mvex" data-i="${i}" data-dir="-1" aria-label="위로" ${i===0?'disabled':''}>▲</button>\
<button type="button" class="x" data-a="mvex" data-i="${i}" data-dir="1" aria-label="아래로" ${i===wd.ex.length-1?'disabled':''}>▼</button>\
<button type="button" class="x" data-a="rmex" data-i="${i}" aria-label="종목 삭제">×</button></span>\
</div>${lastHint(e.n)}${e.sets.map((s,j)=>`<div class="sr">\
<button type="button" class="sk${s.t?' '+s.t:''}" data-a="skind" ${I(i,j)} aria-label="세트 종류 바꾸기">${s.t==='w'?'워밍업':s.t==='f'?'실패':(j+1)+'세트'}</button>\
<div class="stp"><button type="button" data-a="stp" data-f="w" data-s="${-st}" ${I(i,j)} aria-label="${st}kg 줄이기">−</button>\
<input inputmode="decimal" placeholder="kg" value="${esc(s.w)}" data-f="w" ${I(i,j)}>\
<button type="button" data-a="stp" data-f="w" data-s="${st}" ${I(i,j)} aria-label="${st}kg 늘리기">+</button></div><div class="stp">\
<button type="button" data-a="stp" data-f="r" data-s="-1" ${I(i,j)} aria-label="1회 줄이기">−</button>\
<input inputmode="numeric" placeholder="회" value="${esc(s.r)}" data-f="r" ${I(i,j)}>\
<button type="button" data-a="stp" data-f="r" data-s="1" ${I(i,j)} aria-label="1회 늘리기">+</button></div>\
<button type="button" class="x" data-a="rmset" ${I(i,j)} aria-label="세트 삭제">×</button></div>${(s.d||[]).map((q,k)=>`<div class="sr dr">\
<span>↳ 드롭</span><input inputmode="decimal" placeholder="kg" value="${esc(q.w)}" data-df="w" ${I(i,j)} data-k="${k}">\
<input inputmode="numeric" placeholder="회" value="${esc(q.r)}" data-df="r" ${I(i,j)} data-k="${k}">\
<button type="button" class="x" data-a="rmdrop" ${I(i,j)} data-k="${k}" aria-label="드롭 삭제">×</button>\
</div>`).join('')}${s.t==='w'?'':`<button type="button" class="cp dpb" data-a="adddrop" ${I(i,j)}>+ 드롭</button>`}`).join('')}<button type="button" class="cp" data-a="addset" data-i="${i}">+ 세트 추가</button>${e.cue==null?`<button type="button" class="cp" data-a="addcue" data-i="${i}">+ 큐잉 기록</button>`:`<label class="cue">큐잉 · 특이사항<textarea rows="2" data-cue="${i}" placeholder="예: 팔꿈치 고정, 내릴 때 천천히">${esc(e.cue)}</textarea>\
</label>`}</div>`).join('')}
function addCustomEx(name){const part=gv('wb')[0]||'';S.myex=S.myex||[];if(!S.myex.some(x=>x.name===name)){S.myex.push({name,part});sb.from('user_exercises').insert({user_id:OID(),name,part:part||null}).then(()=>{},()=>{})}}
function wdetail(id){const x=S.workouts.find(y=>String(y.id)===String(id));if(!x)return;const g={};(x.sets||[]).forEach(s=>{(g[s.n]=g[s.n]||[]).push(s)});
const N=v=>v==null||v===''||isNaN(+v)?0:+v,vol=(x.sets||[]).reduce((a,s)=>isWu(s)?a:a+N(s.w)*N(s.r),0),
ex=Object.keys(g).map((n,i)=>{const a=g[n],rm=Math.max(0,...a.map(s=>!isWu(s)&&N(s.w)>0&&N(s.r)>0?N(s.w)*(1+N(s.r)/30):0)),pt=partOf(n);let k=0;
return`<div class="exc"><div class="exh"><span class="no">${i+1}</span><div class="n">${esc(n)}${pt?`<small>${esc(pt)}</small>`:''}</div>\
</div>${rm?`<div class="rm">추정 1RM ${Math.round(rm*10)/10}kg</div>`:''}<table class="wtb"><tr><th>세트</th><th>무게</th><th>횟수</th>\
</tr>${a.map(s=>{if(!(s.dn>0)&&!isWu(s))k++;return`<tr><td class="s">${s.dn>0?'드롭':s.dn<0?SKN[s.dn]:k}</td><td>\
<b>${s.w!=null&&s.w!==''?esc(s.w)+'kg':'-'}</b></td><td><b>${s.r!=null&&s.r!==''?esc(s.r)+'회':'-'}</b></td></tr>`}).join('')}</table>${(a.find(s=>s.c)||{}).c?`<div class="cuen">큐잉 · ${esc(a.find(s=>s.c).c)}</div>`:''}${mxStrip(x,n)}</div>`}).join(''),
cd=(x.cardio||[]).map(c=>`<div class="row"><span class="n">${esc(c.n)}<small>${esc(c.i||'')}</small></span><b>${c.t?hms(c.t)+' ':''}${c.k?c.k+' kcal':''}</b></div>`).join(''),h3=t=>`<h3 class="wsec">${t}</h3>`;
$('#sp').innerHTML=`<h2>${esc(wName(x))}</h2><div class="mut" style="margin:-6px 0 8px">${md(x.d)}</div>\
<div>${[...wt(x),...(x.g||[]),...(x.b||[]),x.c?'컨디션 '+x.c:'',x.src==='apple'||x.ext?'애플워치':''].filter(Boolean).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>${wStats(x)}${x.n?`\
<p style="margin:10px 0 0"><b>메인</b> ${esc(x.n)}</p>`:''}${vol?`<div class="wvol"><small>총 운동 볼륨</small>\
<div>${Math.round(vol).toLocaleString('ko-KR')}<span> kg</span></div>\
</div>`:''}${ex?h3('웨이트')+ex:''}${cd?h3('유산소')+cd:''}${mxGeneral(x)}${x.notes?h3('수업 메모')+`<div class="wmemo">${hlText(x.notes)}</div>`:''}<div class="row" style="margin-top:10px">\
<span>소모 열량</span><b>${x.k||0} kcal</b></div><button class="save" data-a="wshare1" data-i="${x.id}" style="margin-top:12px">이 운동 이미지로 저장</button>\
<button class="save" data-a="wedit" data-i="${x.id}" style="margin-top:8px;background:var(--pt);color:var(--pine)">수정</button><button class="save" \
data-a="shut" style="margin-top:8px;background:none;color:var(--mut)">닫기</button>`;$('#sh').hidden=false;mxSign(x)}
const WPARTS=['하체','어깨','가슴','등','팔','복근'];
/* 검색어에서 부위(하체 등)와 컨디션(상·중·하, '컨디션 상')을 알아보고, 나머지는 글자 검색 */
function wParse(){const P=[],C=[],q=[];(wq||'').trim().split(/\s+/).filter(Boolean).forEach(w=>{const l=w.replace(/^컨디션/,'');if(WPARTS.includes(w))P.push(w);else if(w==='컨디션')return;else if(['상','중','하'].includes(l))C.push(l);else q.push(w.toLowerCase())});return{P,C,q}}
function wResHTML(){const{P,C,q}=wParse();if(!q.length&&!P.length&&!C.length)return'';
const hay=x=>[x.d,x.n,...(x.y||[]),...(x.g||[]),...(x.b||[]),x.c,x.c?'컨디션 '+x.c:'',x.notes,...(x.sets||[]).map(s=>s.n),...(x.cardio||[]).map(c=>c.n)].join(' ').toLowerCase();
const r=S.workouts.filter(x=>(!P.length||P.some(p=>(x.b||[]).includes(p)))&&(!C.length||C.includes(x.c))&&q.every(t=>hay(x).includes(t))).sort((a,b)=>a.d<b.d?1:-1);
return`<h3>검색 결과<span>${r.length}건</span></h3>`+(r.slice(0,100).map(x=>`<div class="row"><span class="n tap" data-a="wdet" data-i="${x.id}">${md(x.d)}, ${esc(wName(x))}<small>${[...(x.b||[]),x.c?'컨디션 '+x.c:''].join(', ')}</small></span><b>${x.k||0} kcal</b></div>`).join('')||'<p class="empty">검색 결과가 없어요.</p>')}
function wSearchBox(){return`<section class="card" id="wsb"><input id="wq" type="search" placeholder="부위·컨디션·종목 (예: 하체 상 스쿼트)" value="${esc(wq||'')}" autocomplete="off"></section><section class="card" id="wres">${wResHTML()}</section>`}
function wUpdate(){wq=($('#wq')||{value:''}).value.trim();const p=wParse(),on=!!(p.q.length||p.P.length||p.C.length),m=$('#main'),r=$('#wres');if(m)m.classList.toggle('wsearching',on);if(r)r.innerHTML=wResHTML()}
async function loadWx(){const uid=viewAs?viewAs.id:me.id,q=t=>fetchAll(t,uid);
try{const[a,b,c,mx]=await Promise.all([q('workout_sets'),q('workout_cardio'),q('user_exercises'),q('workout_media')]);S.myex=(!c.error&&c.data)||[];const st={},cd={};
(a.data||[]).forEach(r=>{(st[r.workout_id]=st[r.workout_id]||[]).push({n:r.exercise,no:r.set_no,w:r.weight_kg,r:r.reps,dn:r.drop_no||0,c:r.note||'',ts:Date.parse(r.created_at)||0})});
(b.data||[]).forEach(r=>{(cd[r.workout_id]=cd[r.workout_id]||[]).push({n:r.name,i:r.intensity,t:r.duration_sec!=null?r.duration_sec:(r.duration_min!=null?Math.round(r.duration_min*60):null),k:r.calories,ts:Date.parse(r.created_at)||0})});
const md2={};(mx.data||[]).forEach(r=>{(md2[r.workout_id]=md2[r.workout_id]||[]).push({id:r.id,ex:r.exercise||'',kind:r.kind,path:r.path,ts:Date.parse(r.created_at)||0})});
S.workouts.forEach(x=>{x.media=(md2[x.id]||[]).sort((p,q)=>p.ts-q.ts);x.sets=(st[x.id]||[]).sort((p,q)=>(p.ts-q.ts)||p.no-q.no||(p.dn||0)-(q.dn||0));x.cardio=(cd[x.id]||[]).sort((p,q)=>p.ts-q.ts)})}catch(e){}}
document.addEventListener('input',e=>{const t=e.target,d=t.dataset||{};
if(d.f&&d.i!=null&&d.j!=null&&wd.ex[+d.i])wd.ex[+d.i].sets[+d.j][d.f]=t.value;
else if(d.c&&d.i!=null&&wd.cd[+d.i])wd.cd[+d.i][d.c]=t.value;
else if(t.id==='wq')wUpdate()});
document.addEventListener('click',e=>{if(e.target.closest('[data-g="wb"] .chip'))refreshEx();});
document.addEventListener('change',e=>{const t=e.target;if(t.id!=='f_mp'&&t.id!=='f_ep')return;let v=t.value;if(!v)return;
if(v==='__new'){v=(prompt('종목 이름을 입력하세요')||'').trim();if(!v){refreshEx();return}addCustomEx(v)}
if(t.id==='f_mp'){if(!wd.main.includes(v))wd.main.push(v);drawMain()}else{addEx(v)}refreshEx()});

