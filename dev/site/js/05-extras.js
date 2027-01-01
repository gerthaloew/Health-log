/* ===== 트레이너 수업 등록, 회차 자동 ===== */
const nextNo=k=>{if(k!=='PT')return'';const a=(S.lessons||[]).filter(l=>l.kind==='PT'&&l.no&&l.status!=='cancelled');return a.length?Math.max(...a.map(l=>l.no))+1:''};
function mapLesson(l){const q=sp(l.start_at);return{id:l.id,d:q.d,h:q.h,m:q.m,kind:l.kind,no:l.session_no,memo:l.memo||'',own:!l.trainer_id,tid:l.trainer_id,status:l.status}}
const canEd=l=>viewAs?(viewAs.edit||(me.p.role==='trainer'&&l.tid===me.id)):l.own;
function vSched(){if(!sday)sday=baseDay();const a=lessonsOn(sday),add=!viewAs||viewAs.edit||me.p.role==='trainer';return head('스케줄',false)+calCard('sched')+`<section class="card">\
<h3>${md(sday)} 수업${add?'<button class="cp" data-a="pick" data-k="lesson">+ 일정 추가</button>':''}</h3>${a.map(l=>`<div class="row${canEd(l)?' tap':''}" \
${canEd(l)?`role="button" tabindex="0" data-a="lview" data-i="${l.id}"`:''}>\
<span class="n">${lDot(l)}${lsTxt(l)}<small>${l.tid?'트레이너 등록':'직접 등록'}${l.memo?', '+esc(l.memo):''}</small></span></div>`).join('')||'<p class="empty">이 날은 수업 일정이 없어요.</p>'}</section>`}

/* ===== 체중 그래프 기간, 목표선 ===== */
var bRange='3m';
function chart(){const t=baseDay(),cut=addDays(t,-({'1m':30,'3m':90,'all':99999}[bRange]||90)),a=[...S.body].filter(b=>b.w&&b.d>=cut).sort((x,y)=>x.d<y.d?-1:1);
if(a.length<2)return'<p class="empty">이 기간에 체중을 2번 이상 기록하면 그래프가 보여요.</p>';
const W=320,H=130,P=14,gw=S.goal&&S.goal.w,v=a.map(b=>b.w).concat(gw?[gw]:[]),mn=Math.min(...v)-.3,mx=Math.max(...v)+.3,T=d=>new Date(d+'T12:00:00').getTime(),t0=T(a[0].d),sp0=Math.max(T(a[a.length-1].d)-t0,1),X=b=>P+(T(b.d)-t0)/sp0*(W-2*P),Y=x=>P+(mx-x)*(H-2*P)/(mx-mn),p=a.map(b=>X(b).toFixed(1)+','+Y(b.w).toFixed(1));
return`<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="체중 변화 그래프">\
<polygon class="ar" points="${P},${H-P} ${p.join(' ')} ${W-P},${H-P}"/>${gw?`<line x1="${P}" x2="${W-P}" y1="${Y(gw)}" y2="${Y(gw)}" stroke="var(--rose)" stroke-width="1.5" stroke-dasharray="4 3"/>\
<text x="${W-P}" y="${Y(gw)-4}" text-anchor="end" font-size="10" fill="var(--rose)">목표 ${gw}kg</text>`:''}<polyline class="ln" points="${p.join(' \
')}"/>${a.length<=40?a.map(b=>`<circle class="dt" r="2.5" cx="${X(b).toFixed(1)}" cy="${Y(b.w).toFixed(1)}"/>`).join(''):`<circle class="dt" r="4" \
cx="${X(a[a.length-1]).toFixed(1)}" cy="${Y(a[a.length-1].w).toFixed(1)}"/>`}</svg>\
<div class="axis"><span>${md(a[0].d)}</span><span>${md(a[a.length-1].d)}</span></div>`}

/* ===== 개인정보 처리방침, 회원 탈퇴 ===== */
const OP_CONTACT=SUPPORT_EMAIL+' (앱 안의 문의·버그 신고로도 접수할 수 있습니다)';
const POLICY_VER='2027-01-09'; /* 처리방침·약관 판. 바꾸면 가입 시 동의한 판으로 계정에 남아요 */
const privBody=()=>`<div class="mut pol" style="font-size:12.5px;line-height:1.7;margin-top:6px"><p>시행일: 2027년 1월 9일</p>\
<b>1. 처리 목적</b><br>운영자는 기록 서비스 제공, PT 수업과 회원 관리(담당 트레이너·관리자), 알림 발송, 오류 확인과 앱 개선을 위해 개인정보를 처리합니다.\
<br><b>2. 처리 항목</b><br>· 필수: 이메일, 비밀번호(암호화하여 저장), 이름, 성별\
<br>· 건강정보(민감정보): 식사와 식사 사진, 운동 기록과 운동 사진·영상, 체중·체성분, 수면, 생리주기, 수업 일정과 회원권\
<br>· 자동 생성 정보: 오류 기록(오류 내용, 앱 버전, 기기·브라우저 종류), 사용 기록(화면 이름, 버튼 이름, 앱 버전). 기록 내용은 포함되지 않습니다.\
<br>· 알림을 켠 경우: 알림을 받을 기기 주소\
<br><b>3. 보유 기간과 파기</b><br>· 회원 탈퇴 시 모든 기록과 사진·영상을 즉시 삭제합니다.\
<br>· 매일 생성되는 자동 백업 파일에는 탈퇴 후에도 최대 28일간 남아 있으며, 보관 기간이 지나면 자동으로 삭제됩니다. 백업은 관리자만 열람할 수 있으며 복구가 필요한 경우에만 사용합니다.\
<br>· 오류 기록과 사용 기록은 1년이 지나면 자동으로 삭제합니다.<br>· 파기 시 DB의 기록과 저장소의 파일을 삭제하여 복구할 수 없도록 합니다.\
<br><b>4. 제3자 제공 (담당 트레이너·관리자)</b><br>· 제공받는 자: 이용자가 트레이너 코드로 연결한 담당 트레이너와 센터 관리자<br>· 목적: PT 수업 진행, 운동·식단 지도, 회원 관리\
<br>· 항목: 2번의 건강정보 전체(생리주기 포함)와 이름·성별<br>· 범위: 열람 및 필요 시 대리 입력·수정<br>· 보유 기간: 회원 탈퇴 또는 동의 철회 시까지\
<br>이용자는 동의를 거부할 권리가 있습니다. 다만 이 앱은 센터 PT 회원용 서비스이므로, 동의하지 않으면 가입할 수 없습니다. 담당 트레이너에 대한 제공은 설정 화면에서 연결을 끊으면 즉시 중단됩니다. 그 밖의 동의 철회는 문의를 통해 요청하거나 회원 탈퇴로 할 수 있습니다.\
<br><b>5. 처리 위탁</b><br>· Supabase Inc.(미국): 로그인, 기록·사진 저장, 자동 백업, 알림 발송. 데이터는 서울 리전(대한민국)에 저장됩니다.\
<br>· GitHub Inc.(미국): 앱 화면 파일 배포. 개인정보는 저장하지 않습니다.<br>· Apple, Google: 알림을 켠 경우 알림 전달. 알림 문구만 전달됩니다.\
<br><b>6. 이용자의 권리와 행사 방법</b><br>이용자는 언제든지 개인정보의 열람, 정정, 삭제, 처리 정지, 동의 철회를 요구할 수 있습니다. 앱의 설정 화면에서 직접 수정하거나 탈퇴할 수 있으며, \
그 밖의 요청은 문의·버그 신고 또는 아래 이메일로 보내 주시기 바랍니다. 요청은 10일 이내에 처리합니다.\
<br><b>7. 안전성 확보 조치</b><br>모든 통신은 암호화(HTTPS)합니다. 비밀번호는 암호화하여 저장하며 운영자도 확인할 수 없습니다. \
행 단위 접근 제어를 적용하여 본인과 연결한 담당 트레이너, 관리자만 기록에 접근할 수 있습니다. 사진·영상·백업 파일은 비공개 저장소에 보관합니다.\
<br><b>8. 자동 수집 장치의 설치·운영</b><br>로그인 유지와 화면 설정을 위해 브라우저 저장소를 사용합니다. 광고나 추적을 위한 쿠키는 사용하지 않습니다.\
<br><b>9. 만 14세 미만 아동</b><br>만 14세 미만은 가입할 수 없습니다.\
<br><b>10. 개인정보 보호책임자</b><br>성명: 운영자 · 연락처: ${esc(OP_CONTACT)}\
<br><b>11. 권익 침해 구제 방법</b><br>개인정보침해신고센터 국번 없이 118 (privacy.kisa.or.kr), 개인정보분쟁조정위원회 1833-6972 (www.kopico.go.kr), 대검찰청 국번 없이 1301, 경찰청 국번 없이 182\
<br><b>12. 처리방침의 변경</b><br>이 처리방침이 변경되는 경우 시행 7일 전부터 앱 안에서 알려 드립니다.</div>`;
/* 가입 동의: 전체 동의 + 필수 5개. 모두 체크해야 가입돼요 */
const CONSENTS=[['age','만 14세 이상이에요',''],['tos','이용약관 동의','<p>서비스 이용 조건이에요. 아래 "이용약관"에서 전문을 볼 수 있어요.</p>'],
['pi','개인정보 수집·이용 동의','항목: 이메일, 비밀번호, 이름, 성별, 오류·사용 기록<br>목적: 로그인, 기록 서비스, 오류 확인<br>기간: 탈퇴 때까지 (백업에는 최대 28일)<br>동의하지 않으면 가입할 수 없어요.'],
['hl','건강정보(민감정보) 처리 동의','항목: 식사·사진, 운동·사진·영상, 체중·체성분, 수면, 생리주기, 수업 일정<br>목적: 기록하고 그래프·추천으로 보여 주기<br>기간: 탈퇴 때까지 (백업에는 최대 28일)<br>동의하지 않으면 가입할 수 없어요.'],
['st','트레이너·관리자 열람·수정 동의','받는 사람: 내가 트레이너 코드로 연결한 담당 트레이너, 센터 관리자<br>목적: PT 수업, 운동·식단 지도, 회원 관리<br>항목: 위 건강정보 전체(생리주기 포함)<br>범위: 보기, 필요하면 대신 입력·수정<br>기간: 연결을 끊거나 탈퇴·철회할 때까지<br>센터 PT 회원용 앱이라 동의하지 않으면 가입할 수 없어요.']];
const consentHTML=()=>`<div class="cbx"><label class="ck all"><input type="checkbox" id="c_all">전체 동의</label>${CONSENTS.map(c=>`<label class="ck"><input type="checkbox" data-ck="${c[0]}">\
<span><b>[필수]</b> ${c[1]}</span>${c[2]?`<button type="button" class="cm" data-cm="${c[0]}">보기</button>`:''}</label>${c[2]?`<div class="cmore" id="cm_${c[0]}" hidden>${c[2]}</div>`:''}`).join('')}</div>`;
const consentOk=()=>{const a=[...document.querySelectorAll('#auth [data-ck]')];return a.length===CONSENTS.length&&a.every(x=>x.checked)};
document.addEventListener('change',e=>{const t=e.target;if(!t.closest||!t.closest('#auth .cbx'))return;const a=[...document.querySelectorAll('#auth [data-ck]')];
if(t.id==='c_all')a.forEach(x=>x.checked=t.checked);const all=$('#c_all');if(all)all.checked=a.every(x=>x.checked)});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#auth [data-cm]');if(!b)return;e.preventDefault();const m=$('#cm_'+b.dataset.cm);if(!m)return;m.hidden=!m.hidden;b.textContent=m.hidden?'보기':'접기'});
const privHTML=()=>`<details style="margin:10px 0"><summary class="cp">개인정보 처리방침 보기</summary>${privBody()}</details>`;
function acctPriv(){const p=(me&&me.p)||{},el=$('#sp').querySelector('[data-a="logout"]');if(el)el.insertAdjacentHTML('beforebegin',privHTML()+(p.role==='member'?'<button class="save" data-a="delask" style="margin-top:12px;background:none;color:var(--mut)">회원 탈퇴</button>':''))};
function authUI(m,d){_authBase(m,d);const x=$('#a_x');if(x)x.insertAdjacentHTML('beforeend',privHTML())};

/* 목록에서 고른 음식은 이름만 보여요 ('계란 1개' -> '계란', '아이스 아메리카노 1잔' -> '아이스 아메리카노') */
function fnm(n){return n.replace(/\(\s*\d+(\.\d+)?\s*[가-힣]+\s*,\s*/,'(').replace(/\s*\d+(\.\d+)?\s*(잔|개|회분|컵|병|캔|봉지|봉|포|조각|공기|접시|인분|스쿱|장|알)$/,'')}
/* 목록의 음식을 입력칸에 채워 넣어요 (g = 먹은 양, 없으면 기본 양) */
function pickFood(fd,g){curFood=fd;$('#f_n').value=fnm(curFood.n);$('#fg').value=g||curFood.g;$('#fqty').hidden=false;(function(){const l=$('#fg').parentNode;l.firstChild.nodeValue=curFood.s?'먹은 양 (몇 번 분량)':'먹은 양 (g)'})();$('#fres').innerHTML='';$('#fq').value=fnm(curFood.n);$('#fcal').textContent=(curFood.s?'1회분당 ':'100g당 ')+curFood.k+'kcal, 탄 '+curFood.c+' 단 '+curFood.p+' 지 '+curFood.f+' (대략값이에요. 아래 숫자는 고칠 수 있어요)';foodFill()}
/* ===== 새 기능 클릭/입력 처리 ===== */
document.addEventListener('input',e=>{const i=e.target.id;
if(i==='fq'){$('#f_n').value=e.target.value.trim();if(curFood&&e.target.value.trim()!==fnm(curFood.n)){curFood=null;$('#fqty').hidden=true}
const q=e.target.value.replace(/\s/g,'');$('#fres').innerHTML=q?FOODS.map((x,k)=>[x,k,x.n.replace(/\s/g,'')]).filter(r=>r[2].includes(q)).sort((a,
b)=>(a[2].startsWith(q)?0:1)-(b[2].startsWith(q)?0:1)||a[2].length-b[2].length||a[1]-b[1]).slice(0,10).map(([x,k])=>`<button type="button" class="chip" data-a="fpick" data-i="${k}">${esc(fnm(x.n))}${x.u?' <small class="mut">내 음식</small>':''}</button>`).join('')||'<span class="mut">목록에 없어요. 이름을 그대로 두고 아래에 열량을 입력해 주세요.</span>':''}
if(i==='fg')foodFill();if(i==='f_ln')e.target.dataset.auto='0'});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');
if(e.target.closest('[data-g="lk"] .chip'))setTimeout(()=>{const n=$('#f_ln');if(n&&n.dataset.auto==='1')n.value=nextNo(gv('lk')[0])},0);
if(!b)return;const a=b.dataset.a,d=b.dataset;
if(a==='fpick')pickFood(FOODS[+d.i]);
if(a==='brange'){bRange=d.v;render()}
if(a==='delask')$('#sp').innerHTML=`<h2>회원 탈퇴</h2><p>탈퇴하면 식사, 운동, 체중, 생리주기 기록과 사진, 수업 일정이 모두 삭제되고 되돌릴 수 없어요. 트레이너 연결도 해제돼요.</p><label>확인을 위해 <b>탈퇴</b>를 입력해 주세요<input id="f_dq" autocomplete="off"></label><button class="save" data-a="dodel" style="background:var(--fat)">탈퇴하기</button><button class="save" data-a="shut" style="background:none;color:var(--mut);margin-top:0">취소</button>`;
if(a==='dodel'){if(fv('dq')!=='탈퇴')return toast('"탈퇴"를 입력해 주세요');if(busy)return;busy=true;
try{const L=await sb.storage.from('meal-photos').list(me.id,{limit:1000}),ps=(L.data||[]).map(f=>me.id+'/'+f.name);if(ps.length)await sb.storage.from('meal-photos').remove(ps);
/* 운동 사진·영상도 같이 지워요 (경로는 workout_media 표에 있어요) */
const M=await sb.from('workout_media').select('path').eq('user_id',me.id),wp=(M.data||[]).map(x=>x.path).filter(Boolean);
for(let i=0;i<wp.length;i+=100)await sb.storage.from('workout-media').remove(wp.slice(i,i+100));
const r=await sb.rpc('delete_my_account');if(r.error)throw r.error;closeS();toast('탈퇴가 완료됐어요');await sb.auth.signOut({scope:'local'})}catch(err){toast('탈퇴하지 못했어요: '+(err.message||''))}finally{busy=false}}});

/* ===== 운동 입력 순서 보존: 세트/유산소 저장 시 입력 순서대로 시간 도장(created_at)을 찍어요 ===== */
(function(){const _from=sb.from.bind(sb);sb.from=t=>{const q=_from(t);if(t==='workout_sets'||t==='workout_cardio'){const _in=q.insert.bind(q);q.insert=(r,...a)=>{if(Array.isArray(r)){const b=Date.now();r=r.map((x,i)=>({...x,created_at:new Date(b+i).toISOString()}))}return _in(r,...a)}}return q}})();

