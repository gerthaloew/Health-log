/* ===== 오류 자동 수집: 앱에서 난 오류를 관리자가 볼 수 있게 서버(app_errors)에 남겨요 =====
   보내는 것: 오류 내용, 앱 버전, 화면 위치, 기기 종류. 건강 기록 내용은 보내지 않아요.
   같은 오류는 한 번만, 한 번 켤 때 최대 5개까지만 보내고, 로그인 전에는 보내지 않아요. */
(function(){const seen=new Set(),SKIP=/ResizeObserver|^Script error\.?$|Non-Error promise rejection/;let n=0;
function send(kind,msg,stack){try{if(typeof sb==='undefined'||typeof me==='undefined'||!me||!me.id)return;
msg=String(msg||'').slice(0,500);if(!msg||SKIP.test(msg)||n>=5||seen.has(kind+msg))return;seen.add(kind+msg);n++;
sb.from('app_errors').insert({version:APP_VER,kind,message:msg,stack:String(stack||'').slice(0,2000),page:(location.hash||'#')+' '+(tab?tab():''),device:navigator.userAgent.slice(0,200)}).then(()=>{},()=>{})}catch(_){}}
window.addEventListener('error',e=>send('error',e.message,e.error&&e.error.stack));
window.addEventListener('unhandledrejection',e=>{const r=e.reason;send('promise',r&&r.message?r.message:r,r&&r.stack)})})();
