/* --- 비밀번호 변경 (설정 화면) --- */
/* 설정 화면에서 '회원 탈퇴 · 로그아웃 · 닫기' 줄 바로 앞에 끼워 넣어요 */
function acctSlot(html){const sp=$('#sp');if(!sp)return;const t=[...sp.querySelectorAll('button')].find(b=>/회원 탈퇴/.test(b.textContent)||b.dataset.a==='logout');if(t)t.insertAdjacentHTML('beforebegin',html);else sp.insertAdjacentHTML('beforeend',html)}
function acctPw(){const sp=$('#sp');if(!sp||!me||(me.p&&me.p.is_demo))return;acctSlot('<button type="button" class="cp" data-a="pwform" style="margin:12px 0 0">비밀번호 변경</button>')}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a=pwform],[data-a=pwsave]');if(!b)return;
if(b.dataset.a==='pwform'){$('#sp').innerHTML='<h2>비밀번호 변경</h2><label>새 비밀번호 (6자 이상)<input id="f_pw1" type="password" autocomplete="new-password"></label><label>새 비밀번호 확인<input id="f_pw2" type="password" autocomplete="new-password"></label><button type="button" class="save" data-a="pwsave">변경하기</button>';return}
const p1=$('#f_pw1').value,p2=$('#f_pw2').value;if(p1.length<6)return toast('비밀번호는 6자 이상이어야 해요');if(p1!==p2)return toast('두 비밀번호가 서로 달라요');if(busy)return;busy=true;
try{const r=await sb.auth.updateUser({password:p1});if(r.error)throw r.error;closeS();toast('비밀번호를 바꿨어요')}catch(x){toast('바꾸지 못했어요: '+(x.message||''))}finally{busy=false}});

/* --- 앱을 다시 열었을 때 최신 기록으로 (다른 기기에서 입력한 기록이 안 보이던 문제) --- */
let hideAt=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hideAt=Date.now();return}
if(!me||!me.p||!hideAt||Date.now()-hideAt<300000||busy||!$('#sh').hidden||(me.p.role!=='member'&&!viewAs))return;hideAt=0;loadAll().catch(()=>{})});

/* --- 팝업이 열려 있는 동안 뒤 화면은 스크롤되지 않게 고정하고, 닫으면 원래 위치로 --- */
(function(){const sh=$('#sh');if(!sh)return;let y=0,on=false;const bs=document.body.style;
new MutationObserver(()=>{const open=!sh.hidden;if(open===on)return;on=open;
if(open){y=window.scrollY;bs.position='fixed';bs.top='-'+y+'px';bs.left=bs.right='0';bs.width='100%'}
else{bs.position=bs.top=bs.left=bs.right=bs.width='';window.scrollTo(0,y)}}).observe(sh,{attributes:true,attributeFilter:['hidden']})})();

/* --- 식사 사진 주소는 1시간만 유효해서, 50분마다 새 주소로 바꿔 둬요 (앱을 오래 켜 둬도 사진이 안 깨지게) --- */
async function signPhotos(ps){const r=await sb.storage.from('meal-photos').createSignedUrls(ps,3600);let n=0;(r.data||[]).forEach(u=>{const x=S.meals.find(y=>y.path===u.path);if(x&&u.signedUrl){x.img=u.signedUrl;n++}});return n}
setInterval(async()=>{if(!me||!me.p||document.hidden||!$('#sh').hidden)return;const ps=[...new Set(S.meals.map(x=>x.path).filter(Boolean))];if(!ps.length)return;
try{if(await signPhotos(ps)&&['#today','#meals'].includes(location.hash||'#today'))render()}catch(e){}},50*60*1000);

/* --- 식사 입력 빠르게: 즐겨찾기(★, 이 기기에 저장) + 최근 먹은 음식 --- */
const favKey=()=>'fav_'+OID();
function favs(){try{return JSON.parse(localStorage.getItem(favKey())||'[]')}catch(e){return[]}}
function setFavs(a){try{localStorage.setItem(favKey(),JSON.stringify(a.slice(0,30)))}catch(e){}}
function recentFoods(){const seen=new Set(),out=[];[...S.meals].sort((a,b)=>(b.ts||0)-(a.ts||0)).forEach(m=>(m.it&&m.it.length?m.it:[{n:m.n,amt:m.amt,k:m.k,c:m.c,p:m.p,f:m.f}]).forEach(i=>{const k=(i.n||'').replace(/\s/g,'');if(k&&!seen.has(k)){seen.add(k);out.push(i)}}));return out}
function quickHTML(){if(!me)return'';const f=favs(),fk=new Set(f.map(x=>x.n.replace(/\s/g,''))),r=recentFoods().filter(i=>!fk.has(i.n.replace(/\s/g,''))).slice(0,8);
const g=(arr,s,star)=>arr.map((i,k)=>`<span class="qc"><button type="button" class="chip" data-a="qfood" data-s="${s}" data-i="${k}">${esc(i.n)}</button><button type="button" class="qs" data-a="qstar" data-s="${s}" data-i="${k}" aria-label="${star?'즐겨찾기 해제':'즐겨찾기 추가'}">${star?'★':'☆'}</button></span>`).join('');
return(f.length?`<div class="mut qh">즐겨찾기</div><div class="chips">${g(f,'f',true)}</div>`:'')+(r.length?`<div class="mut qh">최근 먹은 음식</div><div class="chips">${g(r,'r',false)}</div>`:'')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a=qfood],[data-a=qstar]');if(!b||!me)return;const src=b.dataset.s==='f'?favs():recentFoods().filter(i=>!favs().some(x=>x.n.replace(/\s/g,'')===i.n.replace(/\s/g,''))).slice(0,8),it=src[+b.dataset.i];if(!it)return;
if(b.dataset.a==='qstar'){const f=favs(),k=it.n.replace(/\s/g,''),has=f.some(x=>x.n.replace(/\s/g,'')===k);setFavs(has?f.filter(x=>x.n.replace(/\s/g,'')!==k):[{n:it.n,amt:it.amt,k:it.k,c:it.c,p:it.p,f:it.f},...f]);const q=$('#fquick');if(q)q.innerHTML=quickHTML();return}
$('#fq').value=fnm(it.n);$('#f_n').value=it.n;$('#fres').innerHTML='';
const fd=FOODS.find(x=>fnm(x.n).replace(/\s/g,'')===fnm(it.n).replace(/\s/g,'')),un=/회분/.test(it.amt||'')?1:/g$/.test(it.amt||'')?0:-1,g=fd&&un===(fd.s?1:0)?parseFloat(it.amt):0;
if(fd){pickFood(fd,g>0?g:0)}else{curFood=null;$('#fqty').hidden=true;$('#f_k').value=Math.round(it.k)||'';delete $('#f_k').dataset.man;$('#f_c').value=it.c||'';$('#f_p').value=it.p||'';$('#f_f').value=it.f||''}});

/* ===== 작성 중 팝업 보호: 팝업 바깥을 눌러도 쓰던 내용을 지키고, '이어쓰기' 버튼으로 다시 열어요 ===== */
(function(){
let dirty=false,stashing=false;const sh=$('#sh'),sp=$('#sp');if(!sh||!sp)return;
const KEEP='stp,stpk,qex,addset,adddrop,rmset,rmdrop,rmex,mvex,rmmain,addcd,rmcd,qfood,qstar,fpick,madd,mrm,rmimg,addbk,xdone,skind,addcue,mtime,rtn,rtpre,rtadd,rtdel,rtup,rtdn,rtedit';
const inSp=e=>e.target&&e.target.closest&&e.target.closest('#sp');
const pill=()=>$('#resume');
const rmPill=()=>{const p=pill();if(p)p.remove()};
document.addEventListener('input',e=>{if(inSp(e))dirty=true},true);
document.addEventListener('change',e=>{if(inSp(e))dirty=true},true);
document.addEventListener('click',e=>{if(!inSp(e))return;if(e.target.closest('.chip')||KEEP.split(',').includes((e.target.closest('[data-a]')||{dataset:{}}).dataset.a))dirty=true},true);
/* 팝업 내용이 통째로 바뀌면 새 팝업이니 상태를 처음으로 되돌려요 */
new MutationObserver(()=>{dirty=false;rmPill()}).observe(sp,{childList:true});
new MutationObserver(()=>{if(!sh.hidden){rmPill()}else if(!stashing){dirty=false;rmPill()}}).observe(sh,{attributes:true,attributeFilter:['hidden']});
function stash(){
  if(sp.querySelector('[data-ws]')){wsDone(true);return true} // 운동일지는 자동 저장이라 묻지 않고 저장하고 닫아요
  if(!dirty||sp.querySelector('input[type=password],#thm,[data-a=hrng]'))return false;
  stashing=true;sh.hidden=true;setTimeout(()=>{stashing=false},0);
  rmPill();const p=document.createElement('div');p.id='resume';
  p.innerHTML='<button type="button" data-r="go">✎ 작성 중인 기록 이어쓰기</button><button type="button" data-r="x" aria-label="작성 내용 지우기">✕</button>';
  document.body.appendChild(p);toast('쓰던 내용은 그대로 있어요');return true}
document.addEventListener('click',e=>{
  if(e.target.id==='sh'){e.stopPropagation();if(!stash())closeS();return}
  const r=e.target.closest('#resume [data-r]');if(!r)return;
  if(r.dataset.r==='go'){sh.hidden=false}
  else if(confirm('작성 중인 내용을 지울까요?')){dirty=false;rmPill();sp.innerHTML=''}
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sh.hidden){e.stopPropagation();if(!stash())closeS()}},true);
})();

