/* ===== 한 끼에 여러 음식 담기 (요거트볼 = 요거트 + 바나나 + 블루베리) ===== */
var mb=[];
var mnameTouched=false;
function sheet(k){if(k==='meal'){mb=[];mnameTouched=false}_sheetBase(k);if(k==='meal')mealBasketUI()};
function mealBasketUI(){const b=$('#sp [data-a=save][data-k=meal]');if(!b)return;
b.insertAdjacentHTML('beforebegin','<button type="button" class="save" data-a="madd" style="background:var(--pt);color:var(--pine);margin-bottom:8px">+ 이 음식 담기 (다른 음식 더 추가)</button><div id="mb"></div>');
b.dataset.a='msave';b.textContent='한 끼 저장';
}
/* 직접 입력한 음식은 '내 음식'으로 저장해 두었다가 다음부터 검색에 나와요 */
const ufKey=n=>fnm(n).replace(/\s/g,'');
function syncUF(){for(let i=FOODS.length-1;i>=0;i--)if(FOODS[i].u)FOODS.splice(i,1);FOODS.unshift(...(S.uf||[]).map(x=>({n:x.n,g:1,k:x.k,c:x.c,p:x.p,f:x.f,s:1,u:1})))}
async function saveUF(items){try{if(!me||viewAs||OID()!==me.id)return;const have=new Set(FOODS.filter(x=>!x.u).map(x=>ufKey(x.n))),seen=new Set(),rows=[];
items.forEach(it=>{const n=(it.n||'').trim(),k=ufKey(n);if(!n||have.has(k)||seen.has(k))return;seen.add(k);rows.push({user_id:me.id,name:n,amount:it.amt||null,kcal:+it.k||0,carb_g:+it.c||0,protein_g:+it.p||0,fat_g:+it.f||0,updated_at:new Date().toISOString()})});
if(!rows.length)return;const r=await sb.from('user_foods').upsert(rows,{onConflict:'user_id,name'});if(r.error)return;
rows.forEach(x=>{S.uf=(S.uf||[]).filter(y=>ufKey(y.n)!==ufKey(x.name));S.uf.unshift({n:x.name,k:x.kcal,c:x.carb_g,p:x.protein_g,f:x.fat_g})});syncUF()}catch(_){}}
/* 탄·단·지를 넣으면 열량을 자동 계산 (열량을 직접 고쳐 쓰면 그 값을 그대로 둬요) */
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.id||!$('#fq'))return;
if(t.id==='f_k'){t.dataset.man=t.value===''?'':'1';return}
if(t.id==='f_c'||t.id==='f_p'||t.id==='f_f'){const k=$('#f_k');if(!k||k.dataset.man)return;const c=nv('c'),p=nv('p'),f=nv('f');if(c||p||f)k.value=Math.round(c*4+p*4+f*9)}});
/* 기록 이름을 따로 안 적으면: 첫 음식 이름 (여러 개면 '… 외 2가지') */
const autoName=a=>a.length>1?a[0].n+' 외 '+(a.length-1)+'가지':(a[0]?a[0].n:'');
/* 담은 음식들 -> 저장할 값 (새로 저장, 수정 둘 다 써요) */
function mealCalc(items,name){const R=k=>Math.round(items.reduce((t,x)=>t+(+x[k]||0),0)*10)/10,multi=items.length>1;
return{name:name||autoName(items),calories:R('k'),carb_g:R('c'),protein_g:R('p'),fat_g:R('f'),amount:multi?null:(items[0].amt||null),items:multi?items.map(x=>({n:x.n,amt:x.amt||'',k:+x.k||0,c:+x.c||0,p:+x.p||0,f:+x.f||0})):null}}
function mbTot(a,k){return Math.round(a.reduce((t,x)=>t+(+x[k]||0),0)*10)/10}
function renderMB(){const e=$('#mb');if(!e)return;const keep=($('#f_mname')||{}).value||'';if(!mb.length){e.innerHTML='';mnameTouched=false;return}
e.innerHTML=`<div class="calc" style="margin:4px 0 10px"><div class="mut">이 끼니에 담은 음식 ${mb.length}가지</div>${mb.map((x,i)=>`<div class="row">\
<span class="n"><b>${esc(x.n)}</b><small>${x.amt?esc(x.amt)+' · ':''}${Math.round(x.k)} kcal</small></span>\
<button type="button" class="x" data-a="mrm" data-i="${i}" aria-label="빼기">×</button></div>`).join('')}<div style="margin-top:8px">\
<b>${Math.round(mbTot(mb,'k'))}</b> kcal<div class="mut">탄 ${mbTot(mb,'c')}g · 단 ${mbTot(mb,'p')}g · 지 ${mbTot(mb,'f')}g</div></div>\
<label style="display:block;margin-top:10px">기록 이름 (자동으로 채워져요, 바꾸려면 수정)<span class="clr"><input id="f_mname" maxlength="60" autocomplete="off">\
<button type="button" class="x" data-a="mclr" aria-label="이름 모두 지우기">×</button></span></label></div>`;const mn=$('#f_mname');if(mn)mn.value=mnameTouched?keep:autoName(mb)}
document.addEventListener('input',e=>{if(e.target.id==='f_mname')mnameTouched=true});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a=mclr]');if(!b)return;const i=$('#f_mname');if(i){i.value='';mnameTouched=true;i.focus()}});
function takeItem(){const n=fv('n');if(!n)return null;return{n,k:nv('k'),c:nv('c'),p:nv('p'),f:nv('f'),amt:mealAmt()}}
function clearItem(){['n','k','c','p','f'].forEach(i=>{const e=$('#f_'+i);if(e)e.value=''});const kk=$('#f_k');if(kk)delete kk.dataset.man;const g=$('#fg');if(g)g.value='';const q=$('#fqty');if(q)q.hidden=true;const fq=$('#fq');if(fq)fq.value='';const r=$('#fres');if(r)r.innerHTML='';curFood=null}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
if(a==='madd'){const it=takeItem();if(!it)return toast('음식 이름을 입력하거나 검색해서 골라 주세요');mb.push(it);clearItem();renderMB();const q=$('#fq');if(q)q.focus()}
if(a==='mrm'){mb.splice(+b.dataset.i,1);renderMB()}
if(a==='msave'){if(isRO())return toast(roMsg());
const items=mb.slice(),cur=takeItem();if(cur)items.push(cur);if(!items.length)return toast('음식 이름을 입력해 주세요');if(busy)return;busy=true;
try{const type=gv('mt')[0]||guess(),fl=$('#f_img')&&$('#f_img').files[0],id=crypto.randomUUID();let img,path=null;
if(fl){const blob=await shrinkBlob(fl);path=OID()+'/'+id+'.jpg';const u=await retryQ(()=>sb.storage.from('meal-photos').upload(path,blob,{contentType:'image/jpeg'}));if(u.error)throw u.error;img=URL.createObjectURL(blob)}
const mname=mnameTouched?(($('#f_mname')||{}).value||'').trim():'',
row={id,user_id:OID(),log_date:day,meal_type:type,...mealCalc(items,mname),...(path?{photo_path:path}:{})};
let r=await retryQ(()=>sb.from('meal_logs').insert(row).select().single());if(r.error&&r.error.code==='23505')r={data:{...row,created_at:new Date().toISOString()}};/* 첫 시도가 사실은 저장됐는데 응답만 놓친 경우 */if(r.error)throw r.error;
S.meals.push({...mapMeal(r.data),img});saveUF(items);
mb=[];dayBy.meals=day;closeS();toast(items.length>1?items.length+'가지를 한 끼 1건으로 저장했어요':'저장했어요');if(location.hash==='#meals')render();else location.hash='#meals'}
catch(err){toast(saveErr(err))}finally{busy=false}}
});

document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b||viewAs)return;const a=b.dataset.a;
if(a==='regpick'){const ms=me.members||[];if(!ms.length)return toast('연결된 회원이 없어요');const R='재등록 (횟수 추가)',D='직접 수정';$('#sp').innerHTML=`<h2>회원권 · PT 입력</h2>\
<label>회원<select id="f_rm" class="sel">${ms.map(m=>`<option value="${m.id}">${esc(m.display_name)}</option>`).join('')}</select></label>\
<label>방식</label>${chips('rmode',[R,D],[R])}<p class="mut" id="rcur" style="margin:8px 0"></p><div id="rb1">\
<label>등록일<input id="f_rd" type="date" value="${baseDay()}"></label><label>결제 PT 횟수<input id="f_rc" inputmode="numeric"></label>\
<label style="display:flex;gap:8px;align-items:center;color:var(--ink)">\
<input id="f_rsv" type="checkbox" style="width:auto;margin:0">서비스 회차 추가</label><label id="rsvw" hidden>서비스 횟수<input id="f_rs" inputmode="numeric">\
</label><label>회원권 종료일 (바뀐 경우)<input id="f_re" type="date"></label><label>메모 (선택)<input id="f_rn"></label>\
<p class="mut">추가한 횟수는 기존 횟수에 더해지고, 등록 이력에 기록돼요.</p></div><div id="rb2" hidden><label>회원권 시작일<input id="f_ms" type="date"></label>\
<label>회원권 종료일<input id="f_me" type="date"></label><label>PT 총 등록 횟수<input id="f_pt" inputmode="numeric" placeholder="예: 20 (없으면 비워두세요)"></label>\
<p class="mut">잘못 입력한 값을 바로잡을 때 사용해요. 이력에는 남지 않아요.</p></div><button class="save" data-a="regsave">저장</button>`;$('#sh').hidden=false;if(b.dataset.i)$('#f_rm').value=b.dataset.i;fillRM()}
if(a==='regsave'&&(gv('rmode')[0]||'').startsWith('재등록')){if(busy)return;const id=fv('rm'),c0=parseInt(fv('rc')),sv=$('#f_rsv').checked?parseInt(fv('rs'))||0:0,c=(isNaN(c0)?0:c0)+sv,p=PTM[id]||{};if(isNaN(c0)||c0<=0)return toast('결제 PT 횟수를 입력해 주세요');if(sv<0)return toast('서비스 횟수를 확인해 주세요');if(!fv('rd'))return toast('등록일을 입력해 주세요');const end=fv('re')||p.end||null;busy=true;
try{const total=(p.total||0)+c,start=p.start||fv('rd'),r=await sb.from('pt_packages').upsert({member_id:id,trainer_id:me.id,total,mem_start:start,mem_end:end,updated_at:new Date().toISOString()});if(r.error)throw r.error;
const h=await sb.from('pt_payments').insert({member_id:id,trainer_id:me.id,paid_at:fv('rd'),pt_count:c,mem_start:start,mem_end:end,note:[sv?'결제 '+c0+' + 서비스 '+sv:'',fv('rn')].filter(Boolean).join(' · ')||null});if(h.error)toast('이력 기록에 실패했어요: '+h.error.message);
closeS();await loadPT();renderDash();toast('재등록을 저장했어요 (총 '+total+'회'+(sv?', 서비스 '+sv+'회 포함':'')+')')}catch(err){toast(saveErr(err))}finally{busy=false}}
else if(a==='regsave'){if(busy)return;const tv=fv('pt'),t=tv===''?null:parseInt(tv);if(t!=null&&(isNaN(t)||t<0))return toast('횟수를 숫자로 입력해 주세요');
if(fv('ms')&&fv('me')&&fv('me')<fv('ms'))return toast('종료일이 시작일보다 빨라요');busy=true;try{const r=await sb.from('pt_packages').upsert({
member_id:b.dataset.i||fv('rm'),trainer_id:me.id,total:t,mem_start:fv('ms')||null,mem_end:fv('me')||null,updated_at:new Date().toISOString()});
if(r.error)throw r.error;closeS();await loadPT();renderDash();toast('저장했어요')}catch(err){toast(saveErr(err))}finally{busy=false}
}
});

function fillRM(){const id=($('#f_rm')||{}).value,p=PTM[id]||{};$('#f_ms').value=p.start||'';$('#f_me').value=p.end||'';$('#f_pt').value=p.total!=null?p.total:'';const c=$('#rcur');if(c)c.textContent=p.total!=null||p.end?'현재: PT 총 '+(p.total!=null?p.total+'회':'미입력')+' · 회원권 '+(p.end?(p.start?ymd(p.start)+' ~ ':'~ ')+ymd(p.end):'미입력'):'현재 등록된 정보가 없어요'}
document.addEventListener('change',e=>{if(e.target.id==='f_rm')fillRM();if(e.target.id==='f_rsv'){$('#rsvw').hidden=!e.target.checked;if(e.target.checked)$('#f_rs').focus()}});

document.addEventListener('change',async e=>{const t=e.target;if(!t.classList||!t.classList.contains('lst')||viewAs)return;const st=SM[t.value];if(busy)return;busy=true;
try{const r=await sb.from('lessons').update({status:st}).eq('id',t.dataset.i).select();if(r.error)throw r.error;if(!(r.data||[]).length)throw new Error('이 회원은 입력·수정 동의가 필요해요');await loadCal();await loadPT();renderDash();toast('상태를 바꿨어요')}
catch(err){toast('바꾸지 못했어요: '+(err.message||''));try{await loadCal()}catch(x){}renderDash()}finally{busy=false}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a=holtog]');if(!b||viewAs)return;if(busy)return;busy=true;
try{if(HOL[cSel]){const r=await sb.from('trainer_holidays').delete().eq('trainer_id',me.id).eq('day',cSel);if(r.error)throw r.error;delete HOL[cSel]}else{const r=await sb.from('trainer_holidays').insert({trainer_id:me.id,day:cSel});if(r.error)throw r.error;HOL[cSel]='휴무'}renderDash()}
catch(err){toast(saveErr(err))}finally{busy=false}});

document.addEventListener('click',e=>{if(!e.target.closest('[data-g="rmode"] .chip'))return;setTimeout(()=>{const r=(gv('rmode')[0]||'').startsWith('재등록'),a=$('#rb1'),b=$('#rb2');if(a)a.hidden=!r;if(b)b.hidden=r},0)});

/* ===== 수면 기록 ===== */
S.sleep=S.sleep||[];
const hm=iso=>{if(!iso)return'';const q=sp(iso);return pad(q.h)+':'+pad(q.m)};
const mapSl=r=>({id:r.id,d:r.log_date,m:+r.minutes,a:hm(r.sleep_start),b:hm(r.sleep_end),src:r.source||'manual'});
async function loadSleep(){try{const r=await fetchAll('sleep_logs',viewAs?viewAs.id:me.id);S.sleep=r.error?[]:(r.data||[]).map(mapSl)}catch(e){S.sleep=[]}}
const slFmt=m=>Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':'');
const slOf=d=>(S.sleep||[]).find(x=>x.d===d);
function slAvg(){const a=(S.sleep||[]).filter(x=>x.d<=baseDay()&&x.d>addDays(baseDay(),-7));return a.length?Math.round(a.reduce((t,x)=>t+x.m,0)/a.length):null}
function slCan(){return !isRO()}
function sleepToday(){const r=slOf(day),av=slAvg();return`<section class="card wsq"><h3>수면${slCan()?`<button class="cp" data-a="sleepset" data-d="${day}">${r?'수정':'+ 기록'}</button>`:''}</h3>${r?`<div class="big">${slFmt(r.m)}</div>${r.a&&r.b?`<div class="mut">${r.a} ~ ${r.b}</div>`:''}`:'<p class="empty">기록 없음</p>'}${av!=null?`<div class="mut">7일 평균 ${slFmt(av)}</div>`:''}</section>`}
const sleepRow=x=>`<div class="row ${slCan()?'tap':''}" ${slCan()?`role="button" tabindex="0" data-a="sview" data-d="${x.d}"`:''}><span class="n">${md(x.d)}${x.a&&x.b?`<small>${x.a} ~ ${x.b}</small>`:''}<small><span style="display:inline-block;height:6px;border-radius:3px;background:var(--pt);width:${Math.min(x.m/600*100,100)}%;min-width:4px"></span></small></span><b>${slFmt(x.m)}</b></div>`;
function sleepBody(){const all=[...(S.sleep||[])].sort((x,y)=>x.d<y.d?1:-1),av=slAvg();return`<section class="card"><h3>수면${slCan()?`<button class="cp" data-a="sleepset" data-d="${baseDay()}">+ 기록</button>`:''}</h3>${av!=null?`<div class="mut" style="margin:-4px 0 8px">최근 7일 평균 ${slFmt(av)}</div>`:''}${all.slice(0,2).map(sleepRow).join('')||'<p class="empty">수면 시간을 기록해 보세요.</p>'}${moreBtn('sleep',all.length)}</section>`}
/* 더보기 팝업: 기본 최근 7일, 30일·90일·전체로 바꿔 볼 수 있어요 */
var hK='body',hR='7';
function histHTML(){const n=hR==='all'?9999:+hR,from=addDays(baseDay(),-(n-1)),isB=hK==='body',
src=(isB?S.body:(S.sleep||[])).filter(x=>x.d>=from&&x.d<=baseDay()).sort((x,y)=>x.d<y.d?1:-1);
let st='';if(src.length){if(isB){const w=src.filter(x=>x.w);if(w.length){const av=Math.round(w.reduce((t,x)=>t+x.w,0)/w.length*10)/10,ch=Math.round((w[0].w-w[w.length-1].w)*10)/10;st=`<div class="calc">\
<div class="mut">${src.length}건 · 평균 체중 <b style="font-size:18px">${av}</b> kg${w.length>1?' · 변화 '+(ch>0?'+':'')+ch+' kg':''}</div>\
</div>`}}else st=`<div class="calc">\
<div class="mut">${src.length}일 · 평균 수면 <b style="font-size:18px">${slFmt(Math.round(src.reduce((t,x)=>t+x.m,0)/src.length))}</b></div></div>`}
return`<h2>${isB?'체중·인바디 기록':'수면 기록'}</h2><div class="chips" style="margin:0 0 10px">${[['7','7일'],['30','30일'],['90','90일'],['all','전체']].map(([v,l])=>`<button type="button" class="chip${hR===v?' on':''}" data-a="hrng" data-v="${v}">${l}</button>`).join('')}</div>${st}${src.map(isB?bodyRow:sleepRow).join('')||'<p class="empty">이 기간에는 기록이 없어요. 기간을 늘려 보세요.</p>'}${btnRow('')}`}
function todaySleep(h){const k=h.indexOf('<section class="card hero"');if(k<0)return h+sleepToday();const e=h.indexOf('</section>',k)+10,a=h.indexOf('<section class="card tap wsq"'),z=a<0?-1:h.indexOf('</section>',a)+10,w=a<0?'':h.slice(a,z);if(a>=0)h=h.slice(0,a)+h.slice(z);return h.slice(0,e)+'<div class="two wsqs">'+sleepToday()+w+'</div>'+h.slice(e)};
function bodySleep(h){const m=h.indexOf('<h3>생리주기추적</h3>'),k=m>0?h.lastIndexOf('<section',m):-1;return k>0?h.slice(0,k)+sleepBody()+h.slice(k):h+sleepBody()};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
if(a==='hist'){hK=b.dataset.k;hR='7';$('#sp').innerHTML=histHTML();$('#sh').hidden=false}
if(a==='hrng'){hR=b.dataset.v;$('#sp').innerHTML=histHTML()}
if(a==='sleepset'){if(!slCan())return toast('이 회원은 열람만 동의했어요');const d=b.dataset.d||day,r=slOf(d);$('#sp').innerHTML=`<h2>수면 기록</h2>\
<label>일어난 날<input id="f_sd" type="date" value="${d}"></label><div class="g3" style="grid-template-columns:1fr 1fr">\
<label>잠든 시각<input id="f_sa" type="time" value="${r&&r.a?r.a:'23:00'}"></label>\
<label>일어난 시각<input id="f_sb" type="time" value="${r&&r.b?r.b:'07:00'}"></label></div><div class="mut" id="slsum" style="margin:6px 0 \
10px"></div><button class="save" data-a="sleepsave">저장</button>${r?'<button class="save" data-a="sleepdel" data-i="'+r.id+'" style="background:none;color:var(--fat);margin-top:0">삭제</button>':''}`;$('#sh').hidden=false}
if(a==='sleepsave'){if(busy)return;const dd=fv('sd'),A=fv('sa'),B=fv('sb');if(!dd||!A||!B)return toast('날짜와 잠든·일어난 시각을 입력해 주세요');const sl=slCalc(dd,A,B);if(sl.min<=0||sl.min>1440)return toast('수면 시간을 확인해 주세요');busy=true;
try{const r=await sb.from('sleep_logs').upsert({user_id:OID(),log_date:dd,minutes:sl.min,sleep_start:sl.st,sleep_end:sl.en,source:'manual'},{onConflict:'user_id,log_date'}).select().single();if(r.error)throw r.error;S.sleep=[...(S.sleep||[]).filter(x=>x.d!==dd),{id:(r.data&&r.data.id)||dd,d:dd,m:sl.min,a:A,b:B,src:'manual'}];closeS();render();toast('저장했어요')}catch(err){toast(saveErr(err))}finally{busy=false}}
if(a==='sleepdel'){if(busy)return;busy=true;try{const r=await sb.from('sleep_logs').delete().eq('id',b.dataset.i);if(r.error)throw r.error;S.sleep=(S.sleep||[]).filter(x=>String(x.id)!==b.dataset.i);closeS();render();toast('삭제했어요')}catch(err){toast('삭제하지 못했어요')}finally{busy=false}}
});

