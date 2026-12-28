/* ===== 이번 달 운동 목표(출석)와 쓴 근육 그림 (v1.12.0) ===== */
/* 목표: 운동일지를 쓴 날을 하루로 세요. 목표 일수는 goals.workout_days_goal에 저장하고, 매달 같은 목표를 써요 */
const wgDays=ym=>new Set((S.workouts||[]).filter(w=>w.d.slice(0,7)===ym).map(w=>w.d)).size;
let wgN=12;
function wgBox(){const t=baseDay(),tm=t.slice(0,7),n=wgDays(cm),g=S.goal.wd;if(cm>tm)return'';
/* 목표는 지금 것 하나만 저장해서, 지난달은 운동한 날 수만 보여줘요 */
if(cm<tm||(!g&&isRO()))return`<div class="gbx one"><span><b>${cm===tm?'이번 달':+cm.slice(5,7)+'월'} 운동한 날 ${n}일</b></span></div>`;
if(!g)return`<button type="button" class="gbx one" data-a="wgoal"><span><b>이번 달 운동한 날 ${n}일</b>\
<small>목표를 정하면 며칠 남았는지 보여 드려요</small></span><em>목표 정하기</em></button>`;
const left=g-n,rem=+addDays(shiftM(tm,1)+'-01',-1).slice(8)-+t.slice(8)+(dw(t).length?0:1),
msg=left<0?`목표보다 ${-left}일 더 했어요`:!left?'이번 달 목표를 달성했어요':left<=rem?`${left}일 더 하면 목표 달성`:`목표까지 ${left}일 남았어요`;
return`<button type="button" class="gbx" data-a="wgoal"><span class="gbl"><small>이번 달 운동 목표</small><b>${n}<i> / ${g}일</i></b></span>\
<span class="gsg" style="--n:${g}">${Array.from({length:g},(_,i)=>`<i${i<n?' class="f"':''}></i>`).join('')}</span>\
<span class="gbl"><strong>${msg}</strong>${left>0?`<small>${rem?`${dw(t).length?'이번 달':'오늘 포함'} ${rem}일 남음`:'이번 달 마지막 날'}</small>`:''}</span></button>`}
function wgSheet(){const tm=baseDay().slice(0,7);
$('#sp').innerHTML=`<h2>한 달 운동 목표</h2><p class="mut" style="margin:-4px 0 18px">운동일지를 쓴 날을 하루로 세요. 매달 같은 목표로 다시 시작해요.</p>\
<div class="gst"><button type="button" data-a="wgset" data-v="${wgN-1}" aria-label="하루 줄이기" ${wgN<=1?'disabled':''}>−</button><b aria-live="polite">${wgN}<small>일</small></b>\
<button type="button" data-a="wgset" data-v="${wgN+1}" aria-label="하루 늘리기" ${wgN>=31?'disabled':''}>+</button></div>\
<p class="mut" style="text-align:center;margin:8px 0 18px">일주일에 약 ${Math.max(1,Math.round(wgN/4.3))}번</p>\
<div class="gch">${[[8,2],[12,3],[16,4],[20,5]].map(([d,w])=>`<button type="button" class="chip${d===wgN?' on':''}" data-a="wgset" data-v="${d}" \
aria-pressed="${d===wgN}">${d}일<small>주 ${w}번</small></button>`).join('')}</div>\
<div class="gpr"><small>지난 석 달</small>${[3,2,1].map(i=>shiftM(tm,-i)).map(k=>`<span>${+k.slice(5,7)}월<b>${wgDays(k)}일</b></span>`).join('')}</div>\
<button class="save" data-a="wgsave">저장</button>\
<button class="save" data-a="${S.goal.wd?'wgoff':'shut'}" style="background:none;color:var(--mut);margin-top:0">${S.goal.wd?'목표 없이 쓰기':'닫기'}</button>`;$('#sh').hidden=false}
async function wgSave(v){if(busy)return;busy=true;try{const r=await sb.from('goals').upsert({user_id:OID(),workout_days_goal:v,updated_at:new Date().toISOString()});if(r.error)throw r.error;
S.goal.wd=v||undefined;closeS();render();toast(v?'목표를 저장했어요':'목표를 껐어요')}catch(e){toast(saveErr(e))}finally{busy=false}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
if(a==='wgoal'){wgN=S.goal.wd||12;return wgSheet()}
if(a==='wgset'){wgN=Math.min(31,Math.max(1,+b.dataset.v));return wgSheet()}
if(a==='wgsave')return void wgSave(wgN);
if(a==='wgoff')return void wgSave(null)});

/* 몸 오른쪽 절반의 윤곽. 왼쪽은 뒤집어서 그려요 */
const MB="M0,36 L7.5,36 C7.5,44 9,48 15,51 C23,54 33,54 40,59 C48,65 50.5,74 50.5,84 C51.5,96 55,104 56,114 C58,126 61.5,138 63.5,150 C66,156 67,163 65,169 C63,174 59,173 57.5,168 C56,162 57,157 56,152 C52,140 47,130 45,118 C43,106 41,98 38.5,90 C37.5,99 33,109 31.5,118 C31,126 34,134 36,144 C39,158 39,174 37,190 C35,204 32,212 31.5,221 C35,234 34,246 30,260 C28,270 26.5,276 27.5,282 C31,287 34,291 31,294 L15,294 C13.5,288 15,282 15,276 C13,262 10.5,250 11.5,236 C12.5,229 13,223 12,215 C9.5,200 5,180 2,161 L0,158 Z";
/* 앞모습·뒷모습 근육: 세부 부위(XSUB) → 경로. _f는 색칠하지 않는 정강이 */
const MF={
'윗가슴':["M1.5,61 C11,56.5 23,56 31.5,59.5 C30.5,63 30.3,66 30.5,68.5 C21,65.5 11,66.5 1.5,70 Z"],
'중간가슴':["M1.5,71.5 C11,68 21,67 30.7,70 C31,75 32,78.5 33.2,81 C23,81.5 12,82.5 1.5,81.5 Z"],
'아랫가슴':["M1.5,83 C12,84 23,83 33,82.6 C29,91 20,95 12,93.3 C6.5,92 2.5,90 1.5,87 Z"],
'전면':["M33.5,59.5 C40.5,61 43,66 42.3,73 C41.5,79 39,83.5 36,86 C32.5,79 31.3,68 33.5,59.5 Z"],
'측면':["M38.5,60.5 C46.5,65 49.3,74 49,86 C47.5,90 45,91 43,90 C41.6,88 41.6,85.5 42.4,82 C44.8,74 44.8,66 38.5,60.5 Z"],
'이두':["M40.2,88.5 C43,92.5 47,93 49.6,90.5 C51.4,98 53.4,105 53.2,111.5 C51,115 48,114.6 46.4,112 C43.4,104 41.4,97 40.2,88.5 Z"],
'전완':["M46.6,117 C49.5,115.4 53,115.4 54.8,116.6 C56.6,127 60,138.5 62,149 L57.6,150.4 C53.4,139 48.4,129 46.6,117 Z"],
'복근':["M1.5,96 C5,96 9,96.6 11.5,97 L11.5,106.5 L1.5,107 Z",
 "M1.5,108.7 L11.5,108.2 L11.5,117.5 L1.5,118 Z",
 "M1.5,119.7 L11.5,119.2 L11.5,129 L1.5,130 Z",
 "M1.5,131.7 L11.3,130.7 C11,140 7,149 1.5,154 Z"],
'코어':["M13.3,97 C21,97 28,94 33.6,89.5 C34,98 30.4,109 29.6,118 C29.4,126 31.4,132 32.6,139 C25,137.4 17.5,141 12,147.5 C13.4,130 13.3,112 13.3,97 Z"],
'앞허벅지':["M33.6,144 C36.8,158 37,175 35.2,189 C33.8,199 31.6,205 30.2,211 C28,214.6 25.6,214 24.9,210 C24.4,190 26,166 33.6,144 Z",
 "M32,147.5 C24.6,166 22.8,190 23.4,212 C20.8,216 17.4,215 16.2,211 C14.4,200 15.2,186 17.8,174 C20.4,163 25,153.5 32,147.5 Z"],
'안쪽허벅지':["M3.8,158.5 C9,157.5 16,158 22,156 C17.6,164 14,178 13.8,199 C9.6,187 6,172 3.8,158.5 Z"],
'_f':["M29.6,224.5 C33,236 32,248 28.2,262 C25.6,264.6 23.4,264 23,260 C22.8,248 24.6,236 29.6,224.5 Z",
 "M27.6,224 C22.8,236 21,248 21.4,262 C19.4,264.4 17.4,263 16.6,260 C13.6,248 12.6,236 14.4,225 C18.4,221.6 23.6,221.6 27.6,224 Z"]};
const MK={
'중부':["M1,43 C6,46 9,50.5 15,53 C22,55.6 28,55.6 32.6,57.4 C24,63.5 16.6,71 11.6,81 C8.4,90 4.4,99 1,106 Z",
 "M23.6,68.4 C30,74 35.6,81.6 37.4,88 C30,90.6 20.4,89.4 12.6,86.4 C14.6,79.4 18.6,73 23.6,68.4 Z"],
'후면':["M35.4,58.8 C45.4,63 49.6,74 49,86.6 C46.4,90.4 42.6,90 39.8,87 C37,79.4 31.6,72 25.8,66.8 C28.4,62.4 32,59.4 35.4,58.8 Z"],
'광배':["M12,88 C20,91.4 30,92.2 37.2,90.4 C36.4,100 32,109.6 30.4,118 C29.6,124 22.6,129 15.4,133 C14.2,122 10.6,111 6.8,101.4 C9,97 10.8,92.4 12,88 Z"],
'허리':["M1,109.5 C3,107 4.6,104.8 5.8,102.8 C10,112.6 13,124 14,134.6 C10,137.4 5,141 1,144.6 Z"],
'삼두':["M40.4,89.6 C43.6,92.6 47,92.4 49.6,90 C51.6,98 54,105.6 54,111.6 C51.4,115 48,114.6 46.4,112 C43.4,104 41.4,97.4 40.4,89.6 Z"],
'전완':MF['전완'],
'엉덩이':["M1,147.4 C9,139.6 21,135.8 32.2,138 C36.4,147 38.4,157 36.6,165 C29,173.4 11,173.8 1,165.6 Z"],
'안쪽허벅지':["M3.4,170.5 C6.4,172.4 9.2,173.6 12,174.2 C12,184 12.6,192 13.6,200 C9,189 5.4,179 3.4,170.5 Z"],
'뒷허벅지':["M13.8,174.6 C18,175.6 21,175.6 24.4,175 C22.4,188 21.8,200 22.4,210.6 C19.4,210.6 17,212 14.8,214 C14,200 13.4,187 13.8,174.6 Z",
 "M26,174.8 C30,173.8 34,171.8 37,168.8 C38,185 34.6,201 31,214.6 C28.8,212 26.4,210.8 24,210.6 C23.4,200 24,187 26,174.8 Z"],
'종아리':["M21.6,219.4 C20.2,232 20.4,244 21.6,256 C20,260 17.8,259.6 16.8,256 C12.6,245 11.6,233 13.8,222 C16,219.6 18.8,218.8 21.6,219.4 Z",
 "M23.2,219.4 C26,219 28.6,220 30.4,222 C34.2,234 32.6,246 28.4,257 C27,260.4 24.4,260.4 23.2,257 C22,244 22,232 23.2,219.4 Z"]};
/* 그날 기록에서 세부 부위별 세트 수(sub)와, 부위 전체로 칠할 것(all)을 모아요.
   운동 목록에 있는 종목은 세부 부위까지, 직접 만든 종목이나 운동 없이 고른 부위는 그 부위 전체예요. 워밍업·드롭은 세트로 안 세요 */
function mUse(ws){const sub={},all={};ws.forEach(w=>{const seen=new Set();(w.sets||[]).forEach(s=>{if(isWu(s)||s.dn>0)return;
const r=xInfo(xRen(s.n)),p=r?r.p:partOf(s.n);if(!XSUB[p])return;seen.add(p);if(r)sub[r.s]=(sub[r.s]||0)+1;else all[p]=(all[p]||0)+1});
(w.b||[]).forEach(p=>{if(XSUB[p]&&!seen.has(p))all[p]=all[p]||0})});return{sub,all}}
function mFig(M,on,lab,names){const g=Object.keys(M).map(k=>M[k].map(d=>`<path d="${d}" class="mm${on.has(k)?' on':''}"/>`).join('')).join('');
return`<figure><svg viewBox="-70 0 140 298" role="img" aria-label="몸 ${lab}모습, 쓴 근육: ${names}"><g class="mbo"><ellipse cx="0" cy="21" rx="13.5" ry="17.5"/>\
<path d="${MB}"/><path d="${MB}" transform="scale(-1,1)"/></g><g>${g}</g><g transform="scale(-1,1)">${g}</g></svg><figcaption>${lab}</figcaption></figure>`}
function mCard(ws){const{sub,all}=mUse(ws),on=new Set([...Object.keys(sub),...Object.keys(all).flatMap(p=>XSUB[p])]);if(!on.size)return'';
const nm=s=>{const p=Object.keys(XSUB).find(k=>XSUB[k].includes(s));return p==='어깨'||s==='중부'?p+' '+s:s},
ls=[...Object.keys(sub).map(s=>[nm(s),sub[s]]),...Object.keys(all).map(p=>[p+' 전체',all[p]])].sort((a,b)=>b[1]-a[1]),names=ls.map(x=>x[0]).join(', ');
return`<div class="mcd"><h3>쓴 근육</h3><div class="mbd">${mFig(MF,on,'앞',names)}${mFig(MK,on,'뒤',names)}</div>\
<div class="mls">${ls.map(([n,c])=>`<span><i></i>${n}${c?`<b>${c}세트</b>`:''}</span>`).join('')}</div></div>`}
