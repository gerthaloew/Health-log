/* ===== 앱 안 알림함 (v1.8.0): 서버가 보낸 알림을 읽을 때까지 남겨 두고, 안 읽은 수를 버튼과 앱 아이콘 숫자로 보여 줘요 ===== */
let NBX=[],NBN=0;
const nbOk=()=>!!(me&&me.id&&!viewAs&&!(me.p&&me.p.is_demo));
function nbBtn(c){return nbOk()?`<button type="button" class="${c}${NBN?' nbon':''}" data-a="nbox">알림${NBN?' '+NBN:''}</button>`:''}
function nbPaint(){document.querySelectorAll('[data-a=nbox]').forEach(b=>{b.textContent='알림'+(NBN?' '+NBN:'');b.classList.toggle('nbon',NBN>0)});
try{if(NBN&&navigator.setAppBadge)navigator.setAppBadge(NBN);else if(!NBN&&navigator.clearAppBadge)navigator.clearAppBadge()}catch(_){}}
async function nbCount(){if(!nbOk())return;try{const r=await sb.from('notifications').select('id',{count:'exact',head:true}).eq('user_id',me.id).is('read_at',null);if(!r.error&&typeof r.count==='number'){NBN=r.count;nbPaint()}}catch(_){}}
function nbWhen(iso){const q=sp(iso);return(q.d===baseDay()?'오늘':md(q.d))+' '+pad(q.h)+':'+pad(q.m)}
function nbDraw(){NBN=NBX.filter(x=>!x.read_at).length;nbPaint();
$('#sp').innerHTML=`<h2>알림</h2>${NBX.map(x=>`<button type="button" class="nbi${x.read_at?' rd':''}" data-a="nbgo" data-i="${x.id}"><i></i><span><b>${esc(x.title)}</b>\
<span>${esc(x.body)}</span><small>${nbWhen(x.created_at)}${x.read_at?' · 읽음':''}</small></span></button>`).join('')||'<p class="empty">받은 알림이 없어요.</p>'}\
${NBN?'<button type="button" class="cp" data-a="nball" style="margin-top:10px">모두 읽음</button>':''}<button class="save" data-a="shut" style="background:none;color:var(--mut);margin-top:12px">닫기</button>`}
async function nbSheet(){$('#sp').innerHTML='<h2>알림</h2><p class="mut">불러오는 중...</p>';$('#sh').hidden=false;
try{const r=await sb.from('notifications').select('id,title,body,url,created_at,read_at').eq('user_id',me.id).order('created_at',{ascending:false}).limit(100);if(r.error)throw r.error;NBX=r.data||[];nbDraw()}
catch(e){$('#sp').innerHTML='<h2>알림</h2><p class="mut">불러오지 못했어요: '+esc(e.message||'')+'</p><button class="save" data-a="shut">닫기</button>'}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a=nbox],[data-a=nbgo],[data-a=nball]');if(!b||!nbOk())return;const a=b.dataset.a;
try{if(a==='nbox')return void await nbSheet();const at=new Date().toISOString();
if(a==='nball'){const r=await sb.from('notifications').update({read_at:at}).eq('user_id',me.id).is('read_at',null);if(r.error)throw r.error;NBX.forEach(x=>{if(!x.read_at)x.read_at=at});return nbDraw()}
const x=NBX.find(y=>String(y.id)===b.dataset.i);if(!x)return;if(!x.read_at){const r=await sb.from('notifications').update({read_at:at}).eq('id',x.id);if(r.error)throw r.error;x.read_at=at;NBN=NBX.filter(y=>!y.read_at).length;nbPaint()}
const h=(x.url||'').split('#')[1];closeS();if(h&&!isStaff()&&location.hash!=='#'+h)location.hash='#'+h}catch(err){toast('처리하지 못했어요: '+(err.message||''))}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)nbCount()});
