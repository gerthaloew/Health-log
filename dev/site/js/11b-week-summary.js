/* ===== 어제 식사 복사 / 트레이너 주간 요약 / 비밀번호 변경 ===== */

/* --- 어제 식사 복사: 그날 아직 기록이 없는 끼니만, 어제 먹은 그대로 가져와요 --- */
function ycands(){const have=new Set(dm(day).map(x=>x.t));return dm(addDays(day,-1)).filter(x=>!have.has(x.t))}
function ycopyBtn(){if(isRO())return'';const n=ycands().length;return n?`<button type="button" class="save" data-a="ycopy" style="background:none;color:var(--pine);border:1px solid var(--line);margin:8px 0 0">어제 식사 가져오기 (${n}건)</button>`:''}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a=ycopy]');if(!b)return;if(isRO())return toast(roMsg());if(busy)return;
const src=ycands();if(!src.length)return toast('가져올 식사가 없어요');busy=true;
try{const r=await sb.from('meal_logs').insert(src.map(x=>({user_id:OID(),log_date:day,meal_type:x.t,name:x.n,amount:x.amt||null,items:x.it||null,calories:x.k,carb_g:x.c,protein_g:x.p,fat_g:x.f}))).select();
if(r.error)throw r.error;(r.data||[]).forEach(x=>S.meals.push(mapMeal(x)));render();toast('어제 식사 '+(r.data||[]).length+'건을 가져왔어요')}
catch(x){toast('가져오지 못했어요: '+(x.message||''))}finally{busy=false}});

/* --- 트레이너 주간 요약: 월~일 한 주를 색 칸으로 훑고, 회원을 누르면 아래에 그래프 --- */
var WK=null,wkStart='',wkSel='',repCtx=null,mwStart='';
const WKD=['월','화','수','목','금','토','일'];
function monOf(d){const w=new Date(d+'T12:00:00').getDay();return addDays(d,-((w+6)%7))}
const slHM=m=>Math.floor(m/60)+'시간 '+String(Math.round(m%60)).padStart(2,'0')+'분';
const wkLab=s=>{const f=d=>d.slice(5).replace('-','.')+' ('+WKD[(new Date(d+'T12:00:00').getDay()+6)%7]+')';return f(s)+' ~ '+f(addDays(s,6))};
async function loadWeek(){const today=baseDay();if(!wkStart)wkStart=monOf(today);const to=addDays(wkStart,6),ps=(me.members||[]);
const rg=t=>t.gte('log_date',wkStart).lte('log_date',to);
const[m,w,b,sl,l]=await Promise.all([
qAll(()=>rg(sb.from('meal_logs').select('user_id,log_date,meal_type,calories')).order('id')),
qAll(()=>rg(sb.from('workout_logs').select('user_id,log_date')).order('id')),
qAll(()=>rg(sb.from('body_logs').select('user_id,log_date,weight')).order('log_date').order('id')),
qAll(()=>rg(sb.from('sleep_logs').select('user_id,log_date,minutes')).order('id')),
qAll(()=>sb.from('lessons').select('member_id,kind,status,start_at').gte('start_at',wkStart+'T00:00:00+09:00').lte('start_at',to+'T23:59:59+09:00').order('start_at'))]);
const goal={};((DASH&&DASH.rows)||[]).forEach(r=>goal[r.p.id]=r.goal);
const dates=[0,1,2,3,4,5,6].map(i=>addDays(wkStart,i)),ix=d=>dates.indexOf(d),mm={};
ps.forEach(p=>{mm[p.id]={p,ty:dates.map(()=>new Set()),kc:dates.map(()=>null),wo:dates.map(()=>0),wt:dates.map(()=>null),sl:dates.map(()=>null),ls:0,lsd:dates.map(()=>0),goal:goal[p.id]||1735}});
(m.data||[]).forEach(r=>{const o=mm[r.user_id],i=ix(r.log_date);if(!o||i<0)return;o.ty[i].add(r.meal_type);o.kc[i]=(o.kc[i]||0)+(+r.calories||0)});
(w.data||[]).forEach(r=>{const o=mm[r.user_id],i=ix(r.log_date);if(o&&i>=0)o.wo[i]++});
(b.data||[]).forEach(r=>{const o=mm[r.user_id],i=ix(r.log_date);if(o&&i>=0&&r.weight!=null)o.wt[i]=+r.weight});
(sl.data||[]).forEach(r=>{const o=mm[r.user_id],i=ix(r.log_date);if(o&&i>=0&&r.minutes)o.sl[i]=+r.minutes});
(l.data||[]).forEach(r=>{const o=mm[r.member_id];if(o&&r.status!=='cancelled'&&(r.kind==='PT'||r.kind==='OT')&&sp(r.start_at).d<=today){o.ls++;const i=ix(sp(r.start_at).d);if(i>=0)o.lsd[i]++}});
const el=today<wkStart?0:Math.min(7,diff(wkStart,today)+1);
WK={start:wkStart,dates,el,rows:Object.values(mm).map(o=>wkCalc(o,el))}}
/* 한 주치 원자료(o) -> 표에 쓰는 값들 (트레이너 표와 회원 화면이 같이 써요) */
function wkCalc(o,el){const av=a=>{const v=a.filter(x=>x!=null);return v.length?v.reduce((t,x)=>t+x,0)/v.length:null},
md=o.kc.filter(x=>x!=null).length,wn=o.wo.reduce((t,x)=>t+x,0),wv=o.wt.filter(x=>x!=null),a=av(o.kc);
return{...o,md,wn,avg:a==null?null:Math.round(a),wlast:wv.length?wv[wv.length-1]:null,dw:wv.length>1?Math.round((wv[wv.length-1]-wv[0])*10)/10:null,slAvg:av(o.sl),low:el>=3&&(md*2<el||wn===0)}}
/* 회원 본인(또는 트레이너가 열어 둔 회원)의 한 주: 이미 불러온 기록으로 계산해요 */
function memWeek(start){const td=baseDay(),dates=[0,1,2,3,4,5,6].map(i=>addDays(start,i)),ix=d=>dates.indexOf(d),z=v=>dates.map(()=>v),
o={p:{id:OID(),display_name:(viewAs?viewAs.name:(me.p&&me.p.display_name))||''},ty:dates.map(()=>new Set()),kc:z(null),wo:z(0),wt:z(null),sl:z(null),ls:0,lsd:z(0),goal:(S.goal&&S.goal.k)||1735};
S.meals.forEach(x=>{const i=ix(x.d);if(i<0)return;o.ty[i].add(x.t);o.kc[i]=(o.kc[i]||0)+(+x.k||0)});
S.workouts.forEach(x=>{const i=ix(x.d);if(i>=0)o.wo[i]++});
[...S.body].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).forEach(x=>{const i=ix(x.d);if(i>=0&&x.w!=null)o.wt[i]=x.w});
(S.sleep||[]).forEach(x=>{const i=ix(x.d);if(i>=0&&x.m)o.sl[i]=x.m});
(S.lessons||[]).forEach(x=>{const i=ix(x.d);if(i>=0&&x.status!=='cancelled'&&(x.kind==='PT'||x.kind==='OT')&&x.d<=td){o.ls++;o.lsd[i]++}});
const el=td<start?0:Math.min(7,diff(start,td)+1);return{start,dates,el,row:wkCalc(o,el)}}
const WKC=['var(--line)','var(--hl1)','var(--hl2)','var(--pine)'];
function wkSvg(r){const H=90,V=r.kc.filter(x=>x!=null),mx=Math.max(...V,r.goal)*1.15,gy=H-r.goal/mx*H,
kb=r.kc.map((k,i)=>k==null?'':`<rect x="${8+i*20}" y="${(H-k/mx*H).toFixed(1)}" width="14" height="${(k/mx*H).toFixed(1)}" rx="3" fill="${k>r.goal*1.2?'#d9534f':'var(--pine)'}"/>`).join(''),
kcal=`<svg width="100%" viewBox="0 0 150 ${H+4}" height="${H+4}">${kb}<line x1="0" x2="150" y1="${gy.toFixed(1)}" y2="${gy.toFixed(1)}" stroke="var(--mut)" stroke-dasharray="3 3"/></svg>`,
wv=r.wt.map((x,i)=>x==null?null:[i,x]).filter(Boolean),lo=Math.min(...wv.map(p=>p[1])),hi=Math.max(...wv.map(p=>p[1])),rg=(hi-lo)||1,
pt=wv.map(p=>[(p[0]*22+8).toFixed(1),(H-6-(p[1]-lo)/rg*(H-14)).toFixed(1)]),
wgt=wv.length?`<svg width="100%" viewBox="0 0 150 ${H}" height="${H}">${pt.length>1?`<polyline points="${pt.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--pine)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`:''}${pt.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="var(--pine)"/>`).join('')}</svg>`:'<p class="mut" style="font-size:12px;margin:30px 0">기록이 없어요</p>',
sb=r.sl.map((s,i)=>s==null?'':`<rect x="${8+i*20}" y="${(H-s/540*H).toFixed(1)}" width="14" height="${(s/540*H).toFixed(1)}" rx="3" fill="var(--sl)"/>`).join(''),
slp=r.slAvg==null?'<p class="mut" style="font-size:12px;margin:30px 0">기록이 없어요</p>':`<svg width="100%" viewBox="0 0 150 ${H+4}" height="${H+4}">${sb}</svg>`;
return{kcal,wgt,slp}}
function wkPanel(r,dates,link){if(!r)return'';const s=wkSvg(r),td=baseDay(),
dots=['<div class="wdr"><em></em>'+dates.map((d,i)=>`<small class="${d===td?'td':''}">${WKD[i]}</small>`).join('')+'</div>',
'<div class="wdr"><em>운동</em>'+dates.map((d,i)=>`<span class="${r.wo[i]?'on w':''}" style="${d>td?'opacity:.35':''}"></span>`).join('')+'</div>',
'<div class="wdr"><em>수업</em>'+dates.map((d,i)=>`<span class="${r.lsd[i]?'on l':''}" style="${d>td?'opacity:.35':''}"></span>`).join('')+'</div>'].join(''),
C=(t,sub,b)=>`<div class="wdc"><div class="wdt">${t}</div><div class="wds">${sub}</div>${b}</div>`,
wv=r.wt.filter(x=>x!=null);
return`<div class="wpan"><div class="wph"><b>${esc(r.p.display_name)}</b><span class="mut"> · ${wkLab(dates[0])}</span>${link?`<button type="button" class="wlk" data-a="vm" data-i="${r.p.id}" data-n="${esc(r.p.display_name)}">회원 기록 열기 ›</button>`:''}</div><div class="wdg${link?'':' two'}">`
+C('식사 열량 (kcal)','점선 = 목표 '+r.goal.toLocaleString()+' kcal',s.kcal)
+C('체중 (kg)',wv.length>1?wv[0]+' → '+wv[wv.length-1]+' kg':wv.length?wv[0]+' kg':'-',s.wgt)
+C('수면',r.slAvg==null?'-':'하루 평균 '+slHM(r.slAvg),s.slp)
+C('운동 / 수업 (회)','운동 '+r.wn+'회 · 수업 '+r.ls+'회','<div class="wdots">'+dots+'</div>')+'</div><button type="button" class="cp" data-a="wrep" style="margin-top:12px">리포트 이미지로 저장</button></div>'}
function weekHTML(){if(!WK)return'<p class="empty">주간 요약을 불러오지 못했어요. 새로고침을 눌러 주세요.</p>';
const R=WK.rows,tot=R.length,el=WK.el,td=baseDay(),cur=WK.start>=monOf(td),nLow=R.filter(r=>r.low).length,sumW=R.reduce((t,r)=>t+r.wn,0),sumL=R.reduce((t,r)=>t+r.ls,0),
avgMd=tot&&el?(R.reduce((t,r)=>t+r.md,0)/tot).toFixed(1):'0';
const nav=`<div class="wknav"><button type="button" class="cp" data-a="wkmv" data-v="-7">◀ 이전 주</button><b>${wkLab(WK.start)}</b><button type="button" class="cp" data-a="wkmv" data-v="7" ${cur?'disabled':''}>다음 주 ▶</button></div>`;
const tiles=`<div class="tiles"><div class="tile"><span>평균 식사 기록</span><b>${avgMd}<small>/${el}일</small></b></div><div class="tile"><span>운동 / 수업 합계</span><b>${sumW}<small>회</small> / ${sumL}<small>회</small></b></div><div class="tile"><span>회원 수</span><b>${tot}<small>명</small></b></div><div class="tile${nLow?' warn':''}"><span>기록 부진</span><b>${nLow}<small>명</small></b></div></div>`;
const hd=WKD.map((d,i)=>`<span class="${WK.dates[i]===td?'td':''}">${d}</span>`).join('');
const row=r=>{const cells=WK.dates.map((d,i)=>`<i class="${d>td?'fu':''}${d===td?' td':''}" style="${d>td?'':'background:'+WKC[Math.min(3,r.ty[i].size)]}">${r.wo[i]?'<b></b>':''}</i>`).join(''),
over=r.avg!=null&&r.avg>r.goal*1.2;
return`<tr class="${r.low?'lw ':''}${wkSel===r.p.id?'sel':''}" data-a="wksel" data-i="${r.p.id}"><td class="l"><b>${esc(r.p.display_name)}</b></td>\
<td><div class="whm">${cells}</div></td><td><b class="wb${over?' up':''}">${r.avg==null?'-':r.avg.toLocaleString()}</b>\
<small class="wsm">목표 ${r.goal.toLocaleString()}</small></td><td><b class="wb">${r.wlast==null?'-':r.wlast}</b>\
<small class="wsm">${r.dw==null?'&nbsp;':'주간 '+(r.dw>0?'+':'')+r.dw}</small></td><td class="wsc"><b class="wb">${r.slAvg==null?'-':slHM(r.slAvg)}</b>\
</td><td><b class="wb">${r.wn} / ${r.ls}</b></td></tr>`};
const leg=`<div class="wlg"><span><i style="background:var(--line)"></i>기록 없음</span><span><i style="background:var(--hl1)"></i>1끼</span><span><i style="background:var(--hl2)"></i>2끼</span><span><i style="background:var(--pine)"></i>3끼 이상</span><span><i style="background:var(--ok);border-radius:50%"></i>운동한 날</span><span><i class="fu"></i>아직 안 온 날</span></div>`;
const sel=R.find(r=>r.p.id===wkSel);repCtx=sel?{r:sel,dates:WK.dates,el:WK.el}:null;
return nav+tiles+(tot?`<div class="wkscroll"><table class="wkt"><thead><tr><th class="l">회원</th><th><div class="wth">${hd}</div></th><th>평균 섭취 (kcal)</th><th>체중 (kg)</th><th class="wsc">평균 수면</th><th>운동/수업 (회)</th></tr></thead><tbody>${[...R].sort((x,
y)=>(y.low-x.low)||(x.p.display_name<y.p.display_name?-1:1)).map(row).join('')}</tbody></table></div>${leg}${wkPanel(sel,
WK.dates,true)}<p class="mut" style="font-size:12px;margin-top:10px">오늘까지만 집계해요. 줄을 누르면 아래에 그 회원의 그래프가 펼쳐져요. 샘플 계정은 제외돼요.</p>`:'<p class="empty">회원이 없어요.</p>')}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a=wkmv],tr[data-a=wksel]');if(!b||b.disabled)return;
if(b.dataset.a==='wksel'){wkSel=wkSel===b.dataset.i?'':b.dataset.i;renderDash();const p=document.querySelector('.wpan');if(p&&wkSel)p.scrollIntoView({block:'nearest',behavior:'smooth'});return}
wkStart=addDays(WK?WK.start:monOf(baseDay()),+b.dataset.v);if(wkStart>monOf(baseDay()))wkStart=monOf(baseDay());
try{await loadWeek()}catch(x){WK=null}renderDash()});

/* --- 회원 화면: 오늘 탭의 '이번 주' 카드와 주간 요약 시트 --- */
const wkCells=(r,dates)=>{const td=baseDay();return'<div class="wstrip"><div class="wth">'+dates.map((d,i)=>`<span class="${d===td?'td':''}">${WKD[i]}</span>`).join('')+'</div><div class="whm">'+dates.map((d,i)=>`<i class="${d>td?'fu':''}${d===td?' td':''}" style="${d>td?'':'background:'+WKC[Math.min(3,r.ty[i].size)]}">${r.wo[i]?'<b></b>':''}</i>`).join('')+'</div></div>'};
function weekToday(h){if(!me)return h;const w=memWeek(monOf(baseDay())),r=w.row;return h+`<section class="card wkc" role="button" tabindex="0" data-a="mwopen"><h3>이번 주<span>자세히 ›</span></h3>${wkCells(r,w.dates)}<p class="mut" style="margin:8px 0 0">식사 ${r.md}/${w.el}일 · 운동 ${r.wn}회 · 수업 ${r.ls}회</p></section>`}
function mwSheet(){const td=baseDay();if(!mwStart)mwStart=monOf(td);const w=memWeek(mwStart),r=w.row,cur=mwStart>=monOf(td);repCtx={r,dates:w.dates,el:w.el};
$('#sp').innerHTML=`<h2>주간 요약</h2><div class="wknav"><button type="button" class="cp" data-a="mwmv" data-v="-7">◀ 이전 주</button><b>${wkLab(mwStart)}</b><button type="button" class="cp" data-a="mwmv" data-v="7" ${cur?'disabled':''}>다음 주 ▶</button></div>
<div style="margin:12px 0 4px">${wkCells(r,w.dates)}</div>
<div class="row"><span>평균 섭취 (kcal)</span><b>${r.avg==null?'-':r.avg.toLocaleString()} <small class="mut">/ 목표 ${r.goal.toLocaleString()}</small></b></div>
<div class="row"><span>체중 (kg)</span><b>${r.wlast==null?'-':r.wlast}${r.dw==null?'':' <small class="mut">주간 '+(r.dw>0?'+':'')+r.dw+'</small>'}</b></div>
<div class="row"><span>평균 수면</span><b>${r.slAvg==null?'-':slHM(r.slAvg)}</b></div>
<div class="row"><span>운동 / 수업 (회)</span><b>${r.wn} / ${r.ls}</b></div>
${wkPanel(r,w.dates,false)}<button type="button" class="save" data-a="shut" style="background:none;color:var(--mut);margin-top:6px">닫기</button>`;$('#sh').hidden=false}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a=mwopen],[data-a=mwmv]');if(!b||b.disabled)return;
if(b.dataset.a==='mwopen'){mwStart='';mwSheet();return}
mwStart=addDays(mwStart,+b.dataset.v);if(mwStart>monOf(baseDay()))mwStart=monOf(baseDay());mwSheet()});
document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('.wkc[data-a=mwopen]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();b.click()}});

