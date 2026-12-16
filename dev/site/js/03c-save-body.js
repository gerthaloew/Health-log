/* ===== 안정성: 전체 불러오기, 비밀번호 재설정, 저장 중복 방지, 수정/삭제 ===== */
var busy=false,recov=false;
async function fetchAll(t,uid){let all=[];for(let i=0;;i++){const r=await sb.from(t).select('*').eq('user_id',uid).order(t==='goals'?'user_id':'id').range(i*1000,i*1000+999);if(r.error)return r;all=all.concat(r.data);if(r.data.length<1000)return{data:all,error:null}}}
function resetUI(){document.body.classList.remove('in');const a=overlay();a.innerHTML='<div class="ap"><h1>새 비밀번호</h1><p class="mut">새 비밀번호를 입력해 주세요 (6자 이상)</p><label>새 비밀번호<input id="a_np" type="password" autocomplete="new-password"></label><p id="a_err" style="color:var(--fat);font-size:13px;margin:0 0 10px"></p><button class="save" data-a="setpw">비밀번호 변경</button></div>'}
/* 저장 중 중복 클릭 방지: 실제 저장은 _doSave / _upd(02-app.js)가 해요 */
async function doSave(k){if(busy)return;busy=true;const b=document.querySelector('.save[data-a="save"]');if(b){b.disabled=true;b.textContent='저장 중...'}try{await _doSave(k)}finally{busy=false;if(b&&b.isConnected){b.disabled=false;b.textContent='저장'}}};
async function upd(id){if(busy)return;busy=true;const b=document.querySelector('.save[data-a="upd"]');if(b){b.disabled=true;b.textContent='저장 중...'}try{await _upd(id)}finally{busy=false;if(b&&b.isConnected){b.disabled=false;b.textContent='저장'}}};

function wGroup(x){const g=[],ix={};(x.sets||[]).forEach(s=>{if(ix[s.n]==null){ix[s.n]=g.length;g.push({n:s.n,sets:[]})}if(s.c)g[ix[s.n]].cue=s.c;const L=g[ix[s.n]].sets,v={w:s.w==null?'':s.w,r:s.r==null?'':s.r};if(s.dn>0&&L.length)(L[L.length-1].d=L[L.length-1].d||[]).push(v);else{if(s.dn<0)v.t=s.dn===-1?'w':'f';L.push(v)}});return g}
async function uwork(id){const x=S.workouts.find(y=>String(y.id)===String(id));if(!x)return;
const wo=gv('wy').includes('웨이트'),ex=wd.ex.map(e=>({n:e.n,cue:(e.cue||'').trim(),sets:e.sets.filter(s=>String(s.w).trim()||String(s.r).trim())})).filter(e=>wo&&e.sets.length),cd=(($('#cdwrap')&&$('#cdwrap').hidden)?[]:wd.cd).map(c=>({...c,n:String(c.n||'').trim()||((+c.t||+c.k||String(c.i||'').trim())?'유산소':'')})).filter(c=>c.n),kc=wk()+cd.reduce((t,c)=>t+(+c.k||0),0),
o={kinds:gv('wy'),categories:gv('wg'),parts:wo?gv('wb'):[],main_exercise:wo?wd.main.join(', '):'',calories:kc,condition:gv('wc')[0]||null,notes:$('#f_nt').value.trim()||null,...wExtra()};
let r=await sb.from('workout_logs').update(o).eq('id',x.id);if(r.error)throw r.error;
r=await sb.from('workout_sets').delete().eq('workout_id',x.id);if(r.error)throw r.error;
r=await sb.from('workout_cardio').delete().eq('workout_id',x.id);if(r.error)throw r.error;
const rows=setRows(x.id,ex);
if(rows.length){r=await sb.from('workout_sets').insert(rows);if(r.error)throw r.error}
if(cd.length){r=await sb.from('workout_cardio').insert(cd.map(c=>({workout_id:x.id,user_id:OID(),name:c.n.trim(),intensity:String(c.i).trim()||null,duration_min:c.t?+(c.t/60).toFixed(2):null,duration_sec:c.t||null,calories:parseInt(c.k)||null})));if(r.error)throw r.error}
Object.assign(x,{y:o.kinds,g:o.categories,b:o.parts,n:o.main_exercise,k:kc,c:o.condition||'',notes:o.notes||'',du:o.duration_min,ds:o.duration_sec,hr:o.avg_hr,ef:o.effort,di:o.distance_km,st:o.start_at||'',sets:rows.map(q=>({n:q.exercise,no:q.set_no,w:q.weight_kg,r:q.reps,dn:q.drop_no||0,c:q.note||''})),cardio:cd.map(c=>({n:c.n.trim(),i:String(c.i).trim(),t:c.t||null,k:parseInt(c.k)||null}))});
closeS();render();toast('저장했어요')}

/* 체중·인바디 / 수면 기록: 카드에는 최근 2개만, '더보기'는 기간을 골라 보는 팝업 */
const bodyRow=b=>`<div class="row tap" role="button" tabindex="0" data-a="bview" data-i="${b.id}"><span class="n">${md(b.d)}<small>${[b.m?'골격근 '+b.m+' kg':'',b.f?'체지방 '+b.f+' kg':''].filter(Boolean).join(', ')}</small></span><b>${b.w?b.w+' kg':'-'}</b></div>`;
const moreBtn=(k,n)=>n>2?`<button type="button" class="cp" data-a="hist" data-k="${k}" style="width:100%;margin-top:8px">더보기 (전체 ${n}건)</button>`:'';
function bodyList(){const all=[...S.body].sort((x,y)=>x.d<y.d?1:-1);if(!all.length)return'';
return`<section class="card"><h3>체중·인바디 기록<span class="mut" style="font-weight:400;font-size:12px">눌러서 수정</span></h3>${all.slice(0,2).map(bodyRow).join('')}${moreBtn('body',all.length)}</section>`}
function bodyEdit(id){const b=S.body.find(x=>String(x.id)===String(id));if(!b)return;
$('#sp').innerHTML=`<h2>체중·인바디 수정</h2><label>날짜<input id="f_bd" type="date" value="${b.d}"></label>\
<label>체중 (kg)<input id="f_w" inputmode="decimal" value="${b.w==null?'':b.w}"></label><div class="g3" style="grid-template-columns:1fr 1fr">\
<label>골격근량<input id="f_m" inputmode="decimal" value="${b.m==null?'':b.m}"></label>\
<label>체지방량<input id="f_f" inputmode="decimal" value="${b.f==null?'':b.f}"></label></div>\
<button class="save" data-a="ubody" data-i="${b.id}">저장</button><button class="save" data-a="dbody" data-i="${b.id}" style="background:none;color:var(--fat);margin-top:0">삭제</button>`;$('#sh').hidden=false}
async function ubody(id){const b=S.body.find(x=>String(x.id)===String(id));if(!b)return;if(!fv('bd'))return toast('날짜를 선택해 주세요');if(!nv('w'))return toast('체중을 입력해 주세요');
const o={log_date:fv('bd'),weight:nv('w'),muscle_mass:nv('m')||null,body_fat_mass:nv('f')||null},r=await sb.from('body_logs').update(o).eq('id',b.id);if(r.error)throw r.error;
Object.assign(b,{d:o.log_date,w:o.weight,m:o.muscle_mass||undefined,f:o.body_fat_mass||undefined});closeS();render();toast('저장했어요')}
async function dbody(id){const r=await sb.from('body_logs').delete().eq('id',id);if(r.error)throw r.error;S.body=S.body.filter(x=>String(x.id)!==String(id));closeS();render();toast('삭제했어요')}

function cycList(){const al=[...S.cycle].sort().reverse(),s=cycAll?al:al.slice(0,2),c=cyc();if(!c)return'';const FL={spotting:'점출혈',light:'적음',medium:'보통',heavy:'많음'},t=baseDay(),ov=[addDays(c.next,-14),addDays(c.next,c.avg-14)].find(x=>x>=t);
return`<div class="mut" style="margin-top:10px">다음 배란 예상일 ${ov?md(ov):'-'} (추정)</div>\
<div style="margin-top:8px">`+s.map(st=>{const i=(S.cinfo||{})[st]||{};return`<div class="row tap" role="button" tabindex="0" data-a="cview" data-s="${st}">\
<span class="n">${md(st)}${i.e?' ~ '+md(i.e):''}<small>출혈량 ${FL[i.flow]||'-'}, 통증 ${i.pain==null?'-':i.pain+'/10'}, 진통제 ${i.pk?'복용':'안 먹음'}</small>\
</span></div>`}).join('')+'</div>'+(al.length>2?`<button class="cp" data-a="cycmore" style="margin-top:6px">${cycAll?'접기':'더보기 \
('+(al.length-2)+')'}</button>`:'')+'<p class="mut" style="margin:8px 0 0;font-size:12px">기록을 누르면 수정할 수 있어요. 배란기와 가임기는 평균 주기로 계산한 추정이에요. 피임이나 진단 용도로 쓰면 안 돼요.</p>'}
function cycEdit(st){const i=(S.cinfo||{})[st]||{},id=(S.cid||{})[st];if(!id)return;const FM={spotting:'점출혈',light:'적음',medium:'보통',heavy:'많음'};
$('#sp').innerHTML=`<h2>생리주기 기록 수정</h2><label>시작일<input id="f_d" type="date" value="${st}"></label>\
<label>종료일 (선택)<input id="f_de" type="date" value="${i.e||''}"></label>\
<label>출혈량</label>${chips('cf',['점출혈','적음','보통','많음'],i.flow?[FM[i.flow]]:[])}<label>통증 정도 <b id="pv2">${i.pain||0}</b> / 10<input id="f_pn" type="range" min="0" max="10" value="${i.pain||0}" style="padding:0">\
</label><label style="display:flex;gap:8px;align-items:center;color:var(--ink)">\
<input id="f_pk" type="checkbox" style="width:auto;margin:0" ${i.pk?'checked':''}>진통제를 먹었어요</label>\
<button class="save" data-a="ucyc" data-i="${id}" data-s="${st}">저장</button><button class="save" data-a="dcyc" data-i="${id}" data-s="${st}" \
style="background:none;color:var(--fat);margin-top:0">삭제</button>`;$('#sh').hidden=false}
async function ucyc(id,old){if(!fv('d'))return toast('시작일을 선택해 주세요');const fm={'점출혈':'spotting','적음':'light','보통':'medium','많음':'heavy'},
o={start_date:fv('d'),end_date:fv('de')||null,flow:fm[gv('cf')[0]]||null,pain:+$('#f_pn').value||0,painkiller:$('#f_pk').checked},r=await sb.from('cycle_logs').update(o).eq('id',id);if(r.error)throw r.error;
S.cycle=S.cycle.filter(x=>x!==old);S.cycle.push(o.start_date);delete S.cend[old];delete S.cinfo[old];delete S.cid[old];if(o.end_date)S.cend[o.start_date]=o.end_date;
S.cinfo[o.start_date]={flow:o.flow,pain:o.pain,pk:o.painkiller,e:o.end_date};S.cid[o.start_date]=id;closeS();render();toast('저장했어요')}
async function dcyc(id,old){const r=await sb.from('cycle_logs').delete().eq('id',id);if(r.error)throw r.error;S.cycle=S.cycle.filter(x=>x!==old);delete S.cend[old];delete S.cinfo[old];delete S.cid[old];closeS();render();toast('삭제했어요')}

/* ===== 자동 로그인 화면, 유산소 시간(시/분/초), 관리자·트레이너 전체 열람 ===== */
(function(){if(!$('#auth')){const a=document.createElement('div');a.id='auth';a.className='au';a.innerHTML='<div class="ap"><h1>건강 기록</h1><p class="mut">불러오는 중...</p></div>';document.body.appendChild(a)}})();
document.addEventListener('input',e=>{if(e.target.id==='f_k'||(e.target.dataset&&e.target.dataset.c==='k'))kTot()});
const hms=s=>[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(v=>String(v).padStart(2,'0')).join(':');
document.addEventListener('change',e=>{const t=e.target,d=t.dataset||{};if(d.c&&/^t[hms]$/.test(d.c)&&wd.cd[+d.i]){const row=t.closest('.tsel'),v=n=>+row.querySelector('[data-c="'+n+'"]').value;wd.cd[+d.i].t=v('th')*3600+v('tm')*60+v('ts')}});
