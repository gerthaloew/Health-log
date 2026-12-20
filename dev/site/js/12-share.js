/* ===== 운동 기록 이미지로 저장 (캔버스로 직접 그려서 PNG로 만들어요) ===== */
const SHW=1080,SHM=56,SHP=48,SHI=SHW-2*SHM-2*SHP,SHD='일월화수목금토';
const SHCH='가간값강개거건검게겨계고공과관광구균그근글금기깨꾸꾹뀌나날내낼너녁년노높누눌뉴는늘니다단닫달대더덤덩데덱델도동돼되됨두뒷듈드들등디딥딩라래랫랭량러런럴럼레렉렙려력로록론롤롱루류륨르른를름리림립릿마만맞'+
'맨머메면모목몬몸못무문미바박방배백버벅번벡벤벨변별보복볼부분불브블비사산삼상색서선설섭성세셀셉션소손숄수숫쉬슈스슴시식신실심쌓쓰아안알암앞앱약어언업없엉에여역영오와완외요용우운웃워원월웨웹위윗유으은을'+
'음의이익인일입있잉자장저전점접정제존종주준줄중즈즐지직진질짐짜쪽창찾처첩체총최추춰취측치침카칼캔컨컬케코콘쿼크클키킥킹타탄택탠터테텍텐텝토톡통투트특튼티틸파판팔퍼페펙펜펼평포폰표푸풀프플핀필하한할항해'+
'핵했행허헤형화회횟후휠힙';
/* 공유 이미지 글꼴: 앱과 같은 Pretendard. SHJ(제목용)는 끝에 공백을 둬서 SHF와 구분하고, 굵기를 안 주면 700으로 그려요 */
const SHF='"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif',SHJ='"Pretendard Variable",Pretendard,"Apple SD Gothic Neo",system-ui,sans-serif ';
const SHK={'웨이트':null,'유산소':'#8FA8FF','요가':'#FFC15E','필라테스':'#7ED6B0','기타':'#B8A9C9'};
let shUrls=[],shFiles=[];
function shHex(v){const c=document.createElement('canvas').getContext('2d');c.fillStyle='#E8668B';c.fillStyle=v||'#E8668B';return c.fillStyle}
function shMix(h,t){const n=parseInt(h.slice(1),16),m=v=>Math.round(255-(255-v)*t);return'rgb('+m(n>>16)+','+m(n>>8&255)+','+m(n&255)+')'}
function shRR(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function shFit(c,t,w){t=String(t);if(c.measureText(t).width<=w)return t;while(t.length>1&&c.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…'}
function shWrap(c,t,w){const o=[];String(t).split('\n').forEach(p=>{let l='';for(const ch of p){if(c.measureText(l+ch).width>w&&l){o.push(l);l=ch}else l+=ch}o.push(l)});return o}
const shTitle=x=>{const b=(x.b||[]).filter(p=>p!=='유산소'&&p!=='필라테스'),k=wt(x);return(k.length?k.join('·'):'운동')+(b.length?' · '+b.join('·'):'')};
const shClock=v=>{const d=new Date(v);return isNaN(d)?'':new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'numeric',minute:'2-digit',hour12:true}).format(d)},shTime=x=>shClock(x.st||x.ts);
/* 글자를 세로 가운데에 맞춰 그려요(cy=가운데 높이): '가' 글자의 실제 높이로 폰트마다 다른 위아래 여백을 보정 */
const shTM=(c,t,x,cy,sz,col,al,f,w)=>{c.font=(w||(f===SHJ?700:400))+' '+sz+'px '+(f||SHF);c.textBaseline='alphabetic';const m=c.measureText('가'),o=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;c.fillStyle=col;c.textAlign=al||'left';c.textBaseline='alphabetic';c.fillText(t,x,cy+o);c.textBaseline='top'};
const shT=(c,t,x,y,sz,col,al,f,w)=>{c.font=(w||(f===SHJ?700:400))+' '+sz+'px '+(f||SHF);c.fillStyle=col;c.textAlign=al||'left';c.fillText(t,x,y)};
/* 운동 종류별 칼로리: 유산소 기록은 유산소로, 나머지는 고른 종류로 */
function shSplit(x){const cs=(x.cardio||[]).reduce((t,c)=>t+(+c.k||0),0),k=wt(x),o=k.filter(v=>v!=='유산소'),rest=Math.max(0,(+x.k||0)-cs),r={};
if(cs)r['유산소']=cs;if(rest)r[o.length?o.join('·'):k.includes('유산소')?'유산소':'운동']=(r[o.length?o.join('·'):k.includes('유산소')?'유산소':'운동']||0)+rest;return r}
const shDur=t=>t>=3600?hms(t):String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
const shVol=x=>(x.sets||[]).reduce((a,s)=>s.dn===-1?a:a+(+s.w||0)*(+s.r||0),0);
async function shLoad(list){const im={};for(const x of list){const ms=(x.media||[]).slice(0,6);if(!ms.length)continue;await mxSign(x);for(const m of ms){if(m.kind==='video'||!m.url)continue;try{const r=await fetch(m.url);if(!r.ok)continue;im[m.id]=await createImageBitmap(await r.blob())}catch(e){}}}return im}

function shDraw(c,P){const ac=P.ac,bgc=shMix(ac,.07),pt=shMix(ac,.17),ln=shMix(ac,.15),INK='#4A3A40',MUT='#9C8890',X=SHM+SHP,L=P.list,one=L.length===1;let y=SHM+SHP;
if(P.H){c.fillStyle=bgc;c.fillRect(0,0,SHW,P.H);c.fillStyle='#fff';shRR(c,SHM,SHM,SHW-2*SHM,P.H-2*SHM,36);c.fill();c.strokeStyle=ln;c.lineWidth=2;c.stroke()}
c.textBaseline='top';
const T=(t,x,yy,sz,col,al,f,w)=>shT(c,t,x,yy,sz,col,al,f,w),TM=(t,x,cy,sz,col,al,f,w)=>shTM(c,t,x,cy,sz,col,al,f,w),
kcol=k=>SHK[k]===undefined?MUT:SHK[k]||ac,
pill=(t,x0,yy)=>{c.font='700 26px '+SHF;const w=c.measureText(t).width+48;shRR(c,x0,yy,w,52,26);c.fillStyle=pt;c.fill();TM(t,x0+24,yy+26,26,ac,'left',SHF,700);return w},
table=(cols,rows,sz)=>{shRR(c,X,y,SHI,52,16);c.fillStyle=pt;c.fill();let cx=X;cols.forEach(o=>{TM(o.t,o.al==='l'?cx+18:cx+o.w/2,y+26,22,MUT,o.al==='l'?'left':'center');cx+=o.w});y+=52;
rows.forEach(r=>{cx=X;cols.forEach((o,i)=>{const t=r[i]==null?'':String(r[i]);if(t){let s=i===0?26:sz||25;c.font=(i===0?700:i===cols.length-1||sz?700:400)+' '+s+'px '+SHF;while(s>16&&c.measureText(t).width>o.w-(o.al==='l'?24:8)){s--;c.font='700 '+s+'px '+SHF}TM(i===0?shFit(c,t,o.w-24):t,o.al==='l'?cx+18:cx+o.w/2,y+31,s,INK,o.al==='l'?'left':'center',SHF,i===0||sz?700:400)}cx+=o.w});y+=64;c.fillStyle=ln;c.fillRect(X,y-2,SHI,2)})},
h2=(t,r)=>{shRR(c,X,y+3,12,34,6);c.fillStyle=ac;c.fill();T(t,X+26,y,34,INK,'left',SHJ);if(r)T(r,X+SHI,y+8,24,MUT,'right');y+=56};

if(P.pg)T('건강 기록 앱 · '+P.pg,X+SHI,y+8,22,MUT,'right');
const dt=new Date(P.day+'T00:00:00');T(dt.getFullYear()+'년 '+(dt.getMonth()+1)+'월 '+dt.getDate()+'일 ('+SHD[dt.getDay()]+')',X,y,28,MUT);y+=42;
T(one?shTitle(L[0]):P.day===baseDay()?'오늘의 운동 기록':'운동 기록',X,y,60,INK,'left',SHJ);y+=84;
if(one){const t=[...(L[0].g||[]),...wt(L[0]),...(L[0].b||[]),L[0].c?'컨디션 '+L[0].c:''].filter(Boolean);let px=X;t.forEach(s=>{c.font='700 26px '+SHF;const w=c.measureText(s).width+48;if(px+w>X+SHI){px=X;y+=64}px+=pill(s,px,y)+12});y+=52+34}else y+=6;

/* 총 칼로리 + 종류별 */
const cat={};L.forEach(x=>{const s=shSplit(x);Object.keys(s).forEach(k=>{cat[k]=(cat[k]||0)+s[k]})});const tot=L.reduce((t,x)=>t+(+x.k||0),0),ks=Object.keys(cat).sort((a,b)=>(a==='웨이트'?-1:b==='웨이트'?1:0)||cat[b]-cat[a]);
const many=ks.length>1;let lr=1;
if(many){let lx=0;ks.forEach(k=>{c.font='400 25px '+SHF;const w1=c.measureText(k+' ').width;c.font='900 25px '+SHF;const tw=26+w1+c.measureText(String(cat[k])).width+26;if(lx+tw>SHI-68&&lx){lr++;lx=0}lx+=tw})}
const ch=many?206+lr*36+14:150;shRR(c,X,y,SHI,ch,28);c.fillStyle=bgc;c.fill();T('총 소모 칼로리',X+34,y+28,26,MUT);
c.font='900 84px '+SHF;T(String(tot),X+34,y+60,84,ac,'left',SHF,900);const nw=c.measureText(String(tot)).width;T(' kcal',X+34+nw,y+104,34,MUT);
if(many){const by=y+160,bw=SHI-68,sm=ks.reduce((t,q)=>t+cat[q],0)||1;let bx=X+34;c.save();shRR(c,bx,by,bw,26,13);c.clip();ks.forEach(k=>{const w=bw*cat[k]/sm;c.fillStyle=kcol(k);c.fillRect(bx,by,w+1,26);bx+=w});c.restore();
let lx=X+34,ly=by+46;ks.forEach(k=>{c.font='400 25px '+SHF;const lab=k+' ',w1=c.measureText(lab).width;c.font='900 25px '+SHF;const tw=26+w1+c.measureText(String(cat[k])).width+26;if(lx+tw>X+SHI-34&&lx>X+34){lx=X+34;ly+=36}
c.fillStyle=kcol(k);c.beginPath();c.arc(lx+9,ly+14,9,0,7);c.fill();T(lab,lx+26,ly,25,INK);T(String(cat[k]),lx+26+w1,ly,25,INK,'left',SHF,900);lx+=tw})}
y+=ch+12;

/* 요약 숫자 */
const mn=L.reduce((t,x)=>t+wMin(x),0),vl=L.reduce((t,x)=>t+shVol(x),0),sc=L.reduce((t,x)=>t+(x.sets||[]).length,0),
st=[];if(!one)st.push([L.length,' 개','운동 기록']);if(mn)st.push([mn>=60?Math.floor(mn/60)+'h '+String(mn%60).padStart(2,'0'):mn,mn>=60?'m':' 분','총 운동 시간']);if(vl)st.push([Math.round(vl).toLocaleString('ko-KR'),' kg','웨이트 볼륨']);if(one&&sc)st.push([sc,' 세트','총 세트']);
if(st.length){const w=(SHI-16*(st.length-1))/st.length;st.forEach((s,i)=>{const sx=X+i*(w+16);shRR(c,sx,y,w,130,24);c.fillStyle=bgc;c.fill();c.font='900 44px '+SHF;const a=String(s[0]),aw=c.measureText(a).width;c.font='500 24px '+SHF;const bw=c.measureText(s[1]).width,x0=sx+(w-aw-bw)/2;T(a,x0,y+22,44,ac,'left',SHF,900);T(s[1],x0+aw,y+38,24,MUT);T(s[2],sx+w/2,y+84,23,MUT,'center')});y+=130+22}

L.forEach(x=>{let ind=0;
 if(!one){y+=40;c.setLineDash([12,9]);c.strokeStyle=ln;c.lineWidth=3;c.beginPath();c.moveTo(X,y);c.lineTo(X+SHI,y);c.stroke();c.setLineDash([]);y+=34;
  const tm=shTime(x),ox=tm?X+112:X;ind=tm?112:0;if(tm){c.font='400 24px '+SHF;const tl=tm.split(' ');T(tl[0],X,y+2,24,MUT);T(tl.slice(1).join(' '),X,y+30,24,MUT)}
  T(shFit((c.font='700 42px '+SHJ,c),shTitle(x),SHI-ox+X-190),ox,y,42,INK,'left',SHJ);T(' kcal',X+SHI,y+14,22,MUT,'right');c.font='400 22px '+SHF;const kw=c.measureText(' kcal').width;T(String(x.k||0),X+SHI-kw,y+3,34,ac,'right',SHJ);y+=62}
 const sp=shSplit(x),b=[];if(!one){const g=(x.g||[]).map(v=>v==='PT'?wName(x):v);b.push(...g);if(x.c)b.push('컨디션 '+x.c)}
 const m=wMin(x);if(m&&!one)b.push(mTxt(m));if(x.hr)b.push('평균 심박 '+x.hr);if(x.ef)b.push('강도 '+effLbl(x.ef));if(x.di)b.push('거리 '+x.di+'km');if(!one&&sp['유산소']&&Object.keys(sp).length>1)b.push(Object.keys(sp).sort((p,q)=>(p==='유산소')-(q==='유산소')).map(k=>k+' '+sp[k]).join(' + '));
 if(b.length){c.font='400 24px '+SHF;shWrap(c,b.join(' · '),SHI-ind).forEach(l=>{T(l,X+ind,y,24,MUT);y+=34});y+=10}
 const g={};(x.sets||[]).forEach(s=>{(g[s.n]=g[s.n]||[]).push(s)});const nm=Object.keys(g);
 if(nm.length){const mx=Math.max(...nm.map(n=>g[n].length)),nc=Math.max(4,Math.min(6,mx)),cw=(SHI-250)/nc,cols=[{t:'운동 · kg×회',w:250,al:'l'}];for(let i=1;i<=nc;i++)cols.push({t:String(i),w:cw});
  const rows=[];nm.forEach(n=>{const a=g[n].map(s=>{const w=s.w!=null&&s.w!==''?s.w:'',r=s.r!=null&&s.r!==''?s.r:'',t=w!==''&&r!==''?w+'×'+r:w!==''?w+'kg':r!==''?r+'회':'-';return(s.dn>0?'↓':s.dn===-1?'W ':s.dn===-2?'F ':'')+t});for(let i=0;i<a.length;i+=nc)rows.push([i?'':n,...a.slice(i,i+nc)])});table(cols,rows,25);y+=18}
 if((x.cardio||[]).length){table([{t:'유산소',w:300,al:'l'},{t:'강도',w:250},{t:'시간',w:160},{t:'칼로리',w:SHI-710}],x.cardio.map(q=>[q.n,q.i||'',q.t?shDur(q.t):'',q.k||'']));y+=18}
 if(x.n&&!wt(x).includes('웨이트')){c.font='400 26px '+SHF;const ls=shWrap(c,x.n,SHI-52);shRR(c,X,y,SHI,ls.length*42+40,24);c.fillStyle=bgc;c.fill();ls.forEach((l,i)=>T(l,X+26,y+20+i*42,26,INK));y+=ls.length*42+40+18}
 if(x.notes){y+=8;h2('특이사항');c.font='400 26px '+SHF;const ls=shWrap(c,x.notes,SHI-52);shRR(c,X,y,SHI,ls.length*42+40,24);c.fillStyle=bgc;c.fill();ls.forEach((l,i)=>T(l,X+26,y+20+i*42,26,INK));y+=ls.length*42+40+10}
 const ms=(x.media||[]).slice(0,6);
 if(ms.length){y+=8;h2('운동 사진·영상');const tw=(SHI-28)/3,th=Math.round(tw*4/3);ms.forEach((q,i)=>{const tx=X+(i%3)*(tw+14),ty=y+Math.floor(i/3)*(th+14),bm=P.imgs[q.id];shRR(c,tx,ty,tw,th,24);c.fillStyle=pt;c.fill();
  if(bm){c.save();shRR(c,tx,ty,tw,th,24);c.clip();const s=Math.max(tw/bm.width,th/bm.height),w=bm.width*s,h=bm.height*s;c.drawImage(bm,tx+(tw-w)/2,ty+(th-h)/2,w,h);c.restore()}else T(q.kind==='video'?'▶ 영상':'사진',tx+tw/2,ty+th/2-12,24,ac,'center')});y+=Math.ceil(ms.length/3)*(th+14)}
});
y+=44;T('건강 기록 앱',SHW/2,y,22,MUT,'center');y+=30;return y+SHP+SHM}

/* ---- 오늘 요약 (1장): 통계 + 식사 ---- */
const shPrev=d=>{const t=new Date(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8)-1);return fmt(t)};
const shHM=m=>Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m';
function shDayData(d){const ms=dm(d),bw=[...S.body].filter(b=>b.w&&b.d<=d).sort((a,b)=>a.d<b.d?1:-1),w0=bw[0],w1=w0&&bw.find(b=>b.d<w0.d),sl=slOf(d),sy=slOf(shPrev(d)),wk=dw(d);
const RK={'아침':0,'점심':1,'간식':2,'저녁':3},g=ms.map(m=>({t:m.t,m,a:m.it&&m.it.length?m.it:[{n:m.n,amt:m.amt,k:m.k}],ts:m.ts||0})).sort((a,b)=>(RK[a.t]??9)-(RK[b.t]??9)||a.ts-b.ts);
return{ms,g,w0,w1,sl,sy,burn:sum(wk,'k'),hasW:wk.length>0,eat:sum(ms,'k'),mac:{c:sum(ms,'c'),p:sum(ms,'p'),f:sum(ms,'f')}}}
function shDrawDay(c,P){const ac=P.ac,bgc=shMix(ac,.07),pt=shMix(ac,.17),ln=shMix(ac,.15),INK='#4A3A40',MUT='#9C8890',X=SHM+SHP,D=P.D,gl=S.goal||{};let y=SHM+SHP;
if(P.H){c.fillStyle=bgc;c.fillRect(0,0,SHW,P.H);c.fillStyle='#fff';shRR(c,SHM,SHM,SHW-2*SHM,P.H-2*SHM,36);c.fill();c.strokeStyle=ln;c.lineWidth=2;c.stroke()}
c.textBaseline='top';const T=(t,x,yy,sz,col,al,f,w)=>shT(c,t,x,yy,sz,col,al,f,w);
T('건강 기록 앱'+(P.pg?' · '+P.pg:''),X+SHI,y+8,22,MUT,'right');
const dt=new Date(P.day+'T00:00:00');T(dt.getFullYear()+'년 '+(dt.getMonth()+1)+'월 '+dt.getDate()+'일 ('+SHD[dt.getDay()]+')',X,y,28,MUT);y+=42;T(P.title,X,y,60,INK,'left',SHJ);y+=84;
const cd=[];if(D.ms.length)cd.push(['섭취 칼로리',Math.round(D.eat).toLocaleString('ko-KR'),' kcal',ac,gl.k?'목표 '+gl.k.toLocaleString('ko-KR'):'']);
if(D.hasW)cd.push(['소모 칼로리',Math.round(D.burn).toLocaleString('ko-KR'),' kcal','#8FA8FF',S.goal&&S.goal.bg?'목표 '+S.goal.bg+(D.burn>=S.goal.bg?' 달성':''):'']);
if(D.w0){const df=D.w1?Math.round((D.w0.w-D.w1.w)*10)/10:null;cd.push(['체중',String(D.w0.w),' kg',INK,D.w0.d!==P.day?md(D.w0.d)+' 기록':df==null?'':(D.w1.d===shPrev(P.day)?'어제':'이전')+' 대비 '+(df>0?'+':df<0?'−':'')+Math.abs(df)])}
if(D.sl)cd.push(['수면',shHM(D.sl.m),'',INK,D.sy?'어제 '+shHM(D.sy.m):'']);
if(cd.length){const w=(SHI-12*(cd.length-1))/cd.length;cd.forEach((q,i)=>{const sx=X+i*(w+12);shRR(c,sx,y,w,138,24);c.fillStyle=bgc;c.fill();T(q[0],sx+w/2,y+16,22,MUT,'center');c.font='900 '+(cd.length>3?40:48)+'px '+SHF;const a=q[1],aw=c.measureText(a).width;c.font='500 20px '+SHF;const bw=c.measureText(q[2]).width,x0=sx+(w-aw-bw)/2;T(a,x0,y+48,cd.length>3?40:48,q[3],'left',SHF,900);T(q[2],x0+aw,y+68,20,MUT);if(q[4])T(q[4],sx+w/2,y+104,20,MUT,'center')});y+=138+22}
if(D.ms.length){shRR(c,X,y+3,12,34,6);c.fillStyle=ac;c.fill();T('식사',X+26,y,34,INK,'left',SHJ);y+=56;
 const mc=[['탄수','c','#FFC15E',gl.c],['단백질','p','#8FA8FF',gl.p],['지방','f','#FF9AA2',gl.f]],tt=D.mac.c+D.mac.p+D.mac.f||1;shRR(c,X,y,SHI,52+mc.length*42,24);c.fillStyle=bgc;c.fill();
 mc.forEach((q,i)=>{const v=Math.round(D.mac[q[1]]),yy=y+20+i*42,bx=X+26+110,bw=SHI-26-110-26-190;T(q[0],X+26,yy-2,24,INK);shRR(c,bx,yy+2,bw,18,9);c.fillStyle=pt;c.fill();const fr=q[3]?Math.min(1,v/q[3]):D.mac[q[1]]/tt;if(fr>0){shRR(c,bx,yy+2,Math.max(18,bw*fr),18,9);c.fillStyle=q[2];c.fill()}
  c.font='400 18px '+SHF;const gt=q[3]?' /'+q[3]+'g':' g',gw=c.measureText(gt).width;T(gt,X+SHI-26,yy+3,18,MUT,'right');T(String(v),X+SHI-26-gw,yy-3,24,INK,'right',SHF,900)});y+=52+mc.length*42+14;
 const cw=(SHI-14)/2,N=q=>Math.min(3,q.a.length)+(q.a.length>3?1:0),H=q=>76+N(q)*40;
 const dc=(q,x,yy,h)=>{const it=q.a.slice(0,3),more=q.a.length-it.length;shRR(c,x,yy,cw,h,22);c.strokeStyle=ln;c.lineWidth=2;c.stroke();
  T(q.t,x+18,yy+14,30,INK,'left',SHJ);c.font='700 30px '+SHJ;const nw=c.measureText(q.t).width;if(mtOn())T(shClock(q.ts),x+18+nw+10,yy+23,19,MUT);
  c.font='400 17px '+SHF;const kw=c.measureText(' kcal').width;T(' kcal',x+cw-18,yy+22,17,MUT,'right');T(String(Math.round(q.m.k)),x+cw-18-kw,yy+15,26,ac,'right',SHJ);
  let iy=yy+60;it.forEach(m=>{c.fillStyle=ln;c.fillRect(x+18,iy-4,cw-36,2);c.font='400 21px '+SHF;T(shFit(c,m.n+(m.amt?' '+m.amt:''),cw-36-64),x+18,iy+6,21,INK);T(String(Math.round(m.k)),x+cw-18,iy+8,19,MUT,'right');iy+=40});
  if(more){c.fillStyle=ln;c.fillRect(x+18,iy-4,cw-36,2);T('외 '+more+'개',x+18,iy+8,18,MUT)}};
 for(let i=0;i<D.g.length;i+=2){const q1=D.g[i],q2=D.g[i+1],h=Math.max(H(q1),q2?H(q2):0);dc(q1,X,y,h);if(q2)dc(q2,X+cw+14,y,h);y+=h+14}}
return y+SHP+SHM-12}

function shDrawPhotos(c,P){const ac=P.ac,bgc=shMix(ac,.07),ln=shMix(ac,.15),INK='#4A3A40',MUT='#9C8890',X=SHM+SHP;let y=SHM+SHP;
if(P.H){c.fillStyle=bgc;c.fillRect(0,0,SHW,P.H);c.fillStyle='#fff';shRR(c,SHM,SHM,SHW-2*SHM,P.H-2*SHM,36);c.fill();c.strokeStyle=ln;c.lineWidth=2;c.stroke()}
c.textBaseline='top';const T=(t,x,yy,sz,col,al,f,w)=>shT(c,t,x,yy,sz,col,al,f,w);
T('건강 기록 앱'+(P.pg?' · '+P.pg:''),X+SHI,y+8,22,MUT,'right');
const dt=new Date(P.day+'T00:00:00');T(dt.getFullYear()+'년 '+(dt.getMonth()+1)+'월 '+dt.getDate()+'일 ('+SHD[dt.getDay()]+')',X,y,28,MUT);y+=42;T('식사 사진',X,y,60,INK,'left',SHJ);y+=88;
const w=(SHI-16)/2;P.ph.forEach((q,i)=>{const x=X+(i%2)*(w+16),yy=y+Math.floor(i/2)*(w+16),bm=P.imgs[q.m.id];
 c.save();shRR(c,x,yy,w,w,26);c.clip();c.fillStyle=bgc;c.fillRect(x,yy,w,w);if(bm){const s=Math.max(w/bm.width,w/bm.height),dw=bm.width*s,dh=bm.height*s;c.drawImage(bm,x+(w-dw)/2,yy+(w-dh)/2,dw,dh)}c.restore();
 const lb=mtOn()?q.t+' · '+shClock(q.ts):q.t;c.font='700 24px '+SHJ;const lw=c.measureText(lb).width+32;shRR(c,x+14,yy+w-58,lw,44,22);c.fillStyle='rgba(74,58,64,.68)';c.fill();T(lb,x+30,yy+w-50,24,'#fff','left',SHJ)});
return y+Math.ceil(P.ph.length/2)*(w+16)-16+SHP+SHM}
async function shRender(draw,P){const sc=document.createElement('canvas');sc.width=SHW;sc.height=100;const H=Math.ceil(draw(sc.getContext('2d'),P)),cv=document.createElement('canvas');cv.width=SHW;cv.height=H;P.H=H;draw(cv.getContext('2d'),P);const bl=await new Promise(r=>cv.toBlob(r,'image/png'));if(!bl)throw 0;return bl}
async function shMealImgs(ms){const im={};for(const g of ms){if(!g.img)continue;try{const r=await fetch(g.img);if(r.ok)im[g.id]=await createImageBitmap(await r.blob())}catch(e){}}return im}
/* mode 없음=운동 이미지만, 'day'=요약+운동, 'meal'=식사 요약만 */
async function shMake(list,day,mode){const D=mode?shDayData(day):null;if(mode==='meal'&&!D.ms.length)return toast('내보낼 식사 기록이 없어요');if(mode==='day'&&!D.ms.length&&!list.length&&!D.w0&&!D.sl)return toast('내보낼 기록이 없어요');if(!mode&&!list.length)return toast('내보낼 운동 기록이 없어요');toast('이미지 만드는 중…');
try{try{await Promise.all(['400 20px "Pretendard Variable"','700 20px "Pretendard Variable"','900 20px "Pretendard Variable"'].map(f=>document.fonts.load(f,SHCH+'0123456789 kg×'+JSON.stringify(list.map(x=>({...x,media:0})))+(D?D.ms.map(m=>m.n+m.t+(m.it||[]).map(i=>i.n).join('')).join('')+'아침점심저녁간식오전오후외개목표달성어제대비기록하루오늘의식사탄수단백질지방':''))))}catch(e){}
const ac=shHex(getComputedStyle(document.documentElement).getPropertyValue('--pine').trim()),out=[],two=mode==='day'&&list.length>0,imgs=D?await shMealImgs(D.ms):{},ph=D?D.g.filter(q=>imgs[q.m.id]):[],ch=[];const np=Math.ceil(ph.length/6),per=Math.ceil(ph.length/(np||1));for(let i=0;i<ph.length;i+=per)ch.push(ph.slice(i,i+per));
const tot=(D?1:0)+ch.length+(!mode||two?1:0),pl=n=>tot>1?n+'/'+tot:'';let n=0;
if(D)out.push(await shRender(shDrawDay,{D,day,ac,imgs,title:mode==='meal'?'오늘의 식사':day===baseDay()?'오늘의 기록':'하루 기록',pg:pl(++n)}));
for(const g of ch)out.push(await shRender(shDrawPhotos,{day,ac,imgs,ph:g,pg:pl(++n)}));
if(!mode||two)out.push(await shRender(shDraw,{list,day,imgs:await shLoad(list),ac,pg:pl(++n)}));
shOpen(out.map((b,i)=>({bl:b,nm:'기록_'+day+(out.length>1?'_'+(i+1):'')+'.png'})))}catch(e){toast('이미지를 만들지 못했어요')}}
function shOpen(a){shUrls.forEach(u=>URL.revokeObjectURL(u));shFiles=a.map(q=>new File([q.bl],q.nm,{type:'image/png'}));shUrls=shFiles.map(f=>URL.createObjectURL(f));
$('#sp').innerHTML=`<h2>기록 이미지 ${a.length>1?a.length+'장':''}</h2>${shUrls.map(u=>`<img class="shimg" src="${u}" alt="기록 이미지" style="margin-bottom:10px">`).join('')}\
<p class="mut" style="font-size:13px;margin:8px 0">이미지를 꾹 눌러서 사진첩에 저장할 수도 있어요</p><button class="save" data-a="shgo">공유하기 (카톡 등)</button>\
<button class="save" data-a="shdl" style="margin-top:8px;background:var(--pt);color:var(--pine)">사진첩에 저장</button>\
<p class="mut" style="font-size:12px;margin:4px 0 0">누르면 나오는 창에서 '이미지 저장'을 고르면 사진첩에 바로 저장돼요</p><button class="save" data-a="shut" style="margin-top:8px;background:none;color:var(--mut)">닫기</button>`;$('#sh').hidden=false}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a=wshare],[data-a=wshare1],[data-a=tshare],[data-a=mshare],[data-a=shgo],[data-a=shdl]');if(!b)return;const a=b.dataset.a,srt=l=>l.slice().sort((p,q)=>(Date.parse(p.st)||p.ts||0)-(Date.parse(q.st)||q.ts||0));
if(a==='wshare')shMake(srt(dw(day)),day);
else if(a==='wshare1'){const x=S.workouts.find(y=>String(y.id)===String(b.dataset.i));if(x)shMake([x],x.d)}
else if(a==='tshare')shMake(srt(dw(day)),day,'day');
else if(a==='mshare')shMake([],day,'meal');
else if(!shFiles.length)return;else if(a==='shgo'){if(navigator.canShare&&navigator.canShare({files:shFiles}))navigator.share({files:shFiles}).catch(()=>{});else shSave()}
else if(navigator.canShare&&navigator.canShare({files:shFiles}))navigator.share({files:shFiles}).catch(()=>{});else shSave()});
function shSave(){shFiles.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=shUrls[i];a.download=f.name;document.body.appendChild(a);a.click();a.remove()},i*400))}
