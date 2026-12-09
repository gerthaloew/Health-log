/* ===== 개인정보 제공 동의 (가입·트레이너 연결과 함께) ===== */
function consentSheet(){$('#sp').innerHTML=`<h2>개인정보 제공 동의</h2>\
<p>담당 트레이너와 관리자가 내 모든 개인정보(식사, 운동, 체중·인바디, 수면, 생리주기, 수업 일정 포함)를 보고, 필요하면 대신 입력·수정할 수 있어요.</p>\
<p class="mut">이 앱은 트레이너와 연결해서 쓰는 서비스라서, 연결을 유지하려면 동의가 필요해요. 동의하지 않으면 트레이너가 기록을 볼 수 없어요.</p><button class="save" data-a="agreeall">동의하고 \
계속</button><button class="save" data-a="logout" style="background:none;color:var(--mut);margin-top:0">로그아웃</button>`;$('#sh').hidden=false}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a=agreeall]');if(!b)return;if(busy)return;busy=true;
try{const r=await sb.from('profiles').update({staff_consent:true,staff_edit_ok:true}).eq('id',me.id);if(r.error)throw r.error;me.p.staff_consent=true;me.p.staff_consent=true;closeS();toast('동의했어요')}catch(err){toast('저장하지 못했어요: '+(err.message||''))}finally{busy=false}});

/* ===== 5분 단위 시간 선택, 모든 저장 옆에 닫기 ===== */
function tp5(id,v){const[h,m]=(v||'10:00').split(':').map(Number),mm=Math.floor((m||0)/5)*5;
return`<div class="tp"><select data-tp="${id}" aria-label="시">${Array.from({length:24},(_,i)=>`<option value="${pad(i)}"${i===h?' selected':''}>${i}시</option>`).join('')}</select><select data-tp="${id}" aria-label="분">${Array.from({length:12},(_,i)=>`<option value="${pad(i*5)}"${i*5===mm?' selected':''}>${pad(i*5)}분</option>`).join('')}</select><input type="hidden" id="f_${id}" value="${pad(h)}:${pad(mm)}"></div>`}
document.addEventListener('change',e=>{const id=e.target.dataset&&e.target.dataset.tp;if(!id)return;const s=[...document.querySelectorAll('[data-tp="'+id+'"]')];const h=$('#f_'+id);if(h)h.value=s[0].value+':'+s[1].value});
/* 등록된 기록을 누르면 값을 먼저 보여주고, 아래 [수정][닫기] 중 수정을 눌러야 입력 화면이 열려요 */
const btnRow=edit=>`<div class="sbrow">${edit?`<button type="button" class="save" ${edit}>수정</button>`:''}<button type="button" class="save cls" data-a="shut">닫기</button></div>`;
function viewSheet(title,rows,edit){$('#sp').innerHTML=`<h2>${title}</h2>${rows.filter(r=>r[1]!==''&&r[1]!=null).map(r=>`<div class="row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}${btnRow(edit)}`;$('#sh').hidden=false}
function bodyView(id){const b=S.body.find(x=>String(x.id)===String(id));if(!b)return;const w=b.w||(lastW()||{}).w,fr=b.f&&w?(b.f/w*100).toFixed(1)+' %':'';viewSheet('체중·인바디 기록',[['날짜',md(b.d)],['체중',b.w?b.w+' kg':''],['골격근량',b.m?b.m+' kg':''],['체지방량',b.f?b.f+' kg':''],['체지방률',fr]],isRO()?'':`data-a="bedit" data-i="${b.id}"`)}
function sleepView(d){const r=slOf(d);if(!r)return;viewSheet('수면 기록',[['날짜',md(r.d)],['수면 시간',slFmt(r.m)],['잠든 시각',r.a||''],['일어난 시각',r.b||''],['출처',r.src==='apple'?'애플 건강':'']],slCan()?`data-a="sleepset" data-d="${r.d}"`:'')}
function lessonView(id){const l=(S.lessons||[]).find(y=>String(y.id)===String(id));if(!l)return;viewSheet('수업 일정',[['날짜',md(l.d)],['시간',pad(l.h)+'시 '+pad(l.m)+'분'],['종류',lDot(l)+l.kind],['회차',l.no?l.no+'회차':''],['상태',SR[l.status]||'예정'],['등록',l.tid?'트레이너 등록':'직접 등록'],['메모',l.memo?esc(l.memo):'']],canEd(l)?`data-a="ledit" data-i="${l.id}"`:'')}
function cycView(st){const i=(S.cinfo||{})[st]||{},FL={spotting:'점출혈',light:'적음',medium:'보통',heavy:'많음'};viewSheet('생리주기 기록',[['시작일',md(st)],['종료일',i.e?md(i.e):''],['출혈량',FL[i.flow]||''],['통증',i.pain==null?'':i.pain+' / 10'],['진통제',i.pk?'복용':'안 먹음']],isRO()?'':`data-a="cedit" data-s="${st}"`)}
document.addEventListener('change',e=>{if(e.target.id==='f_cm'&&$('#ckw'))$('#ckw').innerHTML=ckChips(e.target.value)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,d=b.dataset;if(a==='bview')bodyView(d.i);else if(a==='sview')sleepView(d.d);else if(a==='lview')lessonView(d.i);else if(a==='cview')cycView(d.s)});
const SAVEA=new Set(['save','upd','uwork','ubody','ucyc','ulesson','sleepsave','ptsave','regsave','rsave','nsave','olsave','csave','msave','saveg2']);
function addClose(){const sp=$('#sp');if(!sp)return;sp.querySelectorAll('button.save').forEach(b=>{if(b.dataset.cl||!SAVEA.has(b.dataset.a))return;b.dataset.cl='1';const w=document.createElement('div');w.className='sbrow';b.replaceWith(w);w.appendChild(b);const c=document.createElement('button');c.type='button';c.className='save cls';c.dataset.a='shut';c.dataset.cl='1';c.textContent='닫기';w.appendChild(c)})}
{const sp=$('#sp');if(sp)new MutationObserver(addClose).observe(sp,{childList:true,subtree:true})}

function slCalc(dd,A,B){const en=dd+'T'+B+':00+09:00';let sd=dd;if(A>=B)sd=addDays(dd,-1);const st=sd+'T'+A+':00+09:00';return{st,en,min:Math.round((Date.parse(en)-Date.parse(st))/60000)}}
document.addEventListener('input',e=>{if(e.target.id!=='f_sa'&&e.target.id!=='f_sb'&&e.target.id!=='f_sd')return;const o=$('#slsum');if(!o)return;const A=fv('sa'),B=fv('sb'),dd=fv('sd');if(!A||!B||!dd){o.textContent='';return}const r=slCalc(dd,A,B);o.textContent='수면 시간 '+slFmt(r.min)});
document.addEventListener('click',e=>{if(e.target.closest('[data-a=sleepset]'))setTimeout(()=>{const o=$('#slsum');if(o&&$('#f_sa')){const r=slCalc(fv('sd'),fv('sa'),fv('sb'));o.textContent='수면 시간 '+slFmt(r.min)}},0)});


/* ===== 애플 건강 연동 (단축어) ===== */
const HS_URL=SB_URL+'/functions/v1/health-sync';
function acctHealth(){const el=$('#sp').querySelector('[data-a="saveg"]');if(el&&!viewAs)el.insertAdjacentHTML('afterend','<button class="save" data-a="hsync" style="margin-top:12px;background:var(--pt);color:var(--pine)">애플 건강 연동 (단축어)</button>')};
function hsSheet(tok,msg){$('#sp').innerHTML=`<h2>애플 건강 연동</h2>\
<p class="mut" style="font-size:13px">아이폰 단축어가 체중·수면을 이 앱으로 보내요. 아래 두 값을 단축어에 붙여넣어요.</p><label>주소</label>\
<input readonly id="hs_u" value="${esc(HS_URL)}"><button class="cp" data-a="hscopy" data-t="hs_u" style="margin:6px 0 10px">주소 복사</button>\
<label>내 토큰 (비밀번호처럼 다른 사람에게 알려주지 마세요)</label><input readonly id="hs_t" value="${esc(tok)}">\
<button class="cp" data-a="hscopy" data-t="hs_t" style="margin:6px 0 10px">토큰 복사</button>${msg?'\
<p class="mut">'+msg+'</p>':''}<button class="save" data-a="hsrot" style="background:none;color:var(--fat)">토큰 다시 만들기</button><button class="save" \
data-a="shut" style="background:none;color:var(--mut);margin-top:0">닫기</button>`;$('#sh').hidden=false}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a=hsync],[data-a=hsrot],[data-a=hscopy]');if(!b)return;const a=b.dataset.a;
if(a==='hscopy'){const v=($('#'+b.dataset.t)||{}).value||'';try{await navigator.clipboard.writeText(v);toast('복사했어요')}catch(_){const i=$('#'+b.dataset.t);i&&(i.select(),toast('길게 눌러 복사해 주세요'))}return}
if(busy)return;busy=true;try{
if(a==='hsrot'&&!confirm('토큰을 다시 만들면 기존 단축어는 새 토큰으로 바꿔야 해요. 계속할까요?'))return;
const r=await sb.rpc(a==='hsrot'?'rotate_health_token':'get_health_token');if(r.error)throw r.error;hsSheet(r.data,a==='hsrot'?'새 토큰을 만들었어요. 단축어의 토큰도 바꿔 주세요.':'')}catch(err){toast('불러오지 못했어요: '+(err.message||''))}finally{busy=false}});

document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const t=e.target;if(!t||!['a_e','a_p','a_n'].includes(t.id))return;e.preventDefault();const x=$('#a_x'),b=document.querySelector('#auth [data-a='+(x&&!x.hidden?'signup':'login')+']');if(b)b.click()});
