/* ===== 운동 메모(영구 메모칸, F-09 v1.10.0) =====
   운동 이름마다 하나씩 붙는 메모. 큐잉(그날 기록에 붙는 메모)과 달리 지우기 전까지 남아요.
   운동일지 종목 카드, 운동별 기록 화면 맨 위, 운동 고르기 목록("메모" 표시)에 보여요. 공유 이미지에는 넣지 않아요.
   이름은 xRen()으로 바뀐 이름 기준으로 저장해서 옛 이름 기록에서도 같은 메모가 보여요. 고친 사람·시간은 DB 트리거가 채워요. */
var XN={};
function xnSet(rows){XN={};(rows||[]).forEach(r=>{if(r&&r.name&&r.note)XN[r.name]={t:r.note,by:r.updated_by||null,at:r.updated_at||null}})}
const xnGet=n=>XN[xRen(n)]||XN[n]||null;
function xnWho(o){if(!o||!o.at)return'';const d=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(o.at)),
w=!o.by||o.by===(me&&me.id)?'내가':o.by===OID()?'회원이':'트레이너가';return`${w} ${md(d)}에 ${o.by&&o.at?'고침':'적음'}`}
/* full: 운동별 기록 화면처럼 줄임 없이 다 보여 줄 때 */
function xnBox(n,full){const o=xnGet(n),ro=isRO();
if(!o)return ro?'':`<button type="button" class="xnb add" data-a="xnote" data-n="${esc(n)}"><span class="t">+ 메모 (이 운동에 늘 붙어 있어요)</span></button>`;
const t=`<span class="t${full?'':' clip'}">${esc(o.t)}</span>`;
return ro?`<div class="xnb">${t.replace(' clip','')}</div>`:`<button type="button" class="xnb" data-a="xnote" data-n="${esc(n)}">${t}<span class="e">고치기</span></button><div class="xnw">${esc(xnWho(o))}</div>`}
function xnOpen(n){if(isRO())return;const o=xnGet(n);let m=$('#xnm');if(!m){m=document.createElement('div');m.id='xnm';m.className='xnm';document.body.appendChild(m)}
m.dataset.n=n;m.hidden=false;m.innerHTML=`<div class="xnc" role="dialog" aria-label="${esc(n)} 메모"><b>${esc(n)} 메모</b><p class="mut">이 운동을 할 때마다 위에 떠 있어요. 비워서 저장하면 지워져요.</p>\
<textarea id="xnt" rows="5" maxlength="1000" placeholder="예: 시트 3번, 가슴패드 2칸. 왼쪽 어깨 불편하면 그립 넓게">${esc(o?o.t:'')}</textarea>\
<div class="xmb">${o?'<button type="button" class="cp" data-a="xndel">지우기</button>':'<button type="button" class="cp" data-a="xnx">취소</button>'}<button type="button" class="save" data-a="xnok">저장</button></div></div>`;
setTimeout(()=>{const t=$('#xnt');if(t)t.focus()},50)}
function xnClose(){const m=$('#xnm');if(m)m.hidden=true}
function xnRedraw(){if($('#sets'))drawSets();const x=$('#xp');if(x&&!x.hidden)xList();const h=$('#xhp');if(h&&!h.hidden)xHist(XH.n,XH.f)}
async function xnSave(n,t){const k=xRen(n),uid=OID();t=(t||'').trim().slice(0,1000);
const r=t?await sb.from('exercise_notes').upsert({user_id:uid,name:k,note:t},{onConflict:'user_id,name'}):await sb.from('exercise_notes').delete().eq('user_id',uid).eq('name',k);
if(r&&r.error)return toast('메모를 저장하지 못했어요: '+r.error.message);
if(t)XN[k]={t,by:me&&me.id,at:new Date().toISOString()};else{delete XN[k];delete XN[n]}
xnClose();xnRedraw();toast(t?'메모를 저장했어요':'메모를 지웠어요')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b){if(e.target.id==='xnm')xnClose();return}const a=b.dataset.a,m=$('#xnm');
if(a==='xnote'){e.stopPropagation();return xnOpen(b.dataset.n)}
if(!m||m.hidden)return;
if(a==='xnx')return xnClose();
if(a==='xnok')return xnSave(m.dataset.n,($('#xnt')||{}).value);
if(a==='xndel')return xnSave(m.dataset.n,'')});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const m=$('#xnm');if(m&&!m.hidden)xnClose()}});
