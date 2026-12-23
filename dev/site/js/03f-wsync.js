/* ===== 운동일지 자동 저장 + 실시간 반영 (v1.5.0) =====
   쓰는 대로 1초 뒤 서버에 저장해요(save_workout: 기록·세트·유산소를 한 번에, 판 번호 rev로 겹침 확인).
   다른 기기에서 같은 일지를 바꾸면 실시간으로 받아서, 내가 고친 칸은 그대로 두고 나머지만 합쳐요.
   인터넷이 끊기면 이 기기에 보관했다가 다시 연결되면 올려요. */
let WS=null;
const J=JSON.stringify,WL=['kinds','categories','parts','main_exercise','calories','condition','notes','duration_min','duration_sec','avg_hr','effort','distance_km','start_at'];
const nN=v=>v===''||v==null||isNaN(+v)?null:+v,nS=v=>v==null||String(v).trim()===''?null:String(v).trim();
const mSet=s=>({n:s.exercise,no:s.set_no,w:s.weight_kg,r:s.reps,dn:s.drop_no||0,c:s.note||'',ts:Date.parse(s.created_at)||0});
const mCd=c=>({n:c.name,i:c.intensity,t:c.duration_sec!=null?c.duration_sec:(c.duration_min!=null?Math.round(c.duration_min*60):null),k:c.calories,ts:Date.parse(c.created_at)||0});
/* 비교하기 쉽게 같은 모양으로 맞춰요 (숫자, 빈 글자, 시각 표기) */
function wNorm(d){const L=d.log||{},log={};WL.forEach(k=>{const v=L[k];log[k]=['kinds','categories','parts'].includes(k)?(v||[]):['main_exercise','condition','notes'].includes(k)?nS(v):k==='start_at'?(v?new Date(v).toISOString():null):nN(v)});
log.calories=log.calories||0;
return{log,sets:(d.sets||[]).map(s=>({exercise:s.exercise,set_no:nN(s.set_no),drop_no:nN(s.drop_no)||0,weight_kg:nN(s.weight_kg),reps:nN(s.reps),note:nS(s.note)})),
cardio:(d.cardio||[]).map(c=>({name:nS(c.name),intensity:nS(c.intensity),duration_min:nN(c.duration_min),duration_sec:nN(c.duration_sec),calories:nN(c.calories)}))}}
const cdRow=c=>({name:String(c.n||'').trim(),intensity:String(c.i||'').trim()||null,duration_min:+c.t?+(c.t/60).toFixed(2):null,duration_sec:+c.t||null,calories:parseInt(c.k)||null});
/* 지금 화면에 쓴 내용 */
function wDoc(){const wo=gv('wy').includes('웨이트'),ex=wd.ex.map(e=>({n:e.n,cue:(e.cue||'').trim(),sets:e.sets.filter(s=>String(s.w).trim()||String(s.r).trim())})).filter(e=>wo&&e.sets.length),
cd=(($('#cdwrap')&&$('#cdwrap').hidden)?[]:wd.cd).map(c=>({...c,n:String(c.n||'').trim()||((+c.t||+c.k||String(c.i||'').trim())?'유산소':'')})).filter(c=>c.n),
log={kinds:gv('wy'),categories:gv('wg'),parts:wo?gv('wb'):[],main_exercise:wo?wd.main.join(', '):'',calories:wk()+cd.reduce((t,c)=>t+(+c.k||0),0),condition:gv('wc')[0]||null,notes:($('#f_nt')||{value:''}).value,...wExtra()};
return wNorm({log,sets:setRows(null,ex),cardio:cd.map(cdRow)})}
/* 앱이 들고 있는 기록(x) <-> 서버 모양 */
function docFromX(x){return wNorm({log:{kinds:x.y,categories:x.g,parts:x.b,main_exercise:x.n,calories:x.k,condition:x.c,notes:x.notes,duration_min:x.du,duration_sec:x.ds,avg_hr:x.hr,effort:x.ef,distance_km:x.di,start_at:x.st||null},
sets:(x.sets||[]).map(s=>({exercise:s.n,set_no:s.no,drop_no:s.dn,weight_kg:s.w,reps:s.r,note:s.c})),cardio:(x.cardio||[]).map(cdRow)})}
function xFromRows(r,a,b){const x=mapWork(r);x.sets=(a||[]).map(mSet);x.cardio=(b||[]).map(mCd);return x}
function wsPut(nx){const x=S.workouts.find(y=>String(y.id)===String(nx.id));if(x)Object.assign(x,{...nx,media:x.media,ts:x.ts||nx.ts});else S.workouts.push(nx);return x||nx}
const xFromDoc=(w,d)=>xFromRows({id:w.id,user_id:w.uid,log_date:w.d,created_at:new Date().toISOString(),rev:w.rev,...d.log},d.sets,d.cardio);
/* 세 갈래 합치기: 기준(b)에서 내가 바꾼 칸은 내 것(l), 아니면 서버 것(r) */
const p3=(b,l,r)=>J(l)!==J(b)?l:r;
const wGrp=d=>{const m=new Map();d.sets.forEach(s=>{if(!m.has(s.exercise))m.set(s.exercise,{});const g=m.get(s.exercise);(g[s.set_no]=g[s.set_no]||[]).push(s)});return m};
function wMerge(b,l,r){const log={};WL.forEach(k=>log[k]=p3(b.log[k],l.log[k],r.log[k]));const B=wGrp(b),L=wGrp(l),R=wGrp(r),
lo=[...L.keys()].filter(n=>B.has(n)),bo=[...B.keys()].filter(n=>L.has(n)),ord=[...new Set([...(J(lo)!==J(bo)?L.keys():R.keys()),...R.keys(),...L.keys()])],sets=[];
ord.forEach(n=>{const lg=L.get(n)||{},bg=B.get(n)||{},rg=R.get(n)||{};[...new Set([...Object.keys(lg),...Object.keys(rg),...Object.keys(bg)])].map(Number).sort((p,q)=>p-q).forEach(k=>{const v=p3(bg[k],lg[k],rg[k]);if(v)sets.push(...v)})});
return{log,sets,cardio:p3(b.cardio,l.cardio,r.cardio)}}
function wChanged(b,r){const B=wGrp(b),R=wGrp(r),o=[];R.forEach((g,n)=>Object.keys(g).forEach(k=>{if(J(g[k])!==J((B.get(n)||{})[k]))o.push({n,no:+k})}));return o}
/* 저장 상태 표시 */
function wsPill(k){const e=$('#wsst');if(!e)return;e.className='wst'+(k?' '+k:'');e.hidden=!k;e.innerHTML='<i></i>'+(k==='ing'?'저장 중…':k==='off'?'연결 끊김 · 이 폰에 보관 중':'저장됨')}
const wsLive=()=>!!(WS&&$('#sp [data-ws]'));
const wsTyping=()=>WS&&Date.now()-WS.lastIn<2000;
const kpKey=id=>'wsync:'+id;
function wsKeep(w,doc){try{localStorage.setItem(kpKey(w.id||w.pid),J({id:w.id||w.pid,uid:w.uid,d:w.d,rev:w.rev,base:w.base,doc,isNew:!w.id,t:Date.now()}))}catch(_){}}
function wsKeepClear(id){try{localStorage.removeItem(kpKey(id))}catch(_){}}
function wsOpen(x){if(isRO())return void(WS=null);
WS={id:x?x.id:null,pid:null,rev:x?x.rev||0:0,d:x?x.d:day,uid:OID(),base:x?docFromX(x):null,isNew:!x,lastIn:0};wsPill(x?'ok':'');
if(!x)return void(wd.ex.length&&wsKick());
let k=null;try{k=JSON.parse(localStorage.getItem(kpKey(x.id))||'null')}catch(_){}
if(k&&k.doc){WS.base=k.base||WS.base;WS.rev=k.rev||0;wApply(k.doc,[]);wsKick()}wsPull()}
function wsKick(){if(!WS)return;WS.lastIn=Date.now();clearTimeout(WS.timer);WS.timer=setTimeout(wsSave,1000);if(WS.id||WS.base)wsPill('ing')}
async function wsSave(){const w=WS;if(!w||isRO())return;clearTimeout(w.timer);if(!wsLive())return void(WS=null);if(w.saving)return void(w.again=true);
const doc=wDoc(),id=w.id||w.pid;
if(!id){if(!doc.sets.length&&!doc.cardio.length&&!doc.log.notes&&!(w.force&&doc.log.kinds.length))return wsPill('');w.pid=crypto.randomUUID()}
if(w.id&&w.base&&J(doc)===J(w.base))return wsPill('ok');
if(!navigator.onLine){wsKeep(w,doc);return wsPill('off')}
w.saving=true;wsPill('ing');
try{const r=await sb.rpc('save_workout',{p_id:w.id||w.pid,p_user:w.uid,p_date:w.d,p_rev:w.rev,p_log:doc.log,p_sets:doc.sets,p_cardio:doc.cardio});if(r.error)throw r.error;const v=r.data||{};
if(v.ok){const nw=!w.id;w.id=w.id||w.pid;w.rev=v.rev;w.base=doc;wsKeepClear(w.id);const x=wsPut(xFromDoc(w,doc));if(nw){wDraftClear();if(WS===w)wPlanSave(w.id)}w.saved=x;if(WS===w)wsPill('ok')}
else if(v.gone){w.saving=false;return wsGone(w)}
else{w.saving=false;await wsPull(true);w.again=true}}
catch(e){wsKeep(w,doc);if(e&&e.code){w.err=1;toast(saveErr(e))}else setTimeout(()=>{if(WS===w)wsSave()},5000);if(WS===w)wsPill('off')}
finally{w.saving=false;if(WS===w){if(w.pull){w.pull=false;wsPull()}if(w.again){w.again=false;wsSave()}}}}
async function wsFetch(id){const[a,b,c]=await Promise.all([sb.from('workout_logs').select('*').eq('id',id).maybeSingle(),sb.from('workout_sets').select('*').eq('workout_id',id).order('created_at'),
sb.from('workout_cardio').select('*').eq('workout_id',id).order('created_at')]);if(a.error||b.error||c.error)throw a.error||b.error||c.error;return a.data?xFromRows(a.data,b.data,c.data):null}
function wsWho(r){return r.updated_by===me.id?'다른 기기에서':viewAs?(viewAs.name||'회원')+'님이':'트레이너가'}
async function wsPull(now){const w=WS;if(!w||!w.id)return;if(w.saving&&!now)return void(w.pull=true);let x;try{x=await wsFetch(w.id)}catch(_){return}
if(WS!==w)return;if(!x)return wsGone(w);if(x.rev<=w.rev)return;
if(!now&&wsTyping())return void setTimeout(()=>{if(WS===w)wsPull()},2100);
const R=docFromX(x),L=wDoc(),B=w.base||R,M=wMerge(B,L,R),chg=wChanged(B,R),who=wsWho(x);w.base=R;w.rev=x.rev;wsPut(x);
if(J(M)!==J(L))wApply(M,chg);
if(chg.length||J(B.log)!==J(R.log))toast(who+' '+(chg.length?chg[0].n+' '+chg[0].no+'세트를':'기록을')+' 고쳤어요');
if(J(M)!==J(R))wsKick();else wsPill('ok')}
function wsGone(w){if(WS===w)WS=null;wsKeepClear(w.id||w.pid);S.workouts=S.workouts.filter(y=>String(y.id)!==String(w.id));toast('다른 기기에서 지운 기록이에요');closeS();render()}
/* 아직 무게·횟수를 안 쓴 종목과 세트: 서버에는 안 올라가니 다시 그릴 때와 이 기기 보관(wplan)에서 살려요 */
const wEmp=s=>!String(s.w).trim()&&!String(s.r).trim(),plKey=id=>'wplan:'+id;
function exKeep(ex0){ex0.forEach((e,i)=>{const m=wd.ex.find(q=>q.n===e.n);if(!m){if(e.sets.every(wEmp))wd.ex.splice(Math.min(i,wd.ex.length),0,e)}else if(e.sets.length>m.sets.length)m.sets.push(...e.sets.slice(m.sets.length).filter(wEmp))})}
function wPlanSave(id){try{if(wd.ex.some(e=>e.sets.some(wEmp)))localStorage.setItem(plKey(id),J({t:Date.now(),ex:wd.ex}));else localStorage.removeItem(plKey(id))}catch(_){}}
function wPlanClear(id){try{localStorage.removeItem(plKey(id))}catch(_){}}
function wPlanLoad(id){try{const p=JSON.parse(localStorage.getItem(plKey(id))||'null');if(!p)return;if(Date.now()-p.t>3*864e5)return wPlanClear(id);exKeep(p.ex)}catch(_){}}
/* 합친 내용으로 다시 그리되, 내가 막 추가한 빈 종목·세트, 펼침, 스크롤, 입력 중인 칸은 그대로 */
function wApply(doc,chg){const w=WS,sh=$('#sh'),sp=$('#sp'),y1=sh.scrollTop,y2=sp.scrollTop,a=document.activeElement,fd=$('#wfold'),open=fd&&fd.open,ex0=wd.ex;
let key=null,cs=null;if(a&&sp.contains(a)&&a!==document.body){key=a.id?'#'+a.id:['data-f','data-i','data-j','data-k','data-c','data-cue','data-df'].filter(t=>a.hasAttribute(t)).map(t=>'['+t+'="'+a.getAttribute(t)+'"]').join('');try{cs=a.selectionStart}catch(_){}}
w.applying=true;try{wForm(xFromDoc(w,doc))}finally{w.applying=false}
exKeep(ex0);drawSets();const f2=$('#wfold');if(f2&&open)f2.open=true;sh.scrollTop=y1;sp.scrollTop=y2;
if(key){const b=sp.querySelector(key);if(b){b.focus({preventScroll:true});try{if(cs!=null)b.setSelectionRange(cs,cs)}catch(_){}}}
chg.forEach(c=>{const i=wd.ex.findIndex(q=>q.n===c.n),k=$('#sets [data-a=skind][data-i="'+i+'"][data-j="'+(c.no-1)+'"]'),r=k&&k.closest('.sr');if(r){r.classList.add('hl');setTimeout(()=>r.classList.remove('hl'),1600)}})}
/* 완료: 남은 저장을 마치고 닫아요. 창 바깥을 눌러 닫을 때(auto)도 같고, 아무것도 안 바꾼 새 일지는 만들지 않고 빈 종목은 이 기기에 남겨 둬요 */
async function wsDone(auto){const w=WS;if(!w)return closeS();if(w.fin)return;w.fin=true;if(auto)wDraftSave();w.force=!auto||(!wd.ex.length&&J(wDoc())!==wDoc0);await wsSave();for(let i=0;i<50&&w.saving;i++)await new Promise(r=>setTimeout(r,100));
const doc=wsLive()?wDoc():null,ok=w.id&&(!doc||J(doc)===J(w.base));
if(!w.id&&!w.pid){WS=null;if(!auto)wDraftClear();else if(wd.ex.length)toast('이 기기에 저장했어요. 운동 기록을 다시 열면 이어져요');return closeS()}
if(!auto&&w.id)wPlanClear(w.id);
if(w.isNew&&w.saved)prCheck(w.saved);WS=null;
if(!ok&&!w.err)toast('인터넷이 연결되면 자동으로 올릴게요');else if(ok)toast('저장했어요');
if(w.isNew){dayBy.workouts=w.d;closeS();if(location.hash==='#workouts')render();else location.hash='#workouts'}else{closeS();render()}}
/* 보관해 둔(못 올린) 일지를 다시 연결되면 올려요. 지금 열린 일지는 화면에서 처리해요 */
async function wsFlush(){if(!me||isRO()||!navigator.onLine)return;let ks=[];try{ks=Object.keys(localStorage).filter(k=>k.indexOf('wsync:')===0)}catch(_){return}
for(const k of ks){let v;try{v=JSON.parse(localStorage.getItem(k))}catch(_){continue}if(!v||!v.doc||(WS&&(WS.id===v.id||WS.pid===v.id)))continue;
try{const x=await wsFetch(v.id),R=x?docFromX(x):null,M=R&&v.base?wMerge(v.base,v.doc,R):v.doc;if(!x&&v.rev){wsKeepClear(v.id);continue}
const r=await sb.rpc('save_workout',{p_id:v.id,p_user:v.uid,p_date:v.d,p_rev:x?x.rev:0,p_log:M.log,p_sets:M.sets,p_cardio:M.cardio});if(r.error||!r.data||!r.data.ok)continue;
wsKeepClear(v.id);if(v.isNew)try{localStorage.removeItem('wdraft:'+v.uid+':'+v.d)}catch(_){}
if(v.uid===OID()){wsPut(xFromDoc({id:v.id,uid:v.uid,d:v.d,rev:r.data.rev},M));if($('#sh').hidden)render()}}catch(_){}}}
/* 실시간: 보고 있는 사람(본인 또는 트레이너가 보는 회원)의 운동 기록이 바뀌면 알려 받아요 */
let WCH=null,WCU=null;
async function wsEvt(p){const n=p.new||{},o=p.old||{},id=n.id||o.id;if(!id||!me)return;
if(p.eventType==='DELETE'){if(WS&&WS.id===id&&wsLive())return wsGone(WS);const L=S.workouts.length;S.workouts=S.workouts.filter(y=>String(y.id)!==String(id));if(L!==S.workouts.length&&$('#sh').hidden)render();return}
if(n.user_id!==OID())return;if(WS&&WS.id===id&&wsLive()){if((n.rev||0)>WS.rev)wsPull();return}
const x=S.workouts.find(y=>String(y.id)===String(id));if(x&&(x.rev||0)>=(n.rev||0))return;
try{const nx=await wsFetch(id);if(nx){wsPut(nx);if($('#sh').hidden)render()}}catch(_){}}
function wsSub(){const uid=me&&me.p&&(me.p.role==='member'||viewAs)&&!me.p.is_demo?OID():null;if(uid===WCU||document.hidden)return;
if(WCH){try{sb.removeChannel(WCH)}catch(_){}WCH=null}WCU=uid;if(!uid||!sb.channel)return;
WCH=sb.channel('wlog-'+uid).on('postgres_changes',{event:'*',schema:'public',table:'workout_logs',filter:'user_id=eq.'+uid},wsEvt).on('postgres_changes',{event:'DELETE',schema:'public',table:'workout_logs'},wsEvt).subscribe()}
setInterval(wsSub,3000);
(()=>{const on=e=>{if(WS&&!WS.applying&&e.target.closest&&e.target.closest('#sp'))wsKick()};document.addEventListener('input',on);document.addEventListener('change',on);document.addEventListener('click',e=>{if(!e.target.closest('[data-a=save],[data-a=uwork],[data-a=shut]'))on(e)});
const sh=$('#sh');if(sh)new MutationObserver(()=>{if(sh.hidden&&WS&&!WS.applying)wsSave()}).observe(sh,{attributes:true,attributeFilter:['hidden']});
window.addEventListener('online',()=>{if(WS)wsSave();wsFlush()});setInterval(()=>{if(!document.hidden)wsFlush()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){wsSub();if(WS)wsPull();wsFlush()}})})();
