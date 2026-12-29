/* ===== 트레이너 메모 / 수업 후 피드백 ===== */
const isStaff=()=>me&&['trainer','admin'].includes(me.p.role);
async function loadNotes(){try{const r=await sb.from('trainer_notes').select('*').eq('member_id',OID()).order('note_date',
{ascending:false}).order('created_at',{ascending:false}).limit(30);S.notes=r.error?[]:(r.data||[])}catch(e){S.notes=[]}try{
const p=await sb.from('pt_packages').select('total,mem_start,mem_end').eq('member_id',OID()).maybeSingle();S.pt=p.data||null}
catch(e){S.pt=null}try{const h=await sb.from('pt_payments').select('*').eq('member_id',OID()).order('paid_at',{ascending:false}).order('created_at',
{ascending:false});S.pay=Array.isArray(h.data)?h.data:[]}catch(e){S.pay=[]}}
function ptUsed(){const n=sp(new Date().toISOString()),k=n.d+pad(n.h)+pad(n.m);return(S.lessons||[]).filter(l=>l.kind==='PT'&&l.status!=='cancelled'&&(l.d+pad(l.h)+pad(l.m))<k).length}
/* 회원의 등록 상태에 맞춰 PT만 / OT만 보여주고, 아직 등록이 없으면 둘 다 */
function ckChips(mid){const p=PTM[mid]||{},k=p.total!=null?['PT']:p.end?['OT']:['PT','OT'];return'<label>수업 종류</label>'+chips('ck',[...k,'요가','필라테스','기타'],[k[0]])}
function otThisMonth(){const ym=baseDay().slice(0,7);return(S.lessons||[]).filter(l=>l.kind==='OT'&&l.status!=='cancelled'&&l.d.slice(0,7)===ym).length}
function ptCard(){const st=isStaff()&&viewAs,p=S.pt;if(!p&&!st)return'';const u=ptUsed(),t=p&&p.total!=null?p.total:null,dl=p&&p.mem_end?dLeft(p.mem_end):null,ot=otThisMonth(),h=(S.pay||[]).filter(y=>!y.past);
const mem=p&&p.mem_end?`<div class="row"><span>회원권</span><b${dl!=null&&dl<=30?' style="color:var(--fat)"':''}>${p.mem_start?ymd(p.mem_start)+' ~ ':'~ '}${ymd(p.mem_end)} <small>${memTxt(dl,p.mem_end).replace(/ \(.*/,'')}</small></b></div>`:'';
const pt=t!=null?`<div class="row"><span>PT 남은 횟수</span><b${t-u<5?' style="color:var(--fat)"':''}>${Math.max(t-u,0)}회 <small>(총 ${t}회 중 ${u}회 진행)</small></b></div>`:'';
return`<section class="card">\
<h3>회원권 · PT${st?'<button class="cp" data-a="ptset">'+(p?'수정':'설정')+'</button>':''}</h3>${mem}${pt}${ptSum(S.pay,u)}${t==null?`<div class="row"><span>이번 달 OT</span>\
<b>${ot} / ${OTMAX}회 <small>(회원권 등록 시 월 ${OTMAX}회 무료)</small></b></div>`:''}${!p?'\
<p class="empty">아직 등록 정보가 없어요.</p>':''}${(S.pay||[]).length?`<details class="fold"><summary>등록 이력<small>${S.pay.length}건 · 눌러서 조회</small>\
</summary>${payHTML(h,u,t,OID(),st)||h.map(x=>`<div class="row" style="align-items:flex-start"><span class="n"><b>${ymd(x.paid_at)}</b>\
<small>PT +${x.pt_count}회${x.mem_end?' · ~'+ymd(x.mem_end):''}${x.note?' · '+esc(x.note):''}</small></span></div>`).join('')}${pastHTML(S.pay)}</details>`:''}</section>`}
/* 메모에서 ==이렇게== 감싼 글자는 형광펜으로 보여요 */
function hlText(t){return esc(t).replace(/==(.+?)==/g,'<mark class="hl">$1</mark>')}
function onelineCard(){const st=isStaff()&&viewAs,n=(S.notes||[]).find(x=>x.kind==='oneline'&&x.note_date===day);if(!n&&!st)return'';
return`<section class="card"><h3>오늘의 한줄평${st?'<button class="cp" data-a="olset">'+(n?'수정':'+ 작성')+'</button>':''}</h3>${n?`<div class="tip">${hlText(n.body)}</div>`:'<p class="empty">아직 한줄평이 없어요.</p>'}</section>`}
function notesCard(){const a=(S.notes||[]).filter(x=>x.kind!=='oneline').slice(0,5),st=isStaff()&&viewAs;let m='';if(a.length||st)m=`<section class="card">\
<h3>${st?'트레이너 메모':'트레이너 피드백'}${st?'<button class="cp" data-a="noteadd">+ 메모</button>':''}</h3>${a.map(n=>`<div class="row" style="align-items:flex-start">\
<span class="n"><b>${md(n.note_date)}</b><small style="white-space:pre-wrap;color:var(--ink);font-size:14px">${hlText(n.body)}</small>\
</span>${n.author_id===me.id?`<button class="x" data-a="ndel" data-i="${n.id}" aria-label="삭제">×</button>`:''}</div>`).join('')||'<p class="empty">아직 메모가 없어요.</p>'}</section>`;
return onelineCard()+ptCard()+m}
function todayNotes(h){const i=h.indexOf('<section'),j=h.indexOf('</header>');const nc=notesCard();if(!nc)return h;const k=h.indexOf('<section class="card hero"');return k>0?h.slice(0,k)+nc+h.slice(k):h+nc};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,d=b.dataset;
if(a==='noteadd'){$('#sp').innerHTML=`<h2>${esc(viewAs.name)}님 메모</h2><label>날짜<input id="f_nd" type="date" value="${baseDay()}"></label><label>내용<textarea id="f_nb" rows="5" placeholder="수업 후 피드백, 주의할 점 등. 회원도 이 메모를 볼 수 있어요"></textarea></label><button class="save" data-a="nsave">저장</button>`;$('#sh').hidden=false}
if(a==='nsave'){if(busy)return;const t=$('#f_nb').value.trim();if(!t||!fv('nd'))return toast('날짜와 내용을 입력해 주세요');busy=true;try{const r=await sb.from('trainer_notes').insert({member_id:viewAs.id,author_id:me.id,note_date:fv('nd'),body:t}).select().single();if(r.error)throw r.error;S.notes=[r.data,...(S.notes||[])].sort((x,y)=>x.note_date<y.note_date?1:-1);closeS();render();toast('저장했어요')}catch(err){toast(saveErr(err))}finally{busy=false}}
if(a==='ndel'){if(busy)return;busy=true;try{const r=await sb.from('trainer_notes').delete().eq('id',d.i);if(r.error)throw r.error;S.notes=(S.notes||[]).filter(x=>x.id!==d.i);render();toast('삭제했어요')}catch(err){toast('삭제하지 못했어요')}finally{busy=false}}
});

