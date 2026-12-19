/* --- 주간 리포트 이미지 (캔버스로 그려서 저장/공유) --- */
function wkReportBlob(r,dates,el){const W=1080,H=1560,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),F="'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR','Noto Sans CJK KR',sans-serif",
rr=(x,y,w,h,rad,fill,stroke)=>{g.beginPath();g.roundRect(x,y,w,h,rad);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=3;g.stroke()}},
tx=(t,x,y,size,col,wt,al)=>{g.font=(wt||'400')+' '+size+'px '+F;g.fillStyle=col;g.textAlign=al||'left';g.textBaseline='alphabetic';g.fillText(t,x,y)},
R=RPT[theme()]||RPT.white,P=R.p,INK=R.ink,MUT=R.mut,LINE=R.line,td=baseDay();
g.fillStyle=R.bg;g.fillRect(0,0,W,H);rr(40,40,W-80,H-80,40,'#fff');
tx('주간 리포트',90,130,38,P,'700');tx(r.p.display_name||'',90,200,60,INK,'700');tx(wkLab(dates[0]),90,255,34,MUT);
// 7일 칸
const cols=[R.line,R.h1,R.h2,P],x0=90,cw=(W-180)/7;
dates.forEach((d,i)=>{const cx=x0+cw*i+cw/2;tx(WKD[i],cx,340,30,d===td?P:MUT,d===td?'800':'500','center');
if(d>td)rr(cx-36,365,72,72,16,R.fut,R.futb);else rr(cx-36,365,72,72,16,cols[Math.min(3,r.ty[i].size)]);
if(r.wo[i]&&d<=td){g.beginPath();g.arc(cx+30,431,14,0,7);g.fillStyle=R.ok;g.fill();g.lineWidth=4;g.strokeStyle='#fff';g.stroke()}
if(r.lsd[i]&&d<=td){g.beginPath();g.arc(cx-30,371,11,0,7);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(cx-30,371,8,0,7);g.fillStyle='#4A3A40';g.fill()}});
tx('색 칸 = 식사 기록(진할수록 끼니 수↑) · 초록 점 = 운동 · 검은 점 = 수업',90,490,26,MUT);
// 숫자 4칸
const box=(x,y,t,v,s)=>{rr(x,y,450,200,28,R.bg);tx(t,x+30,y+56,28,MUT,'600');tx(v,x+30,y+125,52,INK,'700');if(s)tx(s,x+30,y+168,26,MUT)};
box(90,530,'평균 섭취 (kcal)',r.avg==null?'-':r.avg.toLocaleString(),'목표 '+r.goal.toLocaleString()+' kcal');
box(540,530,'체중 (kg)',r.wlast==null?'-':String(r.wlast),r.dw==null?'':'주간 '+(r.dw>0?'+':'')+r.dw+' kg');
box(90,760,'평균 수면',r.slAvg==null?'-':slHM(r.slAvg),'');
box(540,760,'운동 / 수업 (회)',r.wn+' / '+r.ls,'식사 기록 '+r.md+'/'+el+'일');
// 식사 열량 막대
tx('일별 섭취 열량 (kcal)',90,1030,32,INK,'700');
const V=r.kc.filter(x=>x!=null),mx=Math.max(...V,r.goal)*1.15,by=1400,bh=300,bw=70;
dates.forEach((d,i)=>{const k=r.kc[i],cx=x0+cw*i+cw/2;if(k!=null){const h=k/mx*bh;rr(cx-bw/2,by-h,bw,h,14,k>r.goal*1.2?'#d9534f':P);tx(Math.round(k).toLocaleString(),cx,by-h-12,24,MUT,'500','center')}tx(WKD[i],cx,by+40,26,MUT,'500','center')});
const gy=by-r.goal/mx*bh;g.setLineDash([10,8]);g.strokeStyle=MUT;g.lineWidth=2;g.beginPath();g.moveTo(90,gy);g.lineTo(W-90,gy);g.stroke();g.setLineDash([]);tx('목표',W-90,gy-10,24,MUT,'500','right');
tx('건강 기록 · '+td.replace(/-/g,'.')+' 작성',W/2,H-70,24,MUT,'400','center');
return new Promise(ok=>cv.toBlob(ok,'image/png'))}
document.addEventListener('click',async e=>{if(!e.target.closest('[data-a=wrep]'))return;if(!repCtx)return toast('먼저 회원을 선택해 주세요');if(busy)return;busy=true;
try{const{r,dates,el}=repCtx,blob=await wkReportBlob(r,dates,el),name='주간리포트_'+(r.p.display_name||'')+'_'+dates[0].slice(5).replace('-','')+'.png',file=new File([blob],name,{type:'image/png'});
if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]})}catch(x){if(x&&x.name!=='AbortError')throw x}}
else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('이미지를 저장했어요')}}
catch(x){toast('저장하지 못했어요: '+(x.message||''))}finally{busy=false}});

/* --- 관리자 전용: 전체 백업 내려받기 (자동 백업과 별개로, 기기에 한 부 더 받아 둘 때) --- */
const BK_TABLES=['profiles','goals','ddays','meal_logs','workout_logs','workout_sets','workout_cardio','body_logs','sleep_logs','cycle_logs','user_exercises','exercise_notes','lessons','pt_packages','pt_payments','trainer_links','trainer_notes','trainer_holidays','notif_prefs','inquiries','user_routines','workout_media','user_foods'];
function bkLast(){try{return localStorage.getItem('bk_last')||''}catch(e){return''}}
/* 자동 백업(매일 03:00, 서버가 비공개 저장소에 7일치 보관)의 최근 결과. undefined=아직 안 읽음, null=기록 없음 */
let BKA;
async function bkAuto(){if(BKA!==undefined)return;BKA=null;try{const r=await sb.from('backup_runs').select('ran_at,ok,rows').order('ran_at',{ascending:false}).limit(1);BKA=Array.isArray(r.data)&&r.data[0]||null}catch(e){}if(BKA)renderDash()}
function bkBtn(){if(BKA===undefined)bkAuto();const l=bkLast(),n=l?diff(l,baseDay()):null;
if(BKA){const ok=BKA.ok&&Date.now()-new Date(BKA.ran_at).getTime()<36*3600e3,d=new Date(new Date(BKA.ran_at).getTime()+9*3600e3).toISOString().slice(0,10);
return`<button class="cp" data-a="bkup" title="${ok?'자동 백업 '+md(d)+' · 기록 '+BKA.rows+'건. 누르면 지금 상태를 파일로 받아요':'자동 백업이 하루 넘게 안 됐어요. 누르면 지금 상태를 파일로 받아요'}" style="${ok?'':'background:var(--pt);color:var(--pine);font-weight:700'}">${ok?'백업 · 자동 ✓ '+md(d):'자동 백업 안 됨 · 받기'}</button>`}
const old=n==null||n>=2;return`<button class="cp" data-a="bkup" style="${old?'background:var(--pt);color:var(--pine);font-weight:700':''}">${old?(n==null?'백업 받기':'백업 받기 ('+n+'일 지남)'):'백업 ('+md(l)+')'}</button>`}
async function bkFetch(t){for(const o of ['id','created_at','']){const r=await qAll(()=>{const q=sb.from(t).select('*');return o?q.order(o):q});if(!r.error)return r}return qAll(()=>sb.from(t).select('*'))}
document.addEventListener('click',async e=>{if(!e.target.closest('[data-a=bkup]'))return;if(!me||!me.p||me.p.role!=='admin')return;if(busy)return;busy=true;toast('백업을 만드는 중이에요. 잠시만요...');
try{const out={app:'건강 기록',exportedAt:new Date().toISOString(),note:'식사 사진 파일은 포함되지 않고 photo_path 로만 남아요',tables:{},counts:{},errors:{}};
for(const t of BK_TABLES){const r=await bkFetch(t);if(r.error){out.errors[t]=r.error.message;out.tables[t]=[];out.counts[t]=0}else{out.tables[t]=r.data;out.counts[t]=r.data.length}}
const blob=new Blob([JSON.stringify(out)],{type:'application/json'}),a=document.createElement('a'),name='건강기록_백업_'+baseDay()+'.json';
a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
const bad=Object.keys(out.errors).length,tot=Object.values(out.counts).reduce((t,x)=>t+x,0);
try{localStorage.setItem('bk_last',baseDay())}catch(x){}
renderDash();toast(bad?'백업했지만 '+bad+'개 표를 못 읽었어요 ('+Object.keys(out.errors).join(', ')+')':'백업을 저장했어요 · 기록 '+tot+'건')}
catch(x){toast('백업하지 못했어요: '+(x.message||''))}finally{busy=false}});

