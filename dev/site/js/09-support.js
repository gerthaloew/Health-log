/* ===== 하단 안내(이용약관·개인정보처리방침), 문의·버그 신고, 관리자 문의함 ===== */
function footHTML(){return`<div class="foot"><div class="fl"><button type="button" data-a="ft_terms">이용약관</button><i>|</i><button type="button" data-a="ft_priv">개인정보처리방침</button><i>|</i><button type="button" data-a="ft_inq">문의·버그 신고</button></div><p>개인이 운영하는 서비스예요 · 문의 ${esc(SUPPORT_EMAIL)}</p></div>`}
const TOS_HTML=()=>`<div class="mut tos" style="font-size:13px;line-height:1.65"><b>1. 목적</b>이 약관은 개인이 운영하는 건강 기록 서비스(이하 "서비스")의 이용 조건을 정합니다.\
<b>2. 서비스 내용</b>서비스는 식사, 운동, 체중·체성분, 수면, 생리주기, 수업 일정을 기록하는 기능을 제공하며, 담당 트레이너와 관리자는 회원 관리를 위해 회원이 동의한 범위에서 이를 열람·입력·수정할 수 있습니다. 서비스는 현재 무료로 제공됩니다.\
<b>3. 계정</b>가입 시 입력한 정보는 정확해야 하며, 계정과 비밀번호는 본인이 관리해야 합니다. 다른 사람에게 계정을 빌려주어서는 안 됩니다. 만 14세 미만은 가입할 수 없습니다.\
<b>4. 이용자의 의무</b>다른 사람의 정보를 허락 없이 입력하거나, 서비스를 방해하는 행위(비정상적인 접속, 자동 입력 등)를 하는 경우 이용이 제한될 수 있습니다.\
<b>5. 의료 정보가 아님</b>서비스의 기록, 계산된 열량, 그래프는 참고용이며 의학적 진단이나 치료를 대신하지 않습니다. 건강에 이상이 있는 경우 의료진과 상담하시기 바랍니다.\
<b>6. 서비스와 약관의 변경</b>운영자는 서비스의 일부 또는 전부를 변경하거나 중단할 수 있으며, 중요한 변경은 앱 안에서 미리 알립니다. 약관이 변경되는 경우 시행 7일 전(이용자에게 불리한 변경은 30일 전)부터 앱 안에서 알립니다.\
<b>7. 책임의 제한</b>서비스는 개인이 운영하므로, 천재지변이나 외부 서비스(Supabase, GitHub 등)의 장애로 생긴 기록 손실이나 접속 장애에 대한 책임이 제한될 수 있습니다. 중요한 기록은 따로 보관하시기 바랍니다.\
<b>8. 탈퇴</b>이용자는 설정 화면에서 언제든지 회원 탈퇴를 할 수 있으며, 탈퇴하면 모든 기록과 사진이 삭제됩니다. 다만 자동 백업 파일에는 최대 28일간 남아 있다가 삭제됩니다.\
<b>9. 분쟁 해결</b>서비스 이용과 관련한 분쟁은 대한민국 법을 따르며, 민사소송법에 따른 관할 법원에서 다룹니다.\
<b>10. 문의</b>${esc(SUPPORT_EMAIL)} 또는 앱 안의 문의·버그 신고를 이용해 주시기 바랍니다.\
<p style="margin-top:10px">시행일: 2026년 12월 23일</p></div>`;
function pageSheet(title,body){$('#sp').innerHTML=`<h2>${title}</h2>${body}<button class="save" data-a="shut" style="background:none;color:var(--mut);margin-top:12px">닫기</button>`;$('#sh').hidden=false}
function inqSheet(){
if(!me||!me.id){return pageSheet('문의·버그 신고',`<p>로그인하면 앱 안에서 바로 보낼 수 있어요. 로그인 전이라면 아래 이메일로 보내 주세요.</p><p><b>${esc(SUPPORT_EMAIL)}</b></p>`)}
if(me.p&&me.p.is_demo){return toast('샘플 계정은 문의를 보낼 수 없어요')}
$('#sp').innerHTML=`<h2>문의·버그 신고</h2>\
<label>종류</label>${chips('iq',['문의','버그 신고','건의'],['문의'])}<label>내용<textarea id="f_iq" rows="5" maxlength="2000" placeholder="어떤 상황인지 적어 주세요. 버그라면 어떤 화면에서 무엇을 눌렀는지 알려 주시면 좋아요.">\
</textarea></label><p class="mut" style="font-size:12px;margin:4px 0 0">보낸 사람 이름, 기기 정보, 현재 화면이 함께 전달돼요.</p><button class="save" data-a="inqsave">보내기</button>`;$('#sh').hidden=false}
SAVEA.add('inqsave');
function acctFoot(){const sp=$('#sp');if(sp)sp.insertAdjacentHTML('beforeend',footHTML())};
/* 관리자·트레이너 문의함 */
let INQN=0;
function renderDash(){_renderDashBase();const s=document.querySelector('.dtop span');if(s&&me.p.role==='admin'){const o=s.querySelector('[data-a=bkup]');if(o)o.remove();s.insertAdjacentHTML('afterbegin',bkBtn());const oe=s.querySelector('[data-a=errbox]');if(oe)oe.remove();s.insertAdjacentHTML('afterbegin',errBtn());errLoad()}if(s&&!s.querySelector('[data-a=inqbox]'))s.insertAdjacentHTML('afterbegin',`<button class="cp" data-a="inqbox">문의함${INQN?' ('+INQN+')':''}</button>`);if(s&&!s.querySelector('[data-a=nbox]'))s.insertAdjacentHTML('afterbegin',nbBtn('cp'));inqCount();nbCount()};
async function inqCount(){try{const r=await sb.from('inquiries').select('id',{count:'exact',head:true}).eq('status','new');if(r.error||typeof r.count!=='number')return;if(r.count!==INQN){INQN=r.count;const b=document.querySelector('[data-a=inqbox]');if(b)b.textContent='문의함'+(INQN?' ('+INQN+')':'')}}catch(_){}}
async function inqBox(){
$('#sp').innerHTML='<h2>문의함</h2><p class="mut">불러오는 중...</p>';$('#sh').hidden=false;
try{const r=await sb.from('inquiries').select('*').order('created_at',{ascending:false}).limit(50);if(r.error)throw r.error;const rows=Array.isArray(r.data)?r.data:[];
const t=x=>{const q=sp(x);return md(q.d)+' '+pad(q.h)+':'+pad(q.m)};
$('#sp').innerHTML=`<h2>문의함</h2>${rows.map(x=>`<div class="iqrow${x.status==='done'?' done':''}"><div class="meta"><span>\
<b>${esc(x.kind||'')}</b> · ${esc(x.author_name||'이름 없음')}</span><span>${t(x.created_at)}</span></div><div class="bd">${esc(x.body||'')}</div>\
<div class="meta"><span style="word-break:break-all">${esc((x.page||'')+' · '+(x.device||'').slice(0,60))}</span></div>\
<div class="iqbtn">${x.status==='done'?'<span class="mut">처리 완료</span>':`<button type="button" data-a="inqdone" data-i="${x.id}">처리 \
완료</button>`}<button type="button" data-a="inqdel" data-i="${x.id}" style="color:var(--fat)">삭제</button>\
</div></div>`).join('')||'<p class="empty">아직 문의가 없어요.</p>'}<button class="save" data-a="shut" style="background:none;color:var(--mut);margin-top:12px">닫기</button>`;
INQN=rows.filter(x=>x.status==='new').length;const b=document.querySelector('[data-a=inqbox]');if(b)b.textContent='문의함'+(INQN?' ('+INQN+')':'')
}catch(e){$('#sp').innerHTML='<h2>문의함</h2><p class="mut">불러오지 못했어요: '+esc(e.message||'')+'</p><button class="save" data-a="shut">닫기</button>'}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a^=ft_],[data-a=inqsave],[data-a=inqbox],[data-a=inqdone],[data-a=inqdel]');if(!b)return;const a=b.dataset.a;
if(a==='ft_terms')return pageSheet('이용약관',TOS_HTML());
if(a==='ft_priv')return pageSheet('개인정보처리방침',privBody());
if(a==='ft_inq')return inqSheet();
if(a==='inqbox')return inqBox();
if(busy)return;busy=true;try{
if(a==='inqsave'){const body=($('#f_iq').value||'').trim();if(!body)return toast('내용을 입력해 주세요');
const r=await sb.from('inquiries').insert({user_id:me.id,author_name:(me.p&&me.p.display_name)||'',kind:gv('iq')[0]||'문의',body,device:navigator.userAgent.slice(0,200),page:(location.hash||'#today')+' · v'+APP_VER});if(r.error)throw r.error;closeS();toast('보냈어요. 확인 후 답변드릴게요')}
else if(a==='inqdone'){const r=await sb.from('inquiries').update({status:'done'}).eq('id',b.dataset.i);if(r.error)throw r.error;busy=false;return inqBox()}
else if(a==='inqdel'){if(!confirm('이 문의를 삭제할까요?'))return;const r=await sb.from('inquiries').delete().eq('id',b.dataset.i);if(r.error)throw r.error;busy=false;return inqBox()}
}catch(err){toast('처리하지 못했어요: '+(err.message||''))}finally{busy=false}});
