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
const OP_CONTACT=SUPPORT_EMAIL+' (앱 안의 문의·버그 신고로도 접수할 수 있어요)';
const privBody=()=>`<div class="mut" style="font-size:12px;line-height:1.65;margin-top:6px"><b>1. 수집 항목</b>\
<br>이메일, 이름, 성별, 그리고 직접 입력한 건강 기록(식사, 식사 사진, 운동, 체중, 체성분, 생리주기, 수업 일정). 건강 정보는 민감정보에 해당해요. 앱에서 오류가 나면 오류 내용, 앱 버전, 기기와 브라우저 종류가 함께 기록돼요(건강 기록 내용은 \
포함되지 않아요). 또 앱을 열거나 화면을 옮기고 저장 버튼을 누른 횟수 같은 사용 기록(이벤트 이름, 앱 버전, 화면 이름)이 남아요(기록한 내용은 포함되지 않아요).\
<br><b>2. 이용 목적</b><br>기록 서비스 제공, 담당 트레이너와 관리자의 회원 관리, 오류 확인과 앱 개선.<br><b>3. 제3자 열람과 대리 입력</b>\
<br>동의한 경우에만 담당 트레이너와 관리자가 내 모든 기록(생리주기 포함)을 보고, 필요하면 회원을 대신해 입력·수정할 수 있어요. 동의는 가입할 때 받으며, 철회하려면 회원 탈퇴를 하거나 문의로 요청해 주세요.<br><b>4. 보관과 삭제</b>\
<br>회원 탈퇴 시 모든 기록과 사진을 즉시 삭제해요.<br><b>5. 처리 위탁</b><br>데이터 저장은 Supabase, 앱 배포는 GitHub Pages를 사용하며 서버가 국외에 있을 수 있어요.<br><b>6. 이용자 권리</b>\
<br>열람, 수정, 삭제, 동의 철회(회원 탈퇴)를 요구할 수 있어요.<br><b>7. 문의</b><br>${esc(OP_CONTACT)}</div>`;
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

