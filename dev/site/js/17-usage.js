/* ===== 사용 기록: 어떤 화면을 얼마나 쓰는지 세어서 앱을 고치는 데 써요 =====
   보내는 것: 이벤트 이름(예: 앱 열기, 화면 이동, 저장 버튼), 앱 버전, 화면 이름. 기록 내용(식단·몸무게·운동 내용 등)은 보내지 않아요.
   샘플 계정과 회원 보기 중에는 보내지 않고, 한 번 켤 때 최대 300개, 10개씩 묶어서 보내요. */
(function(){const Q=[],sid=Math.random().toString(36).slice(2,10),KEEP=['fab','save','rtstart','rtsave','wlog','qa','del','edit','pick','goal','wgsave'];let n=0;
function ok(){return typeof sb!=='undefined'&&typeof me!=='undefined'&&me&&me.id&&me.p&&!me.p.is_demo&&!(typeof viewAs!=='undefined'&&viewAs)}
function flush(){if(!Q.length||!ok())return;const rows=Q.splice(0,Q.length);try{sb.from('app_events').insert(rows).then(()=>{},()=>{})}catch(_){}}
function log(ev){try{if(!ok()||n>=300)return;n++;Q.push({version:APP_VER,event:ev,tab:tab(),sid});if(Q.length>=10)flush()}catch(_){}}
window.addEventListener('hashchange',()=>log('tab:'+tab()));
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&KEEP.includes(b.dataset.a))log('click:'+b.dataset.a)},true);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
window.addEventListener('pagehide',flush);
let t=0;const w=setInterval(()=>{if(ok()){clearInterval(w);log('open');log('tab:'+tab())}else if(++t>60)clearInterval(w)},1000)})();
