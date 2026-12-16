/* ===== Supabase 연결 ===== */
function showDemoBar(){let v=$('#vb');if(!v){v=document.createElement('div');v.id='vb';v.className='vb';document.body.appendChild(v)}v.innerHTML='<span>샘플 계정 · 둘러보기 전용</span><button class="cp" data-a="logout">로그아웃</button>'}
function isRO(){return !!(viewAs&&!viewAs.edit)||!!(me&&me.p&&me.p.is_demo&&!viewAs)}
function roMsg(){return (me&&me.p&&me.p.is_demo&&!viewAs)?'샘플 계정은 둘러보기만 가능해요':'이 회원은 아직 열람만 동의했어요. 회원이 설정 화면에서 동의를 다시 확인하면 입력·수정할 수 있어요'}
const SB_URL='https://oxdnxbfwbicpueaunxgi.supabase.co',SB_KEY='sb_publishable_oBZKBi5cws0-OD-GkxiV7w_vyLuzQ-D';
if(typeof supabase==='undefined'){document.body.insertAdjacentHTML('afterbegin','<div class="au"><div class="ap"><h1>연결 오류</h1><p>필요한 파일을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.</p></div></div>');throw new Error('supabase lib missing')}
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,lock:async(n,t,fn)=>await fn()}});
let me=null;
const num=v=>v==null?undefined:+v;
/* 저장 실패: 통신 문제면 쉬운 말로 안내하고, 한 번은 자동으로 다시 시도해요 */
const isNet=m=>/Failed to fetch|NetworkError|Load failed|network/i.test(m||'');
const saveErr=e=>{const m=(e&&e.message)||'';return isNet(m)?'인터넷 연결이 불안정해서 저장하지 못했어요. 입력한 내용은 그대로 있으니 연결을 확인하고 다시 눌러 주세요':'저장하지 못했어요: '+m};
const retryQ=async f=>{let r=await f();if(r&&r.error&&isNet(r.error.message)){await new Promise(o=>setTimeout(o,1200));r=await f()}return r};
const em=m=>/Invalid login/i.test(m)?'이메일 또는 비밀번호가 맞지 않아요':/already registered/i.test(m)?'이미 가입된 이메일이에요':/Password should/i.test(m)?'비밀번호는 6자 이상이어야 \
해요':/not confirmed/i.test(m)?'이메일 확인이 필요해요. Supabase에서 Confirm email을 꺼 주세요 ('+m+')':/rate limit/i.test(m)?'요청이 너무 많아요. 잠시 후 다시 시도해 주세요 \
('+m+')':/signups.*disabled/i.test(m)?'Supabase에서 이메일 가입이 꺼져 있어요 ('+m+')':/Failed to fetch|NetworkError|Load failed/i.test(m)?'서버에 연결하지 못했어요. 올린 주소(github.io)로 열었는지 확인해 주세요 ('+m+')':m;
const mapMeal=r=>({id:r.id,d:r.log_date,t:r.meal_type,n:r.name,k:+r.calories,c:+r.carb_g,p:+r.protein_g,f:+r.fat_g,path:r.photo_path,amt:r.amount||'',it:Array.isArray(r.items)?r.items:null,ts:Date.parse(r.created_at)});
const mapWork=r=>({id:r.id,d:r.log_date,y:r.kinds,g:normCat(r.categories),b:normParts(r.parts),n:r.main_exercise||'',k:r.calories,c:r.condition||'',notes:r.notes||'',du:num(r.duration_min),ds:r.duration_sec!=null?+r.duration_sec:null,hr:num(r.avg_hr),ef:num(r.effort),di:num(r.distance_km),src:r.source||'',ext:r.ext_id||'',st:r.start_at||'',ts:Date.parse(r.created_at)||0});
const mapBody=r=>({id:r.id,d:r.log_date,w:num(r.weight),m:num(r.muscle_mass),f:num(r.body_fat_mass)});
const shrinkBlob=f=>new Promise((ok,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>{const i=new Image();i.onerror=no;i.onload=()=>{const s=Math.min(1,960/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(new Error('image')),'image/jpeg',.75)};i.src=r.result};r.readAsDataURL(f)});

function _authBase(msg,done){document.body.classList.remove('in');let a=$('#auth');if(!a){a=document.createElement('div');a.id='auth';a.className='au';document.body.appendChild(a)}
a.innerHTML=`<div class="ap"><h1>건강 기록</h1><p class="mut">${msg||'로그인하고 어디서든 기록을 이어가요'}</p>\
<label>이메일<input id="a_e" type="email" autocomplete="email"></label>\
<label>비밀번호 (6자 이상)<input id="a_p" type="password" autocomplete="current-password"></label><div id="a_x" hidden>\
<label>이름<input id="a_n" autocomplete="name"></label>\
<label>성별</label>${chips('ag',['여성','남성'],['여성'])}<label style="display:flex;gap:8px;align-items:flex-start;color:var(--ink);margin-top:8px">\
<input id="a_c" type="checkbox" style="width:auto;margin-top:4px">가입과 트레이너 연결을 위해, 담당 트레이너와 관리자가 내 모든 개인정보(식사, 운동, 체중·인바디, 수면, 생리주기, 수업 일정 포함)를 보고 필요하면 대신 입력·수정할 수 있음에 동의합니다.</label>\
</div><p id="a_err" style="color:var(--fat);font-size:13px;margin:0 0 10px;word-break:break-all"></p><button class="save" data-a="login">로그인</button>\
<button class="save" data-a="signup" style="background:none;color:var(--pine);margin-top:0">가입하기</button>\
<button class="cp" data-a="forgot" style="display:block;margin:14px auto 0">비밀번호를 잊으셨나요?</button>${footHTML()}</div>`;if(done)a.innerHTML=`<div class="ap">\
<h1>메일을 확인해 주세요</h1><p>${msg}</p><button class="save" data-a="back">로그인 화면으로</button></div>`}

async function loadAll(){
const q=t=>fetchAll(t,viewAs?viewAs.id:me.id);
const rs=await Promise.all([q('meal_logs'),q('workout_logs'),q('body_logs'),q('cycle_logs'),q('goals'),q('ddays')]);
const er=rs.find(x=>x.error);if(er)toast('일부 데이터를 불러오지 못했어요: '+er.error.message);rs.forEach(x=>{if(x.error)x.data=[]});
const[m,w,b,c,g,d]=rs;
S.meals=m.data.map(mapMeal);S.workouts=w.data.map(mapWork);S.body=b.data.map(mapBody);S.cycle=c.data.map(r=>r.start_date);S.cend={};S.cinfo={};S.cid={};c.data.forEach(r=>{S.cid[r.start_date]=r.id;if(r.end_date)S.cend[r.start_date]=r.end_date;S.cinfo[r.start_date]={flow:r.flow,pain:r.pain,pk:r.painkiller,e:r.end_date}});
const gr=g.data[0];S.goal=gr?{c:+gr.carb_g,p:+gr.protein_g,f:+gr.fat_g,w:num(gr.target_weight),bg:num(gr.burn_goal)}:{c:220,p:90,f:55};S.goal.k=S.goal.c*4+S.goal.p*4+S.goal.f*9;
S.dday=d.data.map(r=>({id:r.id,n:r.name,d:r.date}));
S.uf=[];if(!viewAs){try{const r=await sb.from('user_foods').select('name,kcal,carb_g,protein_g,fat_g').order('updated_at',{ascending:false}).limit(500);if(!r.error)S.uf=(r.data||[]).map(x=>({n:x.name,k:+x.kcal,c:+x.carb_g,p:+x.protein_g,f:+x.fat_g}))}catch(_){}}syncUF();
const ps=S.meals.filter(x=>x.path).map(x=>x.path);
if(ps.length)await signPhotos(ps)
/* 전체 불러오기: 기본 데이터 + 날씨 + 수업 + 트레이너 메모 + 수면 */
await loadWx();await loadLessons();await loadRoutine();await loadNotes();await loadSleep();render()}

async function start(u){me={id:u.id};const r=await sb.from('profiles').select('*').eq('id',u.id).maybeSingle();me.p=r.data||{};if(['trainer','admin'].includes(me.p.role))return void await adminUI();document.body.classList.add('in');if(me.p.is_demo){try{await sb.rpc('reset_demo')}catch(_){}document.body.classList.add('ro');showDemoBar()}await loadAll();const a=$('#auth');if(a)a.remove();await checkLink()}
sb.auth.onAuthStateChange((ev,s)=>{if(ev==='PASSWORD_RECOVERY'){recov=true;setTimeout(resetUI,0);return}setTimeout(()=>{if(recov)return;if(s&&s.user){if(!me||me.id!==s.user.id)start(s.user)}else{me=null;S.meals=[];S.workouts=[];S.body=[];S.cycle=[];S.dday=[];authUI()}},0)});

function _acctBase(){const p=(me&&me.p)||{};$('#sp').innerHTML=`<h2>설정</h2><div class="row"><span>이름</span><b>${esc(p.display_name||'')}</b></div>\
<div class="row"><span>유형</span><b>${p.role==='trainer'?'트레이너':'회원'}</b></div><div class="row"><span>앱 버전</span>\
<b>v${APP_VER}${(document.querySelector('meta[name=build]')||{}).content?' · '+document.querySelector('meta[name=build]').content.slice(0,6):''}</b>\
</div>\
<label style="margin-top:12px">성별</label>${chips('ag',['여성','남성'],[p.gender==='male'?'남성':'여성'])}${p.role==='member'?`<div class="row" style="margin-top:12px">\
<span>개인정보 제공 동의</span><b>${p.staff_consent?'동의함':'동의 필요'}</b></div>\
<p class="mut" style="margin:4px 0 0;font-size:12px">${p.staff_consent?'가입과 트레이너 연결 시 담당 트레이너의 열람·입력·수정에 동의한 상태예요.':'담당 트레이너를 연결하면 열람·입력·수정에 동의하게 \
돼요.'}</p>`:''}<button class="cp" data-a="saveg">설정 저장</button>${['trainer','admin'].includes(p.role)?'<button class="save" data-a="toadmin" \
style="margin-top:12px;background:var(--pt);color:var(--pine)">회원 관리 화면으로</button>':''}<button class="save" data-a="logout" \
style="margin-top:12px">로그아웃</button><button class="save" data-a="shut" style="background:none;color:var(--mut);margin-top:0">닫기</button>`;$('#sh').hidden=false}

/* 저장(서버)로 바꾼 함수들: 위의 같은 이름 함수를 덮어써요 */
async function _doSave(k){let to='today';
try{
if(k==='meal'){if(!fv('n'))return toast('음식 이름을 입력해 주세요');
const id=crypto.randomUUID(),fl=$('#f_img').files[0],row={id,user_id:OID(),log_date:day,meal_type:gv('mt')[0]||guess(),name:fv('n'),calories:nv('k'),carb_g:nv('c'),protein_g:nv('p'),fat_g:nv('f'),amount:mealAmt()};let img;
if(fl){const blob=await shrinkBlob(fl),path=OID()+'/'+id+'.jpg',u=await sb.storage.from('meal-photos').upload(path,blob,{contentType:'image/jpeg'});if(u.error)throw u.error;row.photo_path=path;img=URL.createObjectURL(blob)}
const r=await sb.from('meal_logs').insert(row).select().single();if(r.error)throw r.error;S.meals.push({...mapMeal(r.data),img});to='meals'}
else if(k==='lesson'){if(!fv('ld')||!fv('lt'))return toast('날짜와 시간을 입력해 주세요');if((gv('lk')[0]||'PT')==='OT'&&otCount(fv('ld').slice(0,
7))>=OTMAX)return toast('OT는 한 달에 '+OTMAX+'회까지만 등록할 수 있어요');const kind=gv('lk')[0]||'PT',o={member_id:viewAs?viewAs.id:me.id,
trainer_id:viewAs?me.id:null,start_at:fv('ld')+'T'+fv('lt')+':00+09:00',kind,session_no:parseInt(fv('ln'))||null,memo:fv('lm')||null,
status:'scheduled'},r=await sb.from('lessons').insert(o).select().single();if(r.error)throw r.error;S.lessons=(S.lessons||[]).concat([mapLesson(r.data)]);
sday=fv('ld');cmS=sday.slice(0,7);to='schedule'}
else if(k==='workout2'){const wo=gv('wy').includes('웨이트'),ex=wd.ex.map(e=>({n:e.n,cue:(e.cue||'').trim(),sets:e.sets.filter(s=>String(s.w).trim()||String(s.r).trim())})).filter(e=>wo&&e.sets.length),cd=(($('#cdwrap')&&$('#cdwrap').hidden)?[]:wd.cd).map(c=>({...c,n:String(c.n||'').trim()||((+c.t||+c.k||String(c.i||'').trim())?'유산소':'')})).filter(c=>c.n);
if(!ex.length&&!cd.length&&!gv('wy').length)return toast('운동 종류나 종목을 선택해 주세요');
const id=crypto.randomUUID(),kc=wk()+cd.reduce((t,c)=>t+(+c.k||0),0),r=await sb.from('workout_logs').insert({id,user_id:OID(),log_date:day,kinds:gv('wy'),categories:gv('wg'),parts:wo?gv('wb'):[],main_exercise:wo?wd.main.join(', '):'',calories:kc,condition:gv('wc')[0]||null,notes:$('#f_nt').value.trim()||null,...wExtra()}).select().single();if(r.error)throw r.error;
const nw=mapWork(r.data);nw.sets=[];nw.cardio=[];const rows=setRows(id,ex);
if(rows.length){const q=await sb.from('workout_sets').insert(rows);if(q.error)throw q.error;nw.sets=rows.map(x=>({n:x.exercise,no:x.set_no,w:x.weight_kg,r:x.reps,dn:x.drop_no||0,c:x.note||''}))}
if(cd.length){const q=await sb.from('workout_cardio').insert(cd.map(c=>({workout_id:id,user_id:OID(),name:c.n.trim(),intensity:c.i.trim()||null,duration_min:c.t?+(c.t/60).toFixed(2):null,duration_sec:c.t||null,calories:parseInt(c.k)||null})));if(q.error)throw q.error;nw.cardio=cd.map(c=>({n:c.n.trim(),i:c.i.trim(),t:c.t||null,k:parseInt(c.k)||null}))}
S.workouts.push(nw);prCheck(nw);wDraftClear();to='workouts'}
else if(k==='workout'){if(!fv('n')&&!gv('wb').length&&!gv('wy').length)return toast('운동 종류를 선택해 주세요');
const r=await sb.from('workout_logs').insert({user_id:OID(),log_date:day,kinds:gv('wy'),categories:gv('wg'),parts:gv('wb'),main_exercise:fv('n'),calories:nv('k'),condition:gv('wc')[0]||null}).select().single();if(r.error)throw r.error;S.workouts.push(mapWork(r.data));to='workouts'}
else if(k==='body'){if(!nv('w'))return toast('체중을 입력해 주세요');
const r=await sb.from('body_logs').insert({user_id:OID(),log_date:day,weight:nv('w'),muscle_mass:nv('m')||null,body_fat_mass:nv('f')||null}).select().single();if(r.error)throw r.error;S.body.push(mapBody(r.data));to='body'}
else if(k==='cycle'){if(!fv('d'))return toast('날짜를 선택해 주세요');
const r=await sb.from('cycle_logs').insert({user_id:OID(),start_date:fv('d'),end_date:fv('de')||null,flow:({'점출혈':'spotting',
'적음':'light','보통':'medium','많음':'heavy'})[gv('cf')[0]]||null,pain:+$('#f_pn').value||0,painkiller:$('#f_pk').checked}).select().single();
if(r.error)throw r.error;(S.cid=S.cid||{})[fv('d')]=r.data.id;S.cycle.push(fv('d'));(S.cinfo=S.cinfo||{})[fv('d')]={flow:({
'점출혈':'spotting','적음':'light','보통':'medium','많음':'heavy'})[gv('cf')[0]]||null,pain:+$('#f_pn').value||0,pk:$('#f_pk').checked,
e:fv('de')||null};S.cend=S.cend||{};if(fv('de'))S.cend[fv('d')]=fv('de');to='body'}
else if(k==='goal'){const c=nv('gc'),p=nv('gp'),f=nv('gf');if(!(c+p+f))return toast('탄수화물, 단백질, 지방 목표를 입력해 주세요');
if(fv('dn')&&!fv('dd'))return toast('디데이 날짜를 선택해 주세요');if(!fv('dn')&&fv('dd'))return toast('디데이 이름을 입력해 주세요');
const g=await sb.from('goals').upsert({user_id:OID(),carb_g:c,protein_g:p,fat_g:f,target_weight:nv('gw')||null,burn_goal:nv('gb')||null,updated_at:new Date().toISOString()});if(g.error)throw g.error;
S.goal={c,p,f,k:c*4+p*4+f*9,w:nv('gw')||undefined,bg:nv('gb')||undefined};
if(fv('dn')){const r=await sb.from('ddays').insert({user_id:OID(),name:fv('dn'),date:fv('dd')}).select().single();if(r.error)throw r.error;S.dday.push({id:r.data.id,n:r.data.name,d:r.data.date})}to='today'}
}catch(e){return toast(saveErr(e))}
if(to==='meals'||to==='workouts')dayBy[to]=day;closeS();toast('저장했어요');if(location.hash==='#'+to)render();else location.hash='#'+to}

async function _upd(id){const x=S.meals.find(m=>String(m.id)===String(id));if(!x)return;
const items=mb.slice(),cur=takeItem();if(cur)items.push(cur);if(!items.length)return toast('음식이 하나는 있어야 해요');
try{const o={meal_type:gv('mt')[0]||x.t,...mealCalc(items,(($('#f_mname')||{}).value||'').trim())},fl=$('#f_img').files[0];let img=x.img,path=x.path;
if(rmImg&&path){await sb.storage.from('meal-photos').remove([path]);path=null;img=undefined}
if(fl){const blob=await shrinkBlob(fl);path=OID()+'/'+x.id+'.jpg';const u=await sb.storage.from('meal-photos').upload(path,blob,{contentType:'image/jpeg',upsert:true});if(u.error)throw u.error;img=URL.createObjectURL(blob)}
o.photo_path=path;const r=await sb.from('meal_logs').update(o).eq('id',x.id);if(r.error)throw r.error;
Object.assign(x,{t:o.meal_type,n:o.name,k:o.calories,c:o.carb_g,p:o.protein_g,f:o.fat_g,amt:o.amount||'',it:o.items,path,img})}catch(e){return toast(saveErr(e))}
mb=[];closeS();render();toast('저장했어요')}

/* 삭제, 복사, 로그인 등은 기존 클릭 처리보다 먼저 가로채서 서버에 반영해요 */
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,d=b.dataset;
if(isRO()&&!(tab()==='schedule'&&me.p.role==='trainer'&&['pick','save','ledit','ulesson','dlesson'].includes(a)&&(!d.k||d.k==='lesson'))&&['fab','goal','edit','upd','qa','del','del2','ddel','pick','save','rmimg','wedit','bedit','cedit','uwork','ubody','dbody','ucyc','dcyc','ledit','ulesson','dlesson','rtedit','rtstart','rtsave','rtoff','wlog'].includes(a)){e.stopImmediatePropagation();if(a==='edit'){const x=S.meals.find(y=>String(y.id)===d.i);if(x)detail('meal',x.t);return}return toast(roMsg())}
if(!['del','del2','qa','ddel','acct','logout','login','signup','clear','back','cday','cprev','cnext','cprev2','cnext2','vm',
'vback','saveg','rmmain','rmex','mvex','rmset','addset','addcd','rmcd','wdet','wedit','uwork','bedit','ubody','dbody','cedit',
'ucyc','dcyc','forgot','setpw','myrec','toadmin','ledit','ulesson','dlesson','sday','cprevS','cnextS'].includes(a))return;
e.stopImmediatePropagation();let own=false;if(['del','del2','qa','ddel','saveg','uwork','ubody','dbody','ucyc','dcyc','setpw',
'ulesson','dlesson'].includes(a)){if(busy)return;busy=own=true}
try{
if(a==='acct')return acctSheet();
if(a==='back')return authUI();
if(a==='vm'){viewAs=mkView(d.i);const au=$('#auth');if(au)au.remove();document.body.classList.add('in');setRo();showVB();dayBy={};day=baseDay();cm=lastDM=day.slice(0,7);if(location.hash!=='#today')location.hash='#today';return void await loadAll()}
if(a==='vback'){const v=$('#vb');if(v)v.remove();S.meals=[];S.workouts=[];S.body=[];S.cycle=[];S.dday=[];return void await adminUI()}
if(a==='rmmain'){wd.main=wd.main.filter(n=>n!==d.n);return drawMain()}
if(a==='rmex'){wd.ex.splice(+d.i,1);return drawSets()}
if(a==='mvex'){const i=+d.i,j=i+ +d.dir;if(j<0||j>=wd.ex.length)return;[wd.ex[i],wd.ex[j]]=[wd.ex[j],wd.ex[i]];return drawSets()}
if(a==='rmset'){const e=wd.ex[+d.i];e.sets.splice(+d.j,1);if(!e.sets.length)e.sets.push({w:'',r:''});return drawSets()}
if(a==='addset'){const e=wd.ex[+d.i],l=e.sets[e.sets.length-1]||{w:'',r:''};e.sets.push({w:l.w,r:l.r});return drawSets()}
if(a==='addcd'){wd.cd.push({n:'',i:'',t:'',k:''});return drawCd()}
if(a==='rmcd'){wd.cd.splice(+d.i,1);return drawCd()}
if(a==='wdet')return wdetail(d.i);
if(a==='sday'){sday=d.d;cmS=sday.slice(0,7);return render()}
if(a==='cprevS'||a==='cnextS'){cmS=shiftM(cmS||sday.slice(0,7),a==='cnextS'?1:-1);return render()}
if(a==='ledit'){const l=(S.lessons||[]).find(y=>String(y.id)===d.i);return void(l&&lessonForm(l))}
if(a==='ulesson')return void await ulesson(d.i);
if(a==='dlesson')return void await dlesson(d.i);
if(a==='myrec'){const au=$('#auth');if(au)au.remove();document.body.classList.add('in');return void await loadAll()}
if(a==='toadmin'){closeS();return void await adminUI()}
if(a==='wedit'){const x=S.workouts.find(y=>String(y.id)===d.i);return void(x&&wForm(x))}
if(a==='uwork')return void await uwork(d.i);
if(a==='bedit')return bodyEdit(d.i);
if(a==='ubody')return void await ubody(d.i);
if(a==='dbody')return void await dbody(d.i);
if(a==='cedit')return cycEdit(d.s);
if(a==='ucyc')return void await ucyc(d.i,d.s);
if(a==='dcyc')return void await dcyc(d.i,d.s);
if(a==='forgot'){const email=$('#a_e').value.trim();if(!email)return toast('이메일을 먼저 입력해 주세요');const r=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(r.error)throw r.error;return authUI('비밀번호 재설정 메일을 보냈어요. 메일의 링크를 눌러 새 비밀번호를 정해 주세요.',true)}
if(a==='setpw'){const pw=$('#a_np').value;if(pw.length<6)return toast('비밀번호는 6자 이상이어야 해요');const r=await sb.auth.updateUser({password:pw});if(r.error)throw r.error;recov=false;const u=await sb.auth.getUser();toast('비밀번호를 바꿨어요');if(u.data&&u.data.user)start(u.data.user);return}
if(a==='saveg'){const g=gv('ag')[0]==='남성'?'male':'female',r=await sb.from('profiles').update({gender:g,staff_consent:$('#f_sc')?$('#f_sc').checked:!!me.p.staff_consent,staff_edit_ok:$('#f_sc')?$('#f_sc').checked:!!me.p.staff_consent}).eq('id',me.id);if(r.error)throw r.error;me.p.gender=g;me.p.staff_consent=$('#f_sc')?$('#f_sc').checked:!!me.p.staff_consent;me.p.staff_consent=me.p.staff_consent;toast('저장했어요');return render()}
if(a==='cday'){day=d.d;cm=lastDM=day.slice(0,7);return render()}
if(a==='cprev'||a==='cnext'){cm=shiftM(cm,a==='cnext'?1:-1);return render()}
if(a==='cprev2'||a==='cnext2'){cmC=shiftM(cmC,a==='cnext2'?1:-1);return render()}
if(a==='logout'){closeS();return void await sb.auth.signOut()}
if(a==='login'||a==='signup'){const email=$('#a_e').value.trim(),password=$('#a_p').value;if(!email||!password)return toast('이메일과 비밀번호를 입력해 주세요');
if(a==='login'){if(window.__li)return;window.__li=1;try{const r=await sb.auth.signInWithPassword({email,password});if(r.error)throw r.error}finally{window.__li=0}return}
if($('#a_x').hidden){$('#a_x').hidden=false;return toast('이름과 성별을 확인하고 가입하기를 한 번 더 눌러 주세요')}
if(!$('#a_c').checked)return toast('동의에 체크해 주세요');const r=await sb.auth.signUp({email,password,options:{data:{staff_consent:true,staff_edit_ok:true,display_name:$('#a_n').value.trim()||'회원',gender:gv('ag')[0]==='남성'?'male':'female'}}});if(r.error)throw r.error;
if(!r.data.session)authUI('가입 확인 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인해 주세요.',true);return}
if(a==='del'||a==='del2'){const tb=a==='del2'?'meals':d.k,tn={meals:'meal_logs',workouts:'workout_logs'}[tb],x=S[tb].find(y=>String(y.id)===d.i),r=await sb.from(tn).delete().eq('id',d.i);if(r.error)throw r.error;
if(x&&x.path)await sb.storage.from('meal-photos').remove([x.path]);if(x&&x.media&&x.media.length)await sb.storage.from('workout-media').remove(x.media.map(m=>m.path));S[tb]=S[tb].filter(y=>String(y.id)!==d.i);if(a==='del2')closeS();render();return toast('삭제했어요')}
if(a==='qa'){const x=S.meals.find(y=>String(y.id)===d.i);if(!x)return;const mt=nextMeal(day),r=await sb.from('meal_logs').insert({user_id:OID(),log_date:day,meal_type:mt,name:x.n,amount:x.amt||null,items:x.it||null,calories:x.k,carb_g:x.c,protein_g:x.p,fat_g:x.f}).select().single();if(r.error)throw r.error;S.meals.push(mapMeal(r.data));render();return toast(mt+'에 추가했어요')}
}catch(err){const m=em(err.message||'문제가 생겼어요'),ae=$('#a_err');if(ae)ae.textContent=m;else toast(m)}finally{if(own)busy=false}
},true);

/* ===== 달력 ===== */
var cm,cmC,lastDM;
const shiftM=(ym,n)=>{const d=new Date(+ym.slice(0,4),+ym.slice(5,7)-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
function wcol(y){return({'웨이트':'var(--kw)','PT':'var(--kpt)','OT':'var(--kpt)','유산소':'var(--kc)','요가':'var(--ky)','필라테스':'var(--kp)'})[y]||'var(--ko)'}
const calCard=k=>`<section class="card">${calHTML(k)}</section>`;

/* ===== 트레이너 관리자 화면 / 회원의 트레이너 연결 ===== */
var viewAs=null;
function overlay(){let a=$('#auth');if(!a){a=document.createElement('div');a.id='auth';a.className='au';document.body.appendChild(a)}return a}
document.addEventListener('change',e=>{if(e.target.id==='vsel'){const o=e.target.selectedOptions[0];viewAs=mkView(o.value);setRo();showVB();dayBy={};day=baseDay();cm=lastDM=day.slice(0,7);loadAll()}});


/* 설정(계정) 화면: 기본 + 개인정보·탈퇴 + 애플 건강 연동 + 알림 + 하단 안내 (순서대로) */
function acctSheet(){_acctBase();acctPriv();acctHealth();acctPush();acctTheme();acctMtime();acctPw();acctFoot()}
