/* ===== 알림 (홈 화면에 추가한 앱에서 푸시 알림 받기) ===== */
const PUSH_OK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const b64u=s=>{const p='='.repeat((4-s.length%4)%4),b=(s+p).replace(/-/g,'+').replace(/_/g,'/'),r=atob(b);return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
let NP=null;const NPDEF={meal:true,meal_b:true,meal_l:true,lesson:true,note:true,inquiry:true,error:true,meal_hour:20,meal_hour_b:9,meal_hour_l:13};
async function pushReg(){const reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;return reg}
async function pushSub(){if(!PUSH_OK())return null;try{const reg=await navigator.serviceWorker.getRegistration();return reg?await reg.pushManager.getSubscription():null}catch(_){return null}}
function acctPush(){
if(!me||!me.p||viewAs)return;const sp=$('#sp'),el=sp&&sp.querySelector('[data-a="saveg"],#npat');if(!el)return;
const staff=['trainer','admin'].includes(me.p.role);
const mealCk=(k,t,hk,hs)=>`<div class="npk"><label style="flex:1;display:flex;align-items:center;gap:8px"><input type="checkbox" data-np="${k}"> ${t}</label><select data-np="${hk}" class="sel" style="width:auto">${hs.map(h=>`<option value="${h}">${h}시</option>`).join('')}</select></div>`;
const ck=(k,t)=>`<label class="npk"><input type="checkbox" data-np="${k}"> ${t}</label>`;
el.insertAdjacentHTML('afterend',`<div id="npbox" class="npbox"><div class="row"><span>알림</span><b id="npst">확인 중...</b></div>\
<div id="npopt" hidden>${staff?ck('inquiry','새 문의 알림')+(me.p.role==='admin'?ck('error','오류 알림 (아침 9시 요약, 몰릴 때 바로)'):''):mealCk('meal_b','아침 식사 기록 알림','meal_hour_b',[7,8,9,10])+mealCk('meal_l','점심 식사 기록 \
알림','meal_hour_l',[11,12,13,14])+mealCk('meal','저녁 식사 기록 알림','meal_hour',[18,19,20,21,22])+ck('lesson','수업 하루 전 알림 (오후 6시)')+ck('note','트레이너 메모 \
알림')}<button type="button" class="cp" data-a="pushtest" style="margin-top:8px">테스트 알림 보내기</button>\
</div><button class="save" data-a="pushon" id="npbtn" style="margin-top:8px;background:var(--pt);color:var(--pine)" hidden>알림 켜기</button>\
<p class="mut" id="npnote" style="font-size:12px;margin:6px 0 0" hidden></p></div>`);
pushRefresh();
}
async function pushRefresh(){
const st=$('#npst'),btn=$('#npbtn'),opt=$('#npopt'),nt=$('#npnote');if(!st)return;
if(me.p.is_demo){st.textContent='샘플은 사용 불가';return}
if(!PUSH_OK()){st.textContent='사용할 수 없어요';nt.hidden=false;nt.textContent='아이폰은 사파리에서 홈 화면에 추가한 앱으로 열어야 알림을 켤 수 있어요. 갤럭시는 크롬에서 열어 주세요.';return}
if(Notification.permission==='denied'){st.textContent='차단됨';nt.hidden=false;nt.textContent='기기 설정에서 이 앱의 알림을 허용해 주세요.';return}
const sub=await pushSub();
if(!$('#npst'))return;
if(sub){st.textContent='켜짐';btn.hidden=false;btn.textContent='알림 끄기';btn.dataset.a='pushoff';opt.hidden=false;await pushPrefsLoad()}
else{st.textContent='꺼짐';btn.hidden=false;btn.textContent='알림 켜기';btn.dataset.a='pushon';opt.hidden=true}
}
async function pushPrefsLoad(){
try{const r=await sb.from('notif_prefs').select('*').eq('user_id',me.id).maybeSingle();NP=r.data||NPDEF}catch(_){NP=NPDEF}
document.querySelectorAll('[data-np]').forEach(i=>{const k=i.dataset.np;if(i.type==='checkbox')i.checked=NP[k]!==false;else i.value=String(NP[k]??NPDEF[k]??20)});
}
async function pushPrefsSave(){
const o={user_id:me.id,updated_at:new Date().toISOString()};document.querySelectorAll('[data-np]').forEach(i=>{o[i.dataset.np]=i.type==='checkbox'?i.checked:+i.value});
const r=await sb.from('notif_prefs').upsert(o,{onConflict:'user_id'});if(r.error)throw r.error;toast('알림 설정을 저장했어요')}
document.addEventListener('change',async e=>{if(!e.target.dataset||e.target.dataset.np==null)return;try{await pushPrefsSave()}catch(err){toast('저장하지 못했어요: '+(err.message||''))}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a=pushon],[data-a=pushoff],[data-a=pushtest]');if(!b)return;const a=b.dataset.a;
if(busy)return;busy=true;
try{
if(a==='pushon'){
 if(Notification.permission!=='granted'){const p=await Notification.requestPermission();if(p!=='granted'){toast('알림을 허용하지 않았어요');return pushRefresh()}}
 const reg=await pushReg();let sub=await reg.pushManager.getSubscription();
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(PUSH_PUBLIC_KEY)});
 const j=sub.toJSON(),r=await sb.from('push_subscriptions').upsert({user_id:me.id,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,ua:navigator.userAgent.slice(0,200)},{onConflict:'endpoint'});if(r.error)throw r.error;
 const q=await sb.from('notif_prefs').upsert({user_id:me.id},{onConflict:'user_id',ignoreDuplicates:true});
 toast('알림을 켰어요');await pushRefresh()}
else if(a==='pushoff'){
 const sub=await pushSub();if(sub){const ep=sub.endpoint;await sub.unsubscribe();await sb.from('push_subscriptions').delete().eq('endpoint',ep)}
 toast('알림을 껐어요');await pushRefresh()}
else if(a==='pushtest'){
 const r=await sb.functions.invoke('push-cron',{body:{test:true}});if(r.error)throw r.error;
 const d=r.data||{};toast(d.sent?'테스트 알림을 보냈어요. 잠시 후 도착해요':'보낼 곳이 없어요. 알림을 다시 켜 주세요')}
}catch(err){toast('처리하지 못했어요: '+(err.message||''))}finally{busy=false}});
/* 앱을 열거나 다시 보면 아이콘 숫자 지우기 (서비스 워커가 알림마다 올린 숫자) */
async function badgeClear(){try{if(navigator.clearAppBadge)await navigator.clearAppBadge();if(window.caches)await (await caches.open('badge-v1')).delete('n')}catch(_){}}
badgeClear();document.addEventListener('visibilitychange',()=>{if(!document.hidden)badgeClear()});
