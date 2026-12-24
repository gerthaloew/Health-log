/* 모든 파일이 불러와진 뒤 첫 화면을 그려요 */
render();

/* 10초가 지나도 '불러오는 중'이면 멈춘 것이니 안내와 다시 시도 버튼을 보여줘요 */
setTimeout(()=>{const a=$('#auth');if(!a||me||!/불러오는 중/.test(a.textContent))return;
a.innerHTML='<div class="ap"><h1>건강 기록</h1><p class="mut">연결이 오래 걸리고 있어요. 인터넷을 확인하고 다시 시도해 주세요.</p><button class="save" onclick="location.reload()">다시 시도</button><button class="save" style="background:none;color:var(--fat)" onclick="try{Object.keys(localStorage).filter(k=>k.indexOf(\'sb-\')===0).forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload()">저장된 로그인 지우고 다시 시작</button></div>'},10000);

/* 앱 파일을 기기에 저장해 두는 서비스 워커 등록 (연결이 불안정해도 앱 화면이 열려요) */
try{if('serviceWorker' in navigator&&location.protocol==='https:')window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}catch(_){}

/* 새 버전 알림: 앱을 켤 때와 다시 열 때마다 서버의 최신 버전과 비교해서, 다르면 위쪽에 '업데이트' 안내를 띄워요 */
(function(){const cur=(document.querySelector('meta[name=build]')||{}).content;if(!cur||location.protocol!=='https:')return;let busy=false;
async function chk(){if(busy||$('#upd'))return;busy=true;try{const r=await fetch(location.pathname+'?chk='+Date.now(),{cache:'no-store'}),m=(await r.text()).match(/name="build" content="([^"]+)"/);
if(m&&m[1]!==cur){const d=document.createElement('button');d.id='upd';d.type='button';d.className='upd';d.textContent='새 버전이 있어요 · 눌러서 업데이트';
d.onclick=()=>{try{navigator.serviceWorker.getRegistration().then(g=>g&&g.update()).catch(()=>{})}catch(_){}location.replace(location.pathname+'?v='+m[1])};document.body.appendChild(d)}}catch(_){}busy=false}
setTimeout(chk,2500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()})})();

/* 달력을 옆으로 밀면 이전·다음 달로 넘어가요 (달력의 ‹ › 버튼과 같은 동작) */
(function(){let x0=0,y0=0,el=null;
document.addEventListener('touchstart',e=>{el=e.touches.length===1?e.target.closest('.cg,.mcal,.cw'):null;if(el){x0=e.touches[0].clientX;y0=e.touches[0].clientY}},{passive:true});
document.addEventListener('touchend',e=>{if(!el)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0,c=el;el=null;if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.6)return;
const b=c.parentNode.querySelector('[aria-label="'+(dx<0?'다음 달':'이전 달')+'"]');if(b)b.click()},{passive:true});
})();

/* 버튼을 누르고 있는 동안은 화면 글자 선택을 잠깐 막아요 (아이폰은 버튼을 길게 누르면 옆 글자까지 선택해요) */
(function(){const c=document.documentElement.classList,off=()=>c.remove('press');
document.addEventListener('touchstart',e=>c.toggle('press',!!e.target.closest('button,.tap,summary')),{passive:true});
document.addEventListener('touchend',off,{passive:true});document.addEventListener('touchcancel',off,{passive:true});
})();
