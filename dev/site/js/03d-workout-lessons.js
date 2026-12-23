/* ===== 운동 기록 순서/부위/구분 개편, 유산소 조건부 표시, 수업 일정 ===== */
const CARDIO=['인클라인 걷기','러닝머신','사이클','스텝밀'];
function normCat(a){return(a||[]).map(v=>v==='Personal Training'?'PT':v).filter(v=>v!=='필라테스')}
function normParts(a){return(a||[]).flatMap(v=>v==='어깨 가슴'?['어깨','가슴']:[v]).filter(v=>v!=='유산소'&&v!=='필라테스')}
function wk(){const o=gv('wy').filter(v=>v!=='유산소');return o.length||!gv('wy').includes('유산소')?nv('k'):0}
function kTot(){const e=$('#ktot');if(!e)return;const w0=$('#cdwrap'),c=(w0&&w0.hidden?[]:wd.cd).reduce((t,x)=>t+(+x.k||0),0),ys=gv('wy'),o=ys.filter(v=>v!=='유산소'),hc=ys.includes('유산소'),w=wk(),l=$('#kl');if(l)l.hidden=hc&&!o.length;
const ps=[];if(o.length||!hc)ps.push((o.join('·')||'운동')+' '+w);if(hc)ps.push('유산소 '+c);e.innerHTML='총 소모 칼로리 <b>'+(w+c)+'</b> kcal <span class="mut">('+ps.join(' + ')+')</span>';dTot()}
function drawCd(){const w0=$('#cdwrap');if(w0&&!w0.hidden&&!wd.cd.length)wd.cd.push({n:'',i:'',t:'',k:''});const opt=(n,v)=>Array.from({length:n},(_,i)=>`<option value="${i}"${i===v?' selected':''}>${String(i).padStart(2,'0')}</option>`).join('');
const dl='<datalist id="cdl">'+CARDIO.concat((S.myex||[]).filter(x=>x.part==='유산소').map(x=>x.name)).map(n=>`<option value="${esc(n)}">`).join('')+'</datalist>';
$('#cd').innerHTML=dl+wd.cd.map((c,i)=>{const t=+c.t||0,h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return`<div class="cdr">\
<label class="sl">종류<input list="cdl" placeholder="예: 인클라인 걷기" value="${esc(c.n)}" data-c="n" data-i="${i}"></label>\
<label class="sl">강도<input placeholder="예: 경사 11 속도 4" value="${esc(c.i)}" data-c="i" data-i="${i}"></label><div class="sl">시간<div class="tsel">\
<select data-c="th" data-i="${i}" aria-label="시간">${opt(10,h)}</select>시간<select data-c="tm" data-i="${i}" aria-label="분">${opt(60,m)}</select>분<select data-c="ts" data-i="${i}" aria-label="초">${opt(60,s)}</select>초</div>\
</div><label class="sl">칼로리<input inputmode="decimal" placeholder="kcal" value="${esc(c.k)}" data-c="k" data-i="${i}"></label>\
<button type="button" class="x" data-a="rmcd" data-i="${i}" aria-label="삭제">×</button></div>`}).join('')}
function wForm(x){x=x||null;wd=x?{id:x.id,d:x.d,main:x.n?x.n.split(', '):[],ex:wGroup(x),cd:(x.cardio||[]).map(c=>({n:c.n,i:c.i||'',t:c.t==null?'':c.t,k:c.k==null?'':c.k}))}:{main:[],ex:[],cd:[]};
const cardio=x&&((x.y||[]).includes('유산소')||(x.cardio||[]).length),al=x?[]:autoLs(),ys=x?wt(x):[...new Set(al.map(l=>LK[l.kind]).filter(Boolean))];
$('#sp').innerHTML=
  `<h2 class="wsh" data-ws>`+
  `<span>${x&&!(WS&&WS.applying&&WS.isNew)?'운동 수정':'운동 기록'}</span><span class="wst" id="wsst" hidden></span></h2>`+
  `<label>종류 <small class="mut">수업 일정이 있으면 자동으로 골라요</small></label>${chips('wy',['웨이트','요가','필라테스','유산소','기타'],ys,1)}${!x&&al.length?`<div class="hint">${al.map(l=>l.h+':'+pad(l.m)+' '+l.kind+' 수업').join(', ')}이 있어서 종류를 골랐어요</div>`:''}`+
  `<div id="wpart" ${ys.includes('웨이트')?'':'hidden'}>`+
  `<label>부위 <small class="mut">고르면 자주 하는 종목이 나와요</small></label>${chips('wb',['하체','어깨','가슴','등','팔','복근'],x?x.b||[]:[],1)}<div id="exq" class="chips" style="margin:2px 0 8px"></div><div id="sets"></div><button type="button" class="save xadd" data-a="xopen">+ 운동 추가</button></div>`+
  `<details class="fold" id="wfold"><summary>구분 · 컨디션 · 칼로리 · 시간·심박 · 메모 <small id="wsum"></small></summary>`+
  `<label>구분</label>${chips('wg',['PT','개인 운동'],x?x.g||[]:(autoPT()?['PT']:[]),1)}${!x&&autoPT()?`<div class="hint">${autoPT().h}:${pad(autoPT().m)} PT 수업이 있어서 PT로 골랐어요${autoPT().no?' ('+autoPT().no+'회차)':''}</div>`:''}`+
  `<label>컨디션</label>${chips('wc',['상','중','하'],x&&x.c?[x.c]:[])}`+
  `<label id="kl">칼로리 (kcal)<input id="f_k" inputmode="decimal" value="${x&&x.k?Math.max(0,x.k-(x.cardio||[]).reduce((t,c)=>t+(+c.k||0),0))||'':''}"></label><div class="calc" id="ktot" style="margin:0 0 12px"></div>`+
  `<label>운동 시각 <small class="mut">수업 시각이나 기록한 시각이 자동으로 들어가요. 정렬과 이미지에 써요</small><input id="f_tm" type="time" data-d="${x?x.d:day}" value="${x?wHM(x.st||x.ts):al.length?pad(al[0].h)+':'+pad(al[0].m):wHM(Date.now())}"></label>`+
  `${duSel(x?wSec(x):0,ys)}<div class="calc" id="dtot" style="margin:0 0 12px" hidden></div>`+
  `<div class="g2">`+
  `<label>평균 심박<input id="f_hr" inputmode="numeric" value="${x&&x.hr?x.hr:''}"></label>`+
  `<label>강도 (1~10)<input id="f_ef" inputmode="numeric" value="${x&&x.ef?x.ef:''}"></label></div>`+
  `<label>거리 (km, 달리기·걷기 등)<input id="f_di" inputmode="decimal" value="${x&&x.di?x.di:''}"></label>`+
  `<div id="cdwrap" ${cardio?'':'hidden'}><h3 class="sh3">유산소</h3><div id="cd"></div><button type="button" class="cp" data-a="addcd">+ 유산소 하나 더 추가</button></div>`+
  `<label style="margin-top:14px">특이사항<textarea id="f_nt" rows="3" placeholder="메모할 내용이 있으면 적어요">`+
  `${x?esc(x.notes||''):''}</textarea></label>`+
  `</details>`+
  `${x?`<button class="save" data-a="uwork" data-i="${x.id}" data-cl="1">완료</button>`:'<button class="save" data-a="save" data-k="workout2" data-cl="1">완료</button>'}`;if(!x){wDoc0=J(wDoc());wRestore();wPreApply()}else if(!(WS&&WS.applying))wPlanLoad(x.id);refreshEx();drawMain();drawSets();drawCd();kTot();dTot();drawQex();wSum();$('#sh').hidden=false;if(!(WS&&WS.applying))wsOpen(x)}
/* 쓰던 운동 기록 임시저장: 새 기록을 쓰다 창을 닫아도 이 기기에 남겨 두고, 다시 열면 불러와요. 저장하면 지워져요 */
let wDoc0='';
const wdKey=()=>'wdraft:'+OID()+':'+day,wdIds=['k','tm','dh','dm','ds','hr','ef','di','nt'];
function wDraftSave(){try{if($('#sh').hidden)return;if(wsLive()&&WS.id)return wPlanSave(WS.id);if(!$('.save[data-k=workout2]'))return;const d={t:Date.now(),wd:{main:wd.main,ex:wd.ex,cd:wd.cd},g:{},f:{}};['wy','wg','wb','wc'].forEach(g=>d.g[g]=gv(g));wdIds.forEach(i=>{const e=$('#f_'+i);if(e)d.f[i]=e.value});
if(!wd.ex.length&&!(d.f.nt||'').trim()&&!wd.cd.some(c=>c.n||c.t||c.k))return localStorage.removeItem(wdKey());localStorage.setItem(wdKey(),JSON.stringify(d))}catch(_){}}
function wDraftClear(){try{localStorage.removeItem(wdKey())}catch(_){}}
function wRestore(){try{const d=JSON.parse(localStorage.getItem(wdKey())||'null');if(!d||Date.now()-d.t>3*864e5)return;wd.main=d.wd.main||[];wd.ex=d.wd.ex||[];wd.cd=d.wd.cd||[];
Object.keys(d.g).forEach(g=>document.querySelectorAll('[data-g="'+g+'"] .chip').forEach(b=>b.classList.toggle('on',d.g[g].includes(b.dataset.v))));
Object.keys(d.f).forEach(i=>{const e=$('#f_'+i);if(e)e.value=d.f[i]});const ys=d.g.wy||[];$('#wpart').hidden=!ys.includes('웨이트');$('#cdwrap').hidden=!ys.includes('유산소');duLbl();toast('쓰던 기록을 불러왔어요')}catch(_){}}
(()=>{let t;const q=()=>{clearTimeout(t);t=setTimeout(wDraftSave,500)};document.addEventListener('input',e=>{if(e.target.closest('#sp'))q()});document.addEventListener('click',e=>{if(e.target.closest('#sp'))q()})})();
document.addEventListener('click',e=>{if(e.target.closest('[data-g="wy"] .chip')){const wp=$('#wpart');if(wp)wp.hidden=!gv('wy').includes('웨이트');const w=$('#cdwrap');if(w){w.hidden=!gv('wy').includes('유산소');if(!w.hidden)drawCd();kTot()}duLbl();dTot()}});
/* 운동 시간 입력(시간·분·초)과 총 운동 시간 */
const duName=ys=>ys.includes('웨이트')||!ys.length?'웨이트 시간':'운동 시간';
function duSel(s,ys){const o=(n,v)=>Array.from({length:n},(_,i)=>`<option value="${i}"${i===v?' selected':''}>${pad(i)}</option>`).join('');
return`<div class="sl" style="margin-bottom:10px"><span id="dul" class="mut" style="font-size:13px">${duName(ys)}</span><div class="tsel"><select id="f_dh" aria-label="시간">${o(10,Math.floor(s/3600))}</select>시간<select id="f_dm" aria-label="분">${o(60,Math.floor(s%3600/60))}</select>분<select id="f_ds" aria-label="초">${o(60,s%60)}</select>초</div></div>`}
function duLbl(){const l=$('#dul');if(l)l.textContent=duName(gv('wy'))}
function dTot(){const e=$('#dtot');if(!e)return;const w=duSec(),w0=$('#cdwrap'),c=(w0&&w0.hidden?[]:wd.cd).reduce((t,x)=>t+(+x.t||0),0);e.hidden=!(w&&c);if(e.hidden)return;
e.innerHTML='총 운동 시간 <b>'+mTxt(Math.round((w+c)/60))+'</b> <span class="mut">('+esc(duName(gv('wy')).replace(' 시간',''))+' '+hms(w)+' + 유산소 '+hms(c)+')</span>'}
document.addEventListener('change',e=>{if(e.target.closest&&e.target.closest('.tsel'))setTimeout(dTot)});

/* 수업 일정 */
function sp(iso){const f=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(iso)).reduce((o,p)=>(o[p.type]=p.value,o),{});return{d:f.year+'-'+f.month+'-'+f.day,h:+f.hour,m:+f.minute}}
async function loadLessons(){const uid=viewAs?viewAs.id:me.id;try{const r=await sb.from('lessons').select('*').eq('member_id',uid).order('start_at');S.lessons=(r.data||[]).map(mapLesson)}catch(e){S.lessons=[]}}
function lessonsOn(k){return(S.lessons||[]).filter(l=>l.d===k&&l.status!=='cancelled').sort((x,y)=>x.h*60+x.m-(y.h*60+y.m))}
const SM={'예정':'scheduled','완료':'done','취소':'cancelled','노쇼':'noshow'},SR={scheduled:'예정',done:'완료',cancelled:'취소',noshow:'노쇼'};
function otCount(ym,ex){return(S.lessons||[]).filter(l=>l.kind==='OT'&&l.status!=='cancelled'&&l.d.slice(0,7)===ym&&String(l.id)!==String(ex)).length}
/* 수업 종류 색: PT·OT는 웨이트와 같은 색, 요가·필라테스·기타는 운동 기록과 같은 색 */
/* 등록 정보에 맞춰 PT 또는 OT 하나만 보여줘요: PT 횟수가 있으면 PT, 회원권만 있으면 OT, 등록 정보가 없으면 둘 다 */
const ptKinds=()=>{const p=S.pt;return p&&p.total!=null?['PT']:p&&p.mem_end?['OT']:['PT','OT']};
const lDot=l=>`<i class="ld" style="background:${wcol(l.kind)}"></i>`;
function lsTxt(l){return pad(l.h)+'시 '+pad(l.m)+'분 '+l.kind+(l.no?' '+l.no+'회차':' 수업')+(l.status==='done'?' · 완료':l.status==='noshow'?' · 노쇼':'')}
function lessonCard(){const a=lessonsOn(day);if(!a.length)return'';return`<section class="card"><h3>${day===baseDay()?'오늘 수업':md(day)+' 수업'}</h3>${a.map(l=>`<div class="row"><span class="n"><b>${lDot(l)}${lsTxt(l)}</b>${l.memo?`<small>${esc(l.memo)}</small>`:''}</span>${wlogOk(l)?`<button type="button" class="cp" data-a="wlog">일지 쓰기</button>`:''}</div>`).join('')}</section>`}
/* 수업 시간이 지났고 그날 PT 일지가 아직 없으면 '일지 쓰기' 버튼을 보여요 */
function wlogOk(l){if(isRO()||day!==baseDay()||!['PT','OT'].includes(l.kind)||l.status==='cancelled'||l.status==='noshow')return false;const n=sp(new Date().toISOString());if(n.h*60+n.m<l.h*60+l.m)return false;return!dw(day).some(w=>(w.g||[]).includes('PT'))}
function lessonForm(l){l=l||null;$('#sp').innerHTML=`<h2>${l?'수업 일정 수정':'수업 일정 등록'}</h2>\
<label>날짜<input id="f_ld" type="date" value="${l?l.d:(tab()==='schedule'?(sday||day):day)}"></label>\
<label>시간${tp5('lt',l?pad(l.h)+':'+pad(l.m):'10:00')}</label>\
<label>수업 종류</label>${chips('lk',[...new Set([...ptKinds(),...(l&&(l.kind==='PT'||l.kind==='OT')?[l.kind]:[])])].sort().reverse().concat(['요가','필라테스','기타']),[l?l.kind:ptKinds()[0]])}<label>회차 (선택, 지난 PT 다음 회차가 자동으로 들어가요)<input id="f_ln" inputmode="numeric" placeholder="예: 12" value="${l&&l.no?l.no:nextNo('PT')}" data-auto="${l?'0':'1'}">\
</label>${l?'<label>상태</label>'+chips('ls',['예정','완료','취소','노쇼'],[SR[l.status]||'예정']):''}<label>메모 (선택)<input id="f_lm" value="${l?esc(l.memo):''}">\
</label>${l?`<button class="save" data-a="ulesson" data-i="${l.id}">저장</button><button class="save" data-a="dlesson" data-i="${l.id}" \
style="background:none;color:var(--fat);margin-top:0">삭제</button>`:'<button class="save" data-a="save" data-k="lesson">저장</button>'}`;$('#sh').hidden=false}
async function ulesson(id){const l=(S.lessons||[]).find(x=>String(x.id)===String(id));if(!l)return;if(!fv('ld')||!fv('lt'))return toast('날짜와 시간을 입력해 주세요');
const kind=gv('lk')[0]||'PT',o={start_at:fv('ld')+'T'+fv('lt')+':00+09:00',kind,session_no:parseInt(fv('ln'))||null,memo:fv('lm')||null,...(gv('ls')[0]?{status:SM[gv('ls')[0]]}:{})};if(kind==='OT'&&otCount(fv('ld').slice(0,7),l.id)>=OTMAX)return toast('OT는 한 달에 '+OTMAX+'회까지만 등록할 수 있어요');const r=await sb.from('lessons').update(o).eq('id',l.id);if(r.error)throw r.error;
const q=sp(o.start_at);Object.assign(l,{d:q.d,h:q.h,m:q.m,kind,no:o.session_no,memo:o.memo||''},o.status?{status:o.status}:{});sday=q.d;cmS=sday.slice(0,7);closeS();render();toast('저장했어요')}
async function dlesson(id){const r=await sb.from('lessons').delete().eq('id',id);if(r.error)throw r.error;S.lessons=(S.lessons||[]).filter(x=>String(x.id)!==String(id));closeS();render();toast('삭제했어요')}

