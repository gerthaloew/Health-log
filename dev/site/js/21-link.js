/* ===== 담당 트레이너 연결: 회원이 트레이너 코드를 넣어야 연결되고, 설정에서 언제든 끊을 수 있어요 ===== */
function acctLink(){const el=$('#lkat');if(!el||!me||!me.p||me.p.is_demo||viewAs)return;
if(me.p.role==='trainer'){el.innerHTML=`<div class="row"><span>내 트레이너 코드</span><b class="lkc">${esc(me.p.invite_code||'없음')}</b></div>\
<p class="mut lkp">회원이 설정에서 이 코드를 넣으면 연결돼요. 연결한 회원의 기록만 볼 수 있어요.</p>`;return}
if(me.p.role==='member')linkLoad()}
async function linkLoad(){const r=await sb.from('trainer_links').select('trainer_id').eq('member_id',me.id).eq('status','active');if(r.error)return linkDraw(null);
const ids=(Array.isArray(r.data)?r.data:[]).map(x=>x.trainer_id);if(!ids.length)return linkDraw([]);
const n=await sb.from('profiles').select('id,display_name').in('id',ids),nm={};(Array.isArray(n.data)?n.data:[]).forEach(x=>nm[x.id]=x.display_name);linkDraw(ids.map(id=>({id,n:nm[id]||'트레이너'})))}
function linkDraw(L){const el=$('#lkat');if(!el)return;
el.innerHTML=!L?'<div class="row"><span>담당 트레이너</span><b>불러오지 못했어요</b></div>':L.length?L.map(x=>`<div class="row"><span>담당 트레이너</span><span class="lkr"><b>${esc(x.n)}</b>\
<button type="button" class="cp" data-a="lkask" data-i="${x.id}" data-n="${esc(x.n)}">연결 끊기</button></span></div>`).join('')+'<p class="mut lkp">담당 트레이너가 내 기록을 보고 대신 입력할 수 있어요.</p>':`<div class="row"><span>담당 트레이너</span><b>없음</b></div>\
<div class="lkf"><input id="f_lk" maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="트레이너 코드" aria-label="트레이너 코드"><button type="button" class="save" data-a="lkadd">연결</button></div>\
<p class="mut lkp">코드를 넣기 전에는 트레이너가 내 기록을 볼 수 없어요. 센터 관리자는 볼 수 있어요.</p>`}
function linkAsk(id,n){$('#sp').innerHTML=`<h2>연결을 끊을까요?</h2><p>${esc(n)} 트레이너가 바로 내 기록을 볼 수 없게 돼요.</p>\
<p class="mut">내 기록과 수업 내역은 지워지지 않아요. 트레이너 코드를 다시 넣으면 다시 연결돼요.</p><button type="button" class="save" data-a="lkdel" data-i="${id}">연결 끊기</button>\
<button type="button" class="save" data-a="acct" style="background:none;color:var(--mut);margin-top:0">취소</button>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a==='lkask')return linkAsk(b.dataset.i,b.dataset.n);if(a!=='lkadd'&&a!=='lkdel')return;if(busy)return;
const code=a==='lkadd'?$('#f_lk').value.trim():'';if(a==='lkadd'&&!code)return toast('트레이너 코드를 입력해 주세요');busy=true;
try{const r=a==='lkadd'?await sb.rpc('link_trainer',{code}):await sb.from('trainer_links').delete().eq('member_id',me.id).eq('trainer_id',b.dataset.i);if(r.error)throw r.error;
if(a==='lkadd')me.p.staff_consent=true;acctSheet();toast(a==='lkadd'?'담당 트레이너와 연결했어요':'연결을 끊었어요')}
catch(err){toast(/찾을 수 없/.test(err.message||'')?'맞는 트레이너 코드가 없어요. 다시 확인해 주세요':'처리하지 못했어요: '+(err.message||''))}finally{busy=false}});
