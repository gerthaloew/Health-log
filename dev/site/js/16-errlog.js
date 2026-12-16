/* ===== 오류 자동 수집: 앱에서 난 오류를 관리자가 볼 수 있게 서버(app_errors)에 남겨요 =====
   보내는 것: 오류 내용, 앱 버전, 화면 위치, 기기 종류. 건강 기록 내용은 보내지 않아요.
   같은 오류는 한 번만, 한 번 켤 때 최대 5개까지만 보내고, 로그인 전에는 보내지 않아요. */
(function(){const seen=new Set(),SKIP=/ResizeObserver|^Script error\.?$|Non-Error promise rejection/;let n=0;
function send(kind,msg,stack){try{if(typeof sb==='undefined'||typeof me==='undefined'||!me||!me.id)return;
msg=String(msg||'').slice(0,500);if(!msg||SKIP.test(msg)||n>=5||seen.has(kind+msg))return;seen.add(kind+msg);n++;
sb.from('app_errors').insert({version:APP_VER,kind,message:msg,stack:String(stack||'').slice(0,2000),page:(location.hash||'#')+' '+(tab?tab():''),device:navigator.userAgent.slice(0,200)}).then(()=>{},()=>{})}catch(_){}}
window.addEventListener('error',e=>send('error',e.message,e.error&&e.error.stack));
window.addEventListener('unhandledrejection',e=>{const r=e.reason;send('promise',r&&r.message?r.message:r,r&&r.stack)})})();

/* ===== 관리자: 최근 오류 보기 (v1.7.0) =====
   회원 관리 화면의 "오류 N" 버튼: 마지막으로 "모두 확인함"을 누른 뒤 생긴 오류 수. 누르면 최근 30일 오류를 같은 것끼리 묶어 보여요. */
let ERRS=null;
const errSeen=()=>{try{return localStorage.getItem('err_seen')||''}catch(e){return''}};
async function errLoad(){if(ERRS)return;ERRS=[];try{const r=await sb.from('app_errors').select('created_at,version,kind,message,page,device')
.gte('created_at',new Date(Date.now()-30*864e5).toISOString()).order('created_at',{ascending:false}).limit(500);if(Array.isArray(r.data))ERRS=r.data}catch(e){}errPaint()}
const errNew=()=>{const s=errSeen();return(ERRS||[]).filter(e=>e.created_at>s).length};
function errBtn(){const n=errNew();return`<button class="cp" data-a="errbox" style="${n?'background:var(--pine);color:var(--onp)':'opacity:.6'}">오류 ${n}</button>`}
function errPaint(){const b=document.querySelector('[data-a=errbox]');if(b)b.outerHTML=errBtn()}
const errDev=u=>{u=u||'';const os=/iPad/.test(u)?'iPad':/iPhone/.test(u)?'iPhone':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':/Windows/.test(u)?'Windows':'기기';
return os+' · '+(/CriOS|Chrome/.test(u)?'Chrome':/Firefox|FxiOS/.test(u)?'Firefox':/Safari/.test(u)?'Safari':'브라우저')};
const errWhen=t=>{const d=new Date(Date.parse(t)+9*36e5).toISOString();return md(d.slice(0,10))+' '+d.slice(11,16)};
function errSheet(){const s=errSeen(),g={};(ERRS||[]).forEach(e=>{const k=(e.kind||'')+'|'+(e.message||'');const x=g[k]||(g[k]={e,n:0,nw:false});x.n++;if(e.created_at>s)x.nw=true});
const rows=Object.values(g);pageSheet('최근 오류 (30일)',rows.length?rows.map(x=>`<div class="erw"><b>${x.nw?'<i>새</i> ':''}${esc(x.e.message||x.e.kind||'')}</b>\
<span>${errWhen(x.e.created_at)} · v${esc(x.e.version||'')} · ${esc((x.e.page||'').trim()||'-')} · ${errDev(x.e.device)} <em>${x.n}번</em></span></div>`).join('')+
`<button class="save" data-a="errseen" style="margin-top:12px">모두 확인함</button>`:'<p class="mut">최근 30일 동안 오류가 없어요.</p>')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a=errbox],[data-a=errseen]');if(!b||!me||!me.p||me.p.role!=='admin')return;
if(b.dataset.a==='errbox')return errSheet();try{localStorage.setItem('err_seen',(ERRS&&ERRS[0]&&ERRS[0].created_at)||new Date().toISOString())}catch(x){}$('#sh').hidden=true;errPaint();toast('오류를 모두 확인했어요')});
