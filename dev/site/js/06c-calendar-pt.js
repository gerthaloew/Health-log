/* ===== 트레이너 수업 캘린더, 계정 화면 정리 ===== */
var SHOW_REG=false,dView='list',cM='',cSel='',CL=[];
function dTabs(){return`<div class="dtabs"><button data-a="dview" data-v="list" class="${dView==='list'?'on':''}">오늘 현황</button><button data-a="dview" data-v="wk" class="${dView==='wk'?'on':''}">주간 요약</button><button data-a="dview" data-v="cal" class="${dView==='cal'?'on':''}">수업 캘린더</button>${SHOW_REG?`<button data-a="dview" data-v="reg" class="${dView==='reg'?'on':''}">등록 관리${regN()?' ('+regN()+')':''}</button>`:''}</div>`}
function mAdd(ym,n){const[y,m]=ym.split('-').map(Number),d=new Date(Date.UTC(y,m-1+n,1));return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)}
var HOL={},cWarn='';
async function loadCal(){if(!cM)cM=baseDay().slice(0,7);if(!cSel)cSel=baseDay();
const r=await qAll(()=>sb.from('lessons').select('*').gte('start_at',cM+'-01T00:00:00+09:00').lt('start_at',mAdd(cM,1)+'-01T00:00:00+09:00').order('start_at').order('id'));
const nm={};(me.members||[]).forEach(m=>nm[m.id]=m.display_name);
CL=(r.data||[]).filter(l=>nm[l.member_id]&&(l.kind==='PT'||l.kind==='OT')).map(l=>{const q=sp(l.start_at);return{id:l.id,mid:l.member_id,name:nm[l.member_id]||'회원',d:q.d,h:q.h,m:q.m,kind:l.kind,no:l.session_no,st:l.status,by:l.trainer_id?'트레이너 등록':'회원 등록'}});
HOL={};try{const h=await sb.from('trainer_holidays').select('day,note').eq('trainer_id',me.id).gte('day',cM+'-01').lt('day',mAdd(cM,1)+'-01');(Array.isArray(h.data)?h.data:[]).forEach(x=>HOL[x.day]=x.note||'휴무')}catch(e){}}
function clash(l,list){return l.st!=='cancelled'&&list.some(o=>o.id!==l.id&&o.st!=='cancelled'&&o.d===l.d&&Math.abs((o.h*60+o.m)-(l.h*60+l.m))<50)}
function calDashHTML(){if(!cM)cM=baseDay().slice(0,7);const[y,m]=cM.split('-').map(Number),first=new Date(Date.UTC(y,m-1,1)).getUTCDay(),dim=new Date(Date.UTC(y,m,0)).getUTCDate(),today=baseDay();
let g='日月火水木金土'.split('').map((_,i)=>'<div class="wd">'+'일월화수목금토'[i]+'</div>').join('');
for(let i=0;i<first;i++)g+='<div class="cd off"></div>';
for(let d=1;d<=dim;d++){const k=cM+'-'+pad(d),all=CL.filter(l=>l.d===k),a=all.filter(l=>l.st!=='cancelled'),hol=HOL[k],cl=a.some(l=>clash(l,a));g+=`<button class="cd ${k===today?'td':''} ${k===cSel?'sel':''} ${hol?'hol':''}" data-a="cdsel" data-d="${k}">\
<b>${d}${hol?' <em>휴무</em>':''}${cl?' <em class="clash">⚠</em>':''}</b>${a.length?`<i>${a.length}건</i>`:''}${a.slice(0,2).map(l=>`<span \
class="pl">${l.h}시 ${esc(l.name)}</span>`).join('')}${a.length>2?`<span class="pl">+${a.length-2}건</span>`:''}</button>`}
const sel=CL.filter(l=>l.d===cSel).sort((x,z)=>x.h*60+x.m-(z.h*60+z.m)),act=sel.filter(l=>l.st!=='cancelled');
return`<div class="cnav"><button data-a="cmprev" aria-label="이전 달">‹</button><b>${y}년 ${m}월</b><button data-a="cmnext" aria-label="다음 달">›</button>\
</div><div class="mcal">${g}</div>\
<h3 style="margin:16px 0 0;display:flex;justify-content:space-between;align-items:center;gap:6px">${md(cSel)} 수업 ${act.length}건<span>\
<button class="cp" data-a="holtog">${HOL[cSel]?'휴무 해제':'휴무일로 지정'}</button> <button class="cp" data-a="cnew">+ 수업 등록</button></span></h3>${HOL[cSel]?'\
<p class="mut" style="margin:6px 0 0">이 날은 휴무일이에요. 수업을 등록하면 경고가 떠요.</p>':''}${sel.map(l=>`<div class="lrow${l.st==='cancelled'?' off':''}"><span>\
<b>${pad(l.h)}:${pad(l.m)}</b> ${esc(l.name)}<small class="mut"> · ${esc(l.kind||'PT')}${l.no?' '+l.no+'회차':''} · ${l.by}</small>${clash(l,sel)?' <em class="clash">⚠ 시간 겹침</em>':''}</span>\
<span style="display:flex;gap:6px;align-items:center">\
<select class="lst" data-i="${l.id}" aria-label="수업 상태">${['예정','완료','취소','노쇼'].map(x=>`<option${SR[l.st]===x?' selected':''}>${x}</option>`).join('')}</select>\
<button class="cp" data-a="vm" data-i="${l.mid}">기록</button></span></div>`).join('')||'<p class="empty">이 날은 수업이 없어요.</p>'}`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b||viewAs)return;const a=b.dataset.a;
if(a==='dview'){dView=b.dataset.v;if(dView==='wk'){renderDash();try{await loadWeek()}catch(x){WK=null}}if(dView==='cal'){cM=cM||baseDay().slice(0,7);renderDash();try{await loadCal()}catch(x){CL=[]}}renderDash()}
if(a==='cmprev'||a==='cmnext'){cM=mAdd(cM,a==='cmnext'?1:-1);cSel=cM+'-01';try{await loadCal()}catch(x){CL=[]}renderDash()}
if(a==='cdsel'){cSel=b.dataset.d;renderDash()}
if(a==='drefresh'&&dView==='cal'){try{await loadCal()}catch(x){}renderDash()}if(a==='drefresh'&&dView==='wk'){try{await loadWeek()}catch(x){WK=null}renderDash()}});
async function checkLink(){if(me.p&&me.p.role==='member'&&!me.p.staff_consent)consentSheet()};
/* ===== PT 횟수, 한줄평, 캘린더에서 수업 등록 ===== */
var PTM={},OTM={},rFil='target',REGH=null;
const OTMAX=2;
const ymd=k=>k?k.slice(0,4)+'.'+k.slice(5,7)+'.'+k.slice(8,10):'';
function dLeft(e){return Math.round((Date.parse(e+'T00:00:00Z')-Date.parse(baseDay()+'T00:00:00Z'))/864e5)}
function ptLeft(x){return x&&x.total!=null?Math.max(x.total-x.used,0):null}
function regInfo(id){const x=PTM[id]||{},left=ptLeft(x),dl=x.end?dLeft(x.end):null,ym=baseDay().slice(0,7),ot=OTM[id]||0,left1=x.total!=null?Math.max(x.total-(x.used1||0),0):null;
return{x,left,left1,dl,ot,exp:!!x.end&&x.end.slice(0,7)===ym,ended:dl!=null&&dl<0&&x.end.slice(0,7)<ym,low:left!=null&&left<5,soon:left!=null&&left<10,tgt:(!!x.end&&x.end.slice(0,7)===ym)||(left1!=null&&left1<5),none:x.total==null&&!x.end}}
/* 수업권(등록 이력)별 사용 횟수: '우선 사용' 수업권부터, 나머지는 오래된 것부터 차감해요. 이력 합계가 총 횟수와 다르면 나누지 않아요 */
function payAlloc(h,used,total){if(!Array.isArray(h)||!h.length||total==null||h.reduce((s,y)=>s+(y.pt_count||0),0)!==total)return null;
const o=[...h].sort((a,b)=>(b.use_first?1:0)-(a.use_first?1:0)||String(a.paid_at).localeCompare(String(b.paid_at))||String(a.created_at||'').localeCompare(String(b.created_at||'')));
let r=used||0,cur=false;return o.map(y=>{const c=y.pt_count||0,u=Math.min(r,c),left=c-u,inUse=left>0&&!cur;r-=u;if(inUse)cur=true;return{...y,c,u,left,inUse}})}
/* 지금 회원권 전체를 막대 하나로: 채운 만큼 사용, 점선은 다음 수업권으로 넘어가는 자리(차감 순서) */
function ptBar(h,used,total){if(!total)return'';const pc=n=>Math.min(n/total*100,100).toFixed(2)+'%';let s=0;const cut=(payAlloc(h,used,total)||[]).slice(0,-1).map(y=>`<u style="left:${pc(s+=y.c)}"></u>`).join('');
return`<div class="ptbar"><div class="bar"><i style="width:${pc(used)}"></i></div>${cut}</div><small class="ptuse">${total}회 중 ${used}회 사용</small>`}
function payHTML(h,used,total,mid,edit){const a=payAlloc(h,used,total);if(!a)return null;const on=a.filter(y=>y.left>0),dn=a.filter(y=>y.left<=0);
const nm=y=>esc(y.note||'결제')+' · '+y.c+'회',dt=y=>ymd(y.paid_at);
const btn=y=>edit?`<button class="cp${y.use_first?' on':''}" data-a="payfirst" data-p="${y.use_first?'':y.id}" data-i="${mid}">우선 사용${y.use_first?' ✓':''}</button>`:y.use_first?'<span class="tag">우선 사용</span>':'';
return on.map(y=>`<div class="pay${y.inUse?' cur':''}"><div class="row"><span class="n"><b>${nm(y)}</b>${y.inUse?' <span class="tag">사용 중</span>':''}<small>${dt(y)}</small></span>${btn(y)}</div>\
<div class="bar"><i style="width:${Math.round(y.u/y.c*100)}%"></i></div><small>${y.u}회 사용 · <b>${y.left}회 남음</b></small></div>`).join('')+(dn.length?`<details class="fold"><summary>사용완료<small>${dn.length}개</small></summary>\
${dn.map(y=>`<div class="pay done"><div class="row"><span class="n"><b>${nm(y)}</b><small>${dt(y)}</small></span><span class="tag">사용완료</span></div></div>`).join('')}</details>`:'')+(edit?'<p class="mut">"우선 사용"으로 정한 수업권부터 빠지고, 나머지는 오래된 것부터 빠져요.</p>':'')}
/* 앱을 쓰기 전에 다 쓴 지난 회원권(past): 남은 횟수·차감에는 넣지 않고, 목록과 누적 횟수에만 보여요 */
function pastPT(h){return(h||[]).filter(y=>y.past).sort((a,b)=>String(b.mem_end).localeCompare(String(a.mem_end)))}
function ptSum(h,used){const a=pastPT(h);if(!a.length)return'';return`<p class="ptsum">지금까지 받은 PT ${a.reduce((s,y)=>s+(y.pt_count||0),used||0)}회</p>`}
function pastHTML(h){const a=pastPT(h);return a.length?`<details class="fold"><summary>지난 회원권<small>${a.length}개</small></summary>${a.map(y=>`<div class="pay done"><div class="row"><span class="n">\
<b>${esc(y.note||'PT')} · ${y.pt_count}회</b><small>${ymd(y.mem_start)} ~ ${ymd(y.mem_end)}</small></span><span class="tag">사용완료</span></div></div>`).join('')}</details>`:''}
function memTxt(dl,end){return dl==null?'':dl<0?'만료됨 ('+ymd(end)+')':dl===0?'오늘 만료':'D-'+dl+' ('+ymd(end)+')'}
function dPT(id){const r=regInfo(id);return`<span data-l="회원권" class="${r.ended||r.exp?'no':''}">${r.x.end?memTxt(r.dl,r.x.end):'미입력'}${r.left!=null?` · PT ${r.left}/${r.x.total}회`:` · OT ${r.ot}/${OTMAX}회`}</span>`}
async function loadPT(){PTM={};OTM={};try{const p=await sb.from('pt_packages').select('member_id,total,mem_start,mem_end');(Array.isArray(p.data)?p.data:[]).forEach(r=>PTM[r.member_id]={total:r.total,start:r.mem_start,end:r.mem_end,used:0,used1:0});
const ym=baseDay().slice(0,7),ms=Date.parse(ym+'-01T00:00:00+09:00'),u=await qAll(()=>sb.from('lessons').select('member_id,kind,status,start_at').eq('kind','PT').lt('start_at',new Date().toISOString()).order('start_at').order('id'));
(u.data||[]).forEach(r=>{if(r.status==='cancelled'||!PTM[r.member_id])return;PTM[r.member_id].used++;if(Date.parse(r.start_at)<ms)PTM[r.member_id].used1++});
const o=await qAll(()=>sb.from('lessons').select('member_id,status,start_at').eq('kind','OT').gte('start_at',ym+'-01T00:00:00+09:00').lt('start_at',mAdd(ym,1)+'-01T00:00:00+09:00').order('start_at').order('id'));
(o.data||[]).forEach(r=>{if(r.status!=='cancelled')OTM[r.member_id]=(OTM[r.member_id]||0)+1})}catch(e){}}
async function loadDash(){await _loadDashBase();await loadPT()};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
if(a==='ptset'&&viewAs){const p=S.pt||{};$('#sp').innerHTML=`<h2>${esc(viewAs.name)}님 회원권 · PT</h2>\
<label>회원권 시작일<input id="f_ms" type="date" value="${p.mem_start||''}"></label><label>회원권 종료일<input id="f_me" type="date" value="${p.mem_end||''}">\
</label><label>PT 총 등록 횟수<input id="f_pt" inputmode="numeric" value="${p.total!=null?p.total:''}" placeholder="예: 20 (없으면 비워두세요)"></label>\
<p class="mut">PT를 재등록하면 지금까지 등록한 횟수를 모두 합쳐서 입력해 주세요. 진행한 횟수는 지난 PT 일정에서 자동으로 세요.</p><button class="save" data-a="ptsave">저장</button>`;$('#sh').hidden=false}
if(a==='ptsave'&&viewAs){if(busy)return;const tv=fv('pt'),t=tv===''?null:parseInt(tv);if(t!=null&&(isNaN(t)||t<0))return toast('횟수를 숫자로 입력해 주세요');
if(fv('ms')&&fv('me')&&fv('me')<fv('ms'))return toast('종료일이 시작일보다 빨라요');busy=true;try{const row={member_id:viewAs.id,trainer_id:me.id,
total:t,mem_start:fv('ms')||null,mem_end:fv('me')||null,updated_at:new Date().toISOString()},r=await sb.from('pt_packages').upsert(row);
if(r.error)throw r.error;S.pt={total:t,mem_start:row.mem_start,mem_end:row.mem_end};closeS();render();toast('저장했어요')}catch(err){
toast(saveErr(err))}finally{busy=false}}
if(a==='olset'&&viewAs){const n=(S.notes||[]).find(x=>x.kind==='oneline'&&x.note_date===day);$('#sp').innerHTML=`<h2>${md(day)} 한줄평</h2><label>${esc(viewAs.name)}님께<input id="f_ol" maxlength="80" value="${n?esc(n.body):''}" placeholder="오늘 운동 정말 좋았어요!"></label><p class="mut">회원의 오늘 탭에 바로 보여요. 비우고 저장하면 삭제돼요.</p><button class="save" data-a="olsave">저장</button>`;$('#sh').hidden=false}
if(a==='olsave'&&viewAs){if(busy)return;busy=true;try{const t=fv('ol'),n=(S.notes||[]).find(x=>x.kind==='oneline'&&x.note_date===day&&x.author_id===me.id);
if(n&&!t){const r=await sb.from('trainer_notes').delete().eq('id',n.id);if(r.error)throw r.error;S.notes=S.notes.filter(x=>x!==n)}
else if(n){const r=await sb.from('trainer_notes').update({body:t}).eq('id',n.id);if(r.error)throw r.error;n.body=t}
else if(t){const r=await sb.from('trainer_notes').insert({member_id:viewAs.id,author_id:me.id,note_date:day,body:t,kind:'oneline'}).select().single();if(r.error)throw r.error;S.notes=[r.data,...(S.notes||[])]}
closeS();render();toast('저장했어요')}catch(err){toast(saveErr(err))}finally{busy=false}}
if(a==='cnew'&&!viewAs){const ms=me.members||[];if(!ms.length)return toast('연결된 회원이 없어요');$('#sp').innerHTML=`<h2>${md(cSel)} 수업 등록</h2>\
<label>회원<select id="f_cm">${ms.map(m=>`<option value="${m.id}">${esc(m.display_name)}</option>`).join('')}</select></label>\
<label>시간${tp5('ct','10:00')}</label><div id="ckw">${ckChips((ms[0]||{}).id)}</div>\
<label>회차 (PT만, 비우면 자동)<input id="f_cn" inputmode="numeric" placeholder="자동"></label><label>메모 (선택)<input id="f_cx"></label><button class="save" data-a="csave">저장</button>`;$('#sh').hidden=false}
if(a==='csave'&&!viewAs){if(busy)return;if(!fv('ct'))return toast('시간을 입력해 주세요');busy=true;try{const kind=gv('ck')[0]||'PT',mid=fv('cm'),at=cSel+'T'+fv('ct')+':00+09:00';let no=kind==='PT'?(parseInt(fv('cn'))||null):null;
const hh=+fv('ct').slice(0,2)*60+ +fv('ct').slice(3,5),warn=[];if(HOL[cSel])warn.push('휴무일이에요');const cf=CL.filter(l=>l.d===cSel&&l.st!=='cancelled'&&Math.abs(l.h*60+l.m-hh)<50);if(cf.length)warn.push(cf.map(l=>pad(l.h)+':'+pad(l.m)+' '+l.name).join(', ')+' 수업과 시간이 겹쳐요');
if(warn.length&&cWarn!==mid+at){cWarn=mid+at;busy=false;return toast(warn.join(' / ')+'. 그래도 등록하려면 저장을 한 번 더 눌러 주세요')}
if(kind==='OT'){const ym=cSel.slice(0,7),c=await sb.from('lessons').select('id',{count:'exact',head:true}).eq('member_id',mid).eq('kind','OT').neq('status','cancelled').gte('start_at',ym+'-01T00:00:00+09:00').lt('start_at',mAdd(ym,1)+'-01T00:00:00+09:00');if((c.count||0)>=OTMAX){busy=false;return toast('이 회원은 '+ym.slice(5)+'월 OT를 이미 '+OTMAX+'회 사용했어요')}}
if(kind==='PT'&&!no){const c=await sb.from('lessons').select('id',{count:'exact',head:true}).eq('member_id',mid).eq('kind','PT').neq('status','cancelled').lt('start_at',at);no=(c.count||0)+1}
const r=await sb.from('lessons').insert({member_id:mid,trainer_id:me.id,start_at:at,kind,session_no:no,memo:fv('cx')||null,status:'scheduled'});if(r.error)throw r.error;
cWarn='';closeS();try{await loadCal();await loadPT()}catch(x){}renderDash();toast('수업을 등록했어요')}catch(err){toast('등록하지 못했어요: '+(err.message||''))}finally{busy=false}}
});

function regTargets(){return(me.members||[]).map(m=>({m,r:regInfo(m.id)}))}
function regN(){return regTargets().filter(t=>t.r.tgt).length}
function regHTML(){const all=regTargets(),ym=baseDay().slice(0,7),mo=+ym.slice(5),F={all:['전체',()=>true],target:['등록 대상',t=>t.r.tgt],exp:[mo+'월 만료',t=>t.r.exp],soon:['PT 10회 미만',t=>t.r.soon],ended:['만료됨',t=>t.r.ended],none:['데이터 미등록',t=>t.r.none]};
const n=k=>all.filter(F[k][1]).length,rows=all.filter(F[rFil][1]).sort((a,b)=>(a.r.dl==null?9999:a.r.dl)-(b.r.dl==null?9999:b.r.dl));
const tiles=`<div class="tiles"><div class="tile${n('target')?' warn':''}"><span>등록 대상 (${mo}월)</span><b>${n('target')}<small>명</small></b></div><div class="tile${n('exp')?' warn':''}"><span>${mo}월 만료</span><b>${n('exp')}<small>명</small></b></div><div class="tile"><span>PT 10회 미만</span><b>${n('soon')}<small>명</small></b></div><div class="tile"><span>만료됨</span><b>${n('ended')}<small>명</small></b></div></div>`;
const fl=`<div class="chips" style="margin-bottom:8px">${Object.keys(F).map(k=>`<button type="button" class="chip${rFil===k?' on':''}" data-a="rfil" data-v="${k}">${F[k][0]}</button>`).join('')}<button type="button" class="dreg" data-a="regpick">+ 회원권 입력</button></div>${rFil==='target'?'<p class="mut" style="margin:0 0 10px;font-size:12px">등록 대상 = 이번 달 회원권 만료 + 월초(1일) 기준 PT 5회 미만</p>':''}`;
return tiles+fl+(rows.map(t=>{const r=t.r,tag=r.ended?'만료됨':r.tgt?'등록 대상':r.soon?'곧 소진':r.none?'미등록':'';return`<div style="margin-bottom:10px">\
<button class="mc${r.tgt?' att':''}" data-a="regh" data-i="${t.m.id}" data-n="${esc(t.m.display_name)}"><div class="mh">\
<b>${esc(t.m.display_name)}${cyb(t.m.id)}</b><span class="tg">${tag}</span></div><div class="ml"><span>회원권</span>\
<b class="${r.ended||r.exp?'no':''}">${r.x.end?(r.x.start?ymd(r.x.start)+' ~ ':'~ ')+ymd(r.x.end)+' · '+memTxt(r.dl,r.x.end).replace(/ \(.*/,''):'미입력'}</b>\
</div><div class="ml"><span>PT 남은 횟수</span><b class="${r.low?'no':''}">${r.left!=null?r.left+' / '+r.x.total+'회':'미입력'}</b>\
</div>${r.left1!=null?`<div class="ml"><span>월초(1일) 기준</span><b class="${r.left1<5?'no':''}">${r.left1}회</b>\
</div>`:''}${r.left==null?`<div class="ml"><span>이번 달 OT</span><b>${r.ot} / ${OTMAX}회</b></div>`:''}</button></div>`}).join('')||'<p class="empty">해당하는 회원이 없어요.</p>')}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b||viewAs)return;const a=b.dataset.a;
if(a==='rfil'){rFil=b.dataset.v;renderDash()}
if(a==='vm')closeS();
if(a==='regh'){const id=b.dataset.i,n=b.dataset.n,x=PTM[id]||{},r=regInfo(id);$('#sp').innerHTML=`<h2>${esc(n)}님 등록 내역</h2><div class="row">\
<span>회원권</span><b>${x.end?(x.start?ymd(x.start)+' ~ ':'~ ')+ymd(x.end):'미입력'}</b></div><div class="row"><span>PT</span>\
<b>${r.left!=null?r.left+' / '+x.total+'회 남음':'미입력'}</b></div><h3 style="margin:16px 0 4px">수업권 · 차감 순서</h3><div id="rhl"><p class="mut">불러오는 중…</p></div>\
<button class="save" data-a="regpick" data-i="${id}">재등록 · 수정</button><button class="cp" style="margin-top:12px" data-a="vm" data-i="${id}" data-n="${esc(n)}">회원 상세 보기 ›</button>`;$('#sh').hidden=false;
let h;try{const q=await sb.from('pt_payments').select('id,paid_at,pt_count,mem_start,mem_end,note,use_first,past,created_at').eq('member_id',id).order('paid_at',{ascending:false}).order('created_at',{ascending:false});if(q.error)throw q.error;h=Array.isArray(q.data)?q.data:[]}catch(_){h=null}
const el=$('#rhl');if(!el)return;REGH={id,h};const pv=h;if(h)h=h.filter(y=>!y.past);const ph=h&&payHTML(h,x.used,x.total,id,true);el.innerHTML=ptSum(pv,x.used)+(ph?ph:h===null?'<p class="mut">이력을 불러오지 못했어요.</p>':h.length?h.map(y=>`<div class="row"><span class="n"><b>${ymd(y.paid_at)} · +${y.pt_count||0}회</b><small>${esc([y.note,y.mem_end?'회원권 ~ '+ymd(y.mem_end):''].filter(Boolean).join(' · '))}</small></span></div>`).join(''):'<p class="mut">아직 기록된 결제 이력이 없어요. 재등록을 저장하면 여기에 쌓여요.</p>')+pastHTML(pv)}
if(a==='payfirst'){if(busy)return;const mid=b.dataset.i,pid=b.dataset.p;busy=true;try{let r=await sb.from('pt_payments').update({use_first:false}).eq('member_id',mid).eq('use_first',true);if(r.error)throw r.error;
if(pid){r=await sb.from('pt_payments').update({use_first:true}).eq('id',pid);if(r.error)throw r.error}
[REGH&&REGH.id===mid?REGH.h:null,OID()===mid?S.pay:null].forEach(l=>(l||[]).forEach(y=>y.use_first=!!pid&&y.id===pid));
const el=$('#rhl');if(el&&REGH&&REGH.id===mid){const c=payHTML(REGH.h.filter(y=>!y.past),(PTM[mid]||{}).used,(PTM[mid]||{}).total,mid,true);if(c)el.innerHTML=ptSum(REGH.h,(PTM[mid]||{}).used)+c+pastHTML(REGH.h)};if(OID()===mid&&!el)render();toast(pid?'이 수업권부터 사용해요':'우선 사용을 풀었어요')}catch(err){toast(saveErr(err))}finally{busy=false}}
if(a==='dview'&&b.dataset.v==='reg'){await loadPT();renderDash()}});

