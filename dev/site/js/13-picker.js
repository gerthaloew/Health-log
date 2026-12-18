/* ===== 운동 추가 화면(검색·부위·기구 필터·여러 개 선택)과 운동별 기록 보기 ===== */
/* 에이블짐 노원역점 기구 + 기존 운동일지 이름 기준. 형식: 이름, 부위, 세부부위, 기구 (핀·원판 구분은 추정). 기구 시리즈 이름(MTS·ISO·셀렉트 등)이 앞에 오도록 */
const EXDB=[
  ['Newtech 스쿼트 & 카프레이즈','하체','앞허벅지','머신(원판)'],
  ['해머 핵 프레스','하체','앞허벅지','머신(원판)'],
  ['해머 레그 프레스','하체','앞허벅지','머신(원판)'],
  ['브이스쿼트','하체','앞허벅지','머신(원판)'],
  ['리니어 핵 스쿼트','하체','앞허벅지','머신(원판)'],
  ['핵 스쿼트','하체','앞허벅지','머신(원판)'],
  ['펜듈럼 스쿼트','하체','앞허벅지','머신(원판)'],
  ['M-Torture 스쿼트','하체','앞허벅지','머신(원판)'],
  ['파워 레그프레스','하체','앞허벅지','머신(원판)'],
  ['스쿼트(머신)','하체','앞허벅지','머신(원판)'],
  ['스쿼트 프레스','하체','앞허벅지','머신(원판)'],
  ['시티드 레그프레스','하체','앞허벅지','머신(핀)'],
  ['레그 익스텐션','하체','앞허벅지','머신(핀)'],
  ['스미스 스쿼트','하체','앞허벅지','스미스'],
  ['스쿼트','하체','앞허벅지','바벨'],
  ['런지','하체','앞허벅지','덤벨'],
  ['워킹 런지','하체','앞허벅지','덤벨/바벨/맨몸'],
  ['고블릿 스쿼트','하체','앞허벅지','덤벨'],
  ['레그컬','하체','뒷허벅지','머신(핀)'],
  ['셀렉트 시티드 레그 컬','하체','뒷허벅지','머신(핀)'],
  ['스티프 데드리프트','하체','뒷허벅지','바벨'],
  ['덤벨 루마니안 데드리프트','하체','뒷허벅지','덤벨'],
  ['아웃타이(힙 어브덕션)','하체','엉덩이','머신(핀)'],
  ['힙 쓰러스트','하체','엉덩이','머신(원판)'],
  ['스탠딩 힙 쓰러스트','하체','엉덩이','머신(원판)'],
  ['글루트(몬스터 글루트)','하체','엉덩이','머신(원판)'],
  ['불가리안 스플릿 스쿼트','하체','엉덩이','덤벨'],
  ['스텝업','하체','엉덩이','덤벨'],
  ['바벨 힙 쓰러스트','하체','엉덩이','바벨'],
  ['케이블 킥백','하체','엉덩이','케이블'],
  ['이너타이(힙 어덕션)','하체','안쪽허벅지','머신(핀)'],
  ['카프레이즈','하체','종아리','머신(핀)/머신(원판)'],
  ['파나타 티바 로우','등','중부','머신(원판)'],
  ['해머 티바 로우','등','중부','머신(원판)'],
  ['Repcon 리니어 로우','등','중부','머신(원판)'],
  ['메가메스 티바 로우','등','중부','머신(원판)'],
  ['DY 로우','등','중부','머신(원판)'],
  ['ISO 레터럴 로우','등','중부','머신(원판)'],
  ['ISO 레터럴 로우(원암)','등','중부','머신(원판)'],
  ['로우 로우','등','중부','머신(원판)'],
  ['셀렉트 로우(언더)','등','중부','머신(핀)'],
  ['셀렉트 로우(오버)','등','중부','머신(핀)'],
  ['셀렉트 로우(와이드)','등','중부','머신(핀)'],
  ['시티드 로우(케이블 로우, 롱 풀)','등','중부','케이블'],
  ['투암 덤벨 로우','등','중부','덤벨'],
  ['체스트 서포티드 투암 덤벨 로우','등','중부','덤벨'],
  ['덤벨 로우(원암)','등','중부','덤벨'],
  ['덤벨 슈러그','등','중부','덤벨'],
  ['바벨 로우','등','중부','바벨'],
  ['스미스 로우','등','중부','스미스'],
  ['MTS 하이 로우','등','광배','머신(원판)'],
  ['프론트 풀 다운','등','광배','머신(원판)'],
  ['프론트 풀 다운(원암)','등','광배','머신(원판)'],
  ['와이드 풀 다운','등','광배','머신(원판)'],
  ['셀렉트 랫 풀 다운','등','광배','머신(핀)'],
  ['어시스트 풀 업','등','광배','머신(핀)'],
  ['랫 풀 다운','등','광배','케이블'],
  ['암 풀 다운','등','광배','케이블'],
  ['풀 업','등','광배','맨몸'],
  ['덤벨 풀오버','등','광배','덤벨'],
  ['루마니안 데드리프트','등','허리','바벨'],
  ['데드리프트','등','허리','바벨'],
  ['너틸러스 백 익스텐션','등','허리','머신(핀)'],
  ['MTS 체스트 프레스','가슴','중간가슴','머신(원판)'],
  ['ISO 벤치프레스','가슴','중간가슴','머신(원판)'],
  ['셀렉트 체스트 프레스','가슴','중간가슴','머신(핀)'],
  ['체스트 프레스','가슴','중간가슴','머신(핀)'],
  ['펙 덱 플라이','가슴','중간가슴','머신(핀)'],
  ['스미스 벤치프레스','가슴','중간가슴','스미스'],
  ['벤치프레스','가슴','중간가슴','바벨'],
  ['덤벨 벤치프레스','가슴','중간가슴','덤벨'],
  ['덤벨 플라이','가슴','중간가슴','덤벨'],
  ['케이블 크로스오버','가슴','중간가슴','케이블'],
  ['푸쉬업','가슴','중간가슴','맨몸'],
  ['슈퍼 인클라인 프레스','가슴','윗가슴','머신(원판)'],
  ['ISO 인클라인 프레스','가슴','윗가슴','머신(원판)'],
  ['스미스 인클라인 프레스','가슴','윗가슴','스미스'],
  ['인클라인 바벨 프레스','가슴','윗가슴','바벨'],
  ['인클라인 벤치프레스','가슴','윗가슴','바벨'],
  ['인클라인 덤벨 프레스','가슴','윗가슴','덤벨'],
  ['MTS 디클라인 프레스','가슴','아랫가슴','머신(원판)'],
  ['딥스','가슴','아랫가슴','맨몸'],
  ['IKK 스탠딩 숄더 프레스','어깨','전면','머신(원판)'],
  ['MTS 숄더프레스','어깨','전면','머신(원판)'],
  ['Cybex OHP','어깨','전면','머신(원판)'],
  ['바이킹 프레스','어깨','전면','머신(원판)'],
  ['셀렉트 숄더프레스','어깨','전면','머신(핀)'],
  ['스미스 숄더 프레스','어깨','전면','스미스'],
  ['덤벨 숄더프레스','어깨','전면','덤벨'],
  ['덤벨 프론트 레이즈','어깨','전면','덤벨'],
  ['바벨 오버헤드 프레스','어깨','전면','바벨'],
  ['레터럴 레이즈 머신','어깨','측면','머신(핀)'],
  ['셀렉트 레터럴 레이즈','어깨','측면','머신(핀)'],
  ['사이드 레터럴 레이즈','어깨','측면','덤벨'],
  ['시티드 사이드 레터럴 레이즈','어깨','측면','덤벨'],
  ['케이블 레터럴 레이즈','어깨','측면','케이블'],
  ['업라이트 로우','어깨','측면','바벨'],
  ['리어델트 플라이','어깨','후면','머신(핀)'],
  ['체스트 서포티드 리어델트 플라이','어깨','후면','머신(핀)'],
  ['벤트오버 리어델트 플라이','어깨','후면','덤벨'],
  ['이거저거종종(후면)','어깨','후면','덤벨'],
  ['페이스 풀','어깨','후면','케이블'],
  ['셀렉트 암 컬','팔','이두','머신(핀)'],
  ['덤벨 해머 컬','팔','이두','덤벨'],
  ['덤벨 컬','팔','이두','덤벨'],
  ['인클라인 덤벨 컬','팔','이두','덤벨'],
  ['바벨 컬','팔','이두','바벨'],
  ['프리처 컬','팔','이두','바벨'],
  ['케이블 컬','팔','이두','케이블'],
  ['덤벨 오버헤드 익스텐션','팔','삼두','덤벨'],
  ['덤벨 킥백','팔','삼두','덤벨'],
  ['케이블 익스텐션','팔','삼두','케이블'],
  ['트라이셉스 푸쉬다운','팔','삼두','케이블'],
  ['케이블 오버헤드 트라이셉스 익스텐션','팔','삼두','케이블'],
  ['라잉 트라이셉스 익스텐션','팔','삼두','바벨'],
  ['클로즈그립 벤치프레스','팔','삼두','바벨'],
  ['벤치 딥스','팔','삼두','맨몸'],
  ['리버스 컬','팔','전완','바벨'],
  ['손목 컬','팔','전완','덤벨'],
  ['크런치','복근','복근','맨몸'],
  ['레그 레이즈','복근','복근','맨몸'],
  ['행잉 레그 레이즈','복근','복근','맨몸'],
  ['케이블 크런치','복근','복근','케이블'],
  ['플랭크','복근','코어','맨몸'],
  ['러시안 트위스트','복근','코어','맨몸'],
  ['앱 휠 롤아웃','복근','코어','맨몸'],
].flat(); // 형식: 이름, 부위, 세부 부위, 기구 (한 줄에 운동 하나)
const XR=[];for(let i=0;i+3<EXDB.length;i+=4)XR.push({n:EXDB[i],p:EXDB[i+1],s:EXDB[i+2],e:EXDB[i+3]});
XR.forEach(r=>{const a=EXD[r.p];if(a&&!a.includes(r.n))a.push(r.n)});
const XPC={'하체':'#A47CCB','등':'#4FA89B','가슴':'#D9728F','어깨':'#D99A2B','팔':'#5B9BD5','복근':'#7C88B5'},
XSUB={'하체':['앞허벅지','뒷허벅지','엉덩이','안쪽허벅지','종아리'],'등':['광배','중부','허리'],'가슴':['윗가슴','중간가슴','아랫가슴'],'어깨':['전면','측면','후면'],'팔':['이두','삼두','전완'],'복근':['복근','코어']},
XEQ=['바벨','덤벨','머신(핀)','머신(원판)','케이블','스미스','맨몸'],
XT=[['fav','즐겨찾기'],['all','운동'],['my','내 운동']];
let XS={tab:'all',q:'',p:'',s:'',e:'',sel:[],fold:false,mk:null};
const XREN={"뉴텍 스쿼트 & 카프레이즈": "Newtech 스쿼트 & 카프레이즈", "토처 스쿼트": "M-Torture 스쿼트", "렙콘 리니어 로우": "Repcon 리니어 로우", "리니어 로우": "Repcon 리니어 로우",
 "아웃타이": "아웃타이(힙 어브덕션)", "이너타이": "이너타이(힙 어덕션)", "글루트": "글루트(몬스터 글루트)", "몬스터 글루트": "글루트(몬스터 글루트)", "롱 풀": "시티드 로우(케이블 로우, 롱 풀)",
 "시티드 로우": "시티드 로우(케이블 로우, 롱 풀)", "케이블 로우": "시티드 로우(케이블 로우, 롱 풀)", "하이 로우": "MTS 하이 로우", "원암 레터럴 로우": "ISO 레터럴 로우(원암)", "원암 프론트 풀 다운": "프론트 풀 다운(원암)",
 "원암 덤벨 로우": "덤벨 로우(원암)", "ISO 레터럴 인클라인 프레스": "ISO 인클라인 프레스", "사이벡스 OHP": "Cybex OHP", "덤벨 오버 헤드 익스텐션": "덤벨 오버헤드 익스텐션", "래터럴": "레터럴"};
const xRen=n=>XREN[n]||n;
function xfav(){try{return[...new Set(JSON.parse(localStorage.getItem('xfav')||'[]').map(xRen))]}catch(_){return[]}}
function xfavSave(a){try{localStorage.setItem('xfav',JSON.stringify(a))}catch(_){}}
const xInfo=n=>XR.find(r=>r.n===n)||null;
const xIco=(p)=>`<span class="xi" style="background:${XPC[p]||'#8C96BF'}">${esc((p||'운')[0])}</span>`;
function xRows(){const my=(S.myex||[]).map(x=>({n:x.name,p:x.part||'',s:'',e:'내 운동'})),f=xfav(),q=XS.q.replace(/\s/g,'');
let a=XS.tab==='my'?my:XS.tab==='fav'?[...XR,...my].filter(r=>f.includes(r.n)):XR;
if(XS.p)a=a.filter(r=>r.p===XS.p);if(XS.s)a=a.filter(r=>r.s===XS.s);if(XS.e)a=a.filter(r=>r.e.split('/').includes(XS.e));
if(q)a=a.filter(r=>r.n.replace(/\s/g,'').includes(q));
return a.sort((x,y)=>x.n.localeCompare(y.n,'ko'))}
function xList(){const el=$('#xl');if(!el)return;const on=new Set(wd.ex.map(x=>x.n)),f=xfav(),a=xRows();
el.innerHTML=a.map(r=>`<div class="xr${XS.sel.includes(r.n)||on.has(r.n)?' on':''}" data-a="xrow" data-n="${esc(r.n)}">${xIco(r.p)}<span class="xn"><b>${esc(r.n)}</b><small>${xnGet(r.n)?'<span class="xnk">메모</span>':''}${esc([r.p,
r.s,r.e].filter(Boolean).join(' · '))}${on.has(r.n)?' · 추가됨':''}</small></span><button type="button" class="xh2${f.includes(r.n)?' on':''}" data-a="xheart" data-n="${esc(r.n)}" aria-label="즐겨찾기">${f.includes(r.n)?'♥':'♡'}</button></div>`).join('')||`<p class="empty">${XS.tab==='fav'?'하트를 누르면 여기에 모여요.':XS.tab==='my'?'+ 버튼으로 내 운동을 만들 수 있어요.':'찾는 운동이 없어요. 위의 + 버튼으로 직접 만들 수 있어요.'}</p>`;

if(XS.q.trim()&&!XS.mk&&!a.some(r=>r.n.replace(/\s/g,'')===XS.q.replace(/\s/g,'')))el.innerHTML+=`<button type="button" class="xq2" data-a="xnew">‘${esc(XS.q.trim())}’ 내 운동으로 추가</button>`;
const b=$('#xdone');if(b){b.textContent=XS.sel.length?XS.sel.length+'개 운동 추가':'운동을 선택해 주세요';b.disabled=!XS.sel.length}}
function xDraw(){const o=$('#xp');if(!o)return;const fl=[XS.p,XS.s,XS.e].filter(Boolean),chip=(a,v,t)=>`<button type="button" class="chip${(a==='xpart'?XS.p:a==='xsub'?XS.s:XS.e)===v?' on':''}" data-a="${a}" data-v="${esc(v)}">${esc(t)}</button>`;
o.innerHTML=`<div class="xh"><button type="button" class="xb" data-a="xclose" aria-label="닫기">‹</button><b>운동 추가</b><button type="button" class="xb" data-a="xnew" aria-label="내 운동 만들기">+</button></div>
<input id="xq" class="xs" placeholder="운동 검색" value="${esc(XS.q)}" autocomplete="off">
<div class="xt">${XT.map(([k,t])=>`<button type="button" class="${XS.tab===k?'on':''}" data-a="xtab" data-v="${k}">${t}</button>`).join('')}</div>
<div class="xf"><div class="xfs" data-a="xfold"><span>필터 <b>${fl.length?esc(fl.join(' · ')):'전체'}</b></span><span>${XS.fold?'펼치기':'접기'}</span></div>${XS.fold?'':`<div class="xc"><em>부위</em>${chip('xpart','','전체')}${Object.keys(XPC).map(p=>chip('xpart',p,p)).join('')}</div>${XS.p?`<div class="xc"><em></em>${XSUB[XS.p].map(s=>chip('xsub',s,s)).join('')}</div>`:''}<div class="xc"><em>기구</em>${chip('xeq','','전체')}${XEQ.map(e=>chip('xeq',e,e)).join('')}</div>`}</div>
<div class="xl" id="xl"></div>${XS.mk?`<div class="xmk"><b>내 운동 만들기</b><input id="xmn" class="xs" placeholder="운동 이름" value="${esc(XS.mk.n)}" autocomplete="off"><div class="xc">${Object.keys(XPC).map(p=>`<button type="button" class="chip${XS.mk.p===p?' on':''}" data-a="xmpart" data-v="${p}">${p}</button>`).join('')}</div><div class="xmb"><button type="button" class="cp" data-a="xmcancel">취소</button><button type="button" class="save" data-a="xmok">만들기</button></div></div>`:''}
<div class="xbar"><button type="button" class="save" id="xdone" data-a="xdone" disabled></button></div>`;xList()}
function xOpen(){XS={tab:'all',q:'',p:'',s:'',e:'',sel:[],fold:false,mk:null};const ps=gv('wb');if(ps.length===1)XS.p=ps[0];let o=$('#xp');if(!o){o=document.createElement('div');o.id='xp';o.className='xp';document.body.appendChild(o)}o.hidden=false;xDraw()}
function xClose(){const o=$('#xp');if(o)o.hidden=true}
document.addEventListener('input',e=>{if(e.target.id==='xq'){XS.q=e.target.value;xList()}if(e.target.id==='xmn'&&XS.mk)XS.mk.n=e.target.value});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
if(a==='xopen')return xOpen();
if(a==='xclose')return xClose();
if(a==='xtab'){XS.tab=v;return xDraw()}
if(a==='xfold'){XS.fold=!XS.fold;return xDraw()}
if(a==='xpart'){XS.p=v;XS.s='';return xDraw()}
if(a==='xsub'){XS.s=XS.s===v?'':v;return xDraw()}
if(a==='xeq'){XS.e=v;return xDraw()}
if(a==='xheart'){e.stopPropagation();const n=b.dataset.n,f=xfav(),i=f.indexOf(n);if(i<0)f.push(n);else f.splice(i,1);xfavSave(f);return xList()}
if(a==='xrow'){const n=b.dataset.n;if(wd.ex.some(x=>x.n===n))return toast('이미 추가한 종목이에요');const i=XS.sel.indexOf(n);if(i<0)XS.sel.push(n);else XS.sel.splice(i,1);return xList()}
if(a==='xnew'){XS.mk={n:XS.q.trim(),p:XS.p||gv('wb')[0]||''};xDraw();const i=$('#xmn');if(i&&!i.value)i.focus();return}
if(a==='xmpart'){XS.mk.p=v;return xDraw()}
if(a==='xmcancel'){XS.mk=null;return xDraw()}
if(a==='xmok'){const n=(XS.mk.n||'').trim();if(!n)return toast('운동 이름을 입력해 주세요');if(XR.some(r=>r.n===n)||(S.myex||[]).some(x=>x.name===n))return toast('이미 있는 운동이에요');const p=XS.mk.p;S.myex=S.myex||[];S.myex.push({name:n,part:p});sb.from('user_exercises').insert({user_id:OID(),name:n,part:p||null}).then(()=>{},()=>{});XS.tab='my';XS.sel.push(n);XS.mk=null;XS.q='';return xDraw()}
if(a==='xdone'){if(!XS.sel.length)return;XS.sel.forEach(n=>addEx(n));xClose();drawSets();drawQex();return}
if(a==='xhist')return xHist(b.dataset.n);
if(a==='xhf')return xHist(XH.n,v);
if(a==='xhclose'){const o=$('#xhp');if(o)o.hidden=true}});
/* 운동별 기록: 날짜별 세트와 추정 1RM 변화. PT 기록과 개인 운동을 한 화면에서 이어서 봐요 (F-08) */
const XH={n:'',f:'all'};
function xHist(n,f){XH.n=n;XH.f=f||'all';
const N=v=>v==null||v===''||isNaN(+v)?0:+v,r10=v=>Math.round(v*10)/10;
const all=(S.workouts||[]).filter(w=>(w.sets||[]).some(s=>s.n===n)).sort((a,b)=>a.d<b.d?1:-1).map(w=>{
const ss=w.sets.filter(s=>s.n===n&&s.dn<=0&&s.dn!==-1),top=ss.reduce((m,s)=>N(s.w)>N(m&&m.w)?s:m,null);
return{d:w.d,pt:(w.g||[]).includes('PT'),t:ss.map(sTxt).join(', '),k:ss.length,top,
cue:(w.sets.find(s=>s.n===n&&s.c)||{}).c||'',
rm:Math.max(0,...ss.map(s=>N(s.w)>0&&N(s.r)>0?N(s.w)*(1+N(s.r)/30):0))}});
const nPT=all.filter(r=>r.pt).length,nMe=all.length-nPT,both=nPT>0&&nMe>0;
if(!both)XH.f='all';
const rows=all.filter(r=>XH.f==='all'||(XH.f==='pt')===r.pt);
const pts=rows.filter(r=>r.rm>0).slice(0,12).reverse(),info=xInfo(n)||{p:partOf(n)};
let svg='';if(pts.length>1){const W=300,H=90,mx=Math.max(...pts.map(r=>r.rm)),mn=Math.min(...pts.map(r=>r.rm)),sp=mx-mn||1,
xy=pts.map((r,i)=>[10+i*(W-20)/(pts.length-1),H-12-(r.rm-mn)/sp*(H-30),r.pt]);
svg=`<svg viewBox="0 0 ${W} ${H}" class="xchart"><polyline fill="none" stroke="var(--pine)" stroke-width="2.5" stroke-linejoin="round" \
stroke-linecap="round" points="${xy.map(p=>p[0]+','+p[1]).join(' ')}"/>${xy.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" \
r="${both?4:3.5}" fill="${both&&!p[2]?'var(--sf)':'var(--pine)'}" stroke="var(--pine)" stroke-width="2"/>`).join('')}</svg>`;
if(both)svg+=`<div class="xleg"><span><i class="pt"></i>PT</span><span><i></i>개인 운동</span></div>`}
const best=pts.length?Math.max(...pts.map(r=>r.rm)):0;
/* 이어서 하기: 마지막 PT와 그 뒤 개인 운동 */
let cont='';const lp=XH.f==='all'?all.find(r=>r.pt&&r.top&&N(r.top.w)>0):null;
if(lp){const me=all.find(r=>!r.pt&&r.top&&N(r.top.w)>0),aft=me&&me.d>lp.d,pw=N(lp.top.w);
const box=(h,r)=>`<div class="xcb"><small>${h} · ${md(r.d)}</small><b>${esc(sTxt(r.top))}</b><small>${r.k}세트</small></div>`;
let tip;if(!aft)tip=`다음 개인 운동은 <b>${r10(Math.max(2.5,Math.round((pw-2.5)/2.5)*2.5))}kg</b>부터 해 보세요.`;
else if(N(me.top.w)>=pw)tip='개인 운동에서도 PT 무게만큼 하고 있어요.';
else tip=`다음 개인 운동은 <b>${r10(Math.min(pw,N(me.top.w)+2.5))}kg</b>부터 해 보세요.`;
cont=`<div class="xcont"><div class="xct">이어서 하기</div><div class="xcg">${box('마지막 PT',lp)}${me?box(aft?'그 뒤 개인':'지난 개인',me):`\
<div class="xcb"><small>개인 운동</small><b>아직 없어요</b></div>`}</div><p>${tip}${lp.cue?` 트레이너 큐잉: "${esc(lp.cue)}"`:''}</p></div>`}
const chip=(v,t)=>`<button type="button" class="chip${XH.f===v?' on':''}" data-a="xhf" data-v="${v}" aria-pressed="${XH.f===v}">${t}</button>`;
const tag=r=>both?`<span class="xtag${r.pt?' pt':''}">${r.pt?'PT':'개인'}</span>`:'';
let o=$('#xhp');if(!o){o=document.createElement('div');o.id='xhp';o.className='xp';document.body.appendChild(o)}o.hidden=false;
o.innerHTML=`<div class="xh"><button type="button" class="xb" data-a="xhclose" aria-label="닫기">‹</button><b>${esc(n)}</b><span class="xb"></span>\
</div><div class="xbody"><div class="xmeta">${xIco(info.p)}<span>${esc([info.p,info.s,info.e].filter(Boolean).join(' · ')||'기록 보기')}</span></div>${xnBox(n,1)}\
${both?`<div class="chips xhf" role="group" aria-label="기록 구분">${chip('all','전체 '+all.length)}${chip('pt','PT '+nPT)}${chip('me','개인 운동 '+nMe)}</div>`:''}${cont}\
<h3 class="sh3">추정 1RM 변화</h3>${best?`<div class="rm">최고 ${r10(best)}kg <small class="mut">(무게 × (1 + 횟수/30))</small></div>`:''}${svg||`\
<p class="mut">${best?'기록이 2번 이상 쌓이면 그래프가 나와요.':'무게와 횟수를 기록하면 계산돼요.'}</p>`}<p class="mut" style="font-size:12px">추정값이에요. 무리해서 최대 중량을 시도하지 마세요.</p>\
<h3 class="sh3">이전 내역</h3>${rows.length?rows.slice(0,30).map(r=>`<div class="row"><span class="n"><b>${md(r.d)}</b>${tag(r)}<small>${esc(r.t)}</small>\
${r.pt&&r.cue?`<small>큐잉 · ${esc(r.cue)}</small>`:''}</span></div>`).join(''):'<p class="mut">아직 기록이 없어요.</p>'}</div>`}
