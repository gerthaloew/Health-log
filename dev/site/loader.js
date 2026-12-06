/* 앱 시작 도우미: supabase 라이브러리를 여러 주소에서 차례로 받아 오고, 받아지면 앱 코드를 순서대로 실행해요.
   12초가 지나도 앱이 안 열리면 원인을 찾을 수 있게 진단 정보를 화면에 보여줘요 */
(function(){
var V='2.110.9',U=['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@'+V,'https://unpkg.com/@supabase/supabase-js@'+V,'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'],i=0,done=false,errs=[],lib='받는 중';
window.addEventListener('error',function(e){errs.push((e.message||'오류')+(e.lineno?' ('+e.lineno+'줄)':''))});
window.addEventListener('unhandledrejection',function(e){var r=e.reason;errs.push('약속 실패: '+((r&&r.message)||r))});
function can(code){try{new Function(code);return '가능'}catch(x){return '불가'}}
function diag(){var l=['브라우저: '+navigator.userAgent,'화면 크기: '+screen.width+'x'+screen.height,
'문법 ?. : '+can('var a={};return a?.b'),'문법 ?? : '+can('return 1??2'),'catch 생략 : '+can('try{}catch{}'),
'저장소(localStorage): '+(function(){try{localStorage.setItem('_t','1');localStorage.removeItem('_t');return '가능'}catch(x){return '불가'}})(),
'라이브러리: '+(window.supabase?'받음':lib),'앱 코드 실행: '+(typeof window.render==='function'?'됨':'안 됨'),
'오류: '+(errs.length?errs.slice(0,4).join(' / '):'없음')];
return '<pre style="text-align:left;white-space:pre-wrap;word-break:break-all;font-size:11px;background:rgba(0,0,0,.06);padding:10px;border-radius:10px;margin:10px 0;user-select:text;-webkit-user-select:text">'+l.join('\n').replace(/</g,'&lt;')+'</pre>'}
function show(msg){var a=document.getElementById('auth');if(!a){a=document.createElement('div');a.id='auth';a.className='au';document.body.appendChild(a)}
a.innerHTML='<div class="ap"><h1>건강 기록</h1><p class="mut">'+msg+'</p>'+diag()+'<p class="mut" style="font-size:12px">위 회색 칸이 보이면 화면을 캡처해서 보내 주세요.</p><button class="save" onclick="location.reload()">다시 시도</button></div>'}
window.__diag=diag;
function boot(){if(done)return;done=true;var a=document.querySelectorAll('script[type="text/app"]');for(var k=0;k<a.length;k++){var s=document.createElement('script');s.text=a[k].text;document.body.appendChild(s)}}
function fail(){lib='못 받음';show('앱을 불러오지 못했어요. 와이파이를 끄고 모바일 데이터로도 열어 보세요.')}
function next(){if(window.supabase)return boot();if(i>=U.length)return fail();var s=document.createElement('script'),t=setTimeout(function(){s.onload=s.onerror=null;next()},7000);s.src=U[i++];s.onload=function(){clearTimeout(t);window.supabase?boot():next()};s.onerror=function(){clearTimeout(t);next()};document.head.appendChild(s)}
setTimeout(function(){var a=document.getElementById('auth');if(a&&/불러오는 중|연결이 오래/.test(a.textContent))show('앱이 열리지 않고 있어요.')},12000);
next();
})();
