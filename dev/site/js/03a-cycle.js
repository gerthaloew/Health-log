/* ===== 생리주기추적 ===== */
function hideCyc(){try{return viewAs?viewAs.gender==='male':me.p.gender==='male'}catch(e){return false}}
function cycSets(){const p=new Set(),f=new Set(),o=new Set(),w=new Set(),en=S.cend||{},s=[...S.cycle].sort(),ls=s.map(st=>en[st]?diff(st,en[st])+1:0).filter(x=>x>0),len=ls.length?Math.round(ls.reduce((a,b)=>a+b)/ls.length):5;
const rg=(st,n,set)=>{for(let j=0;j<n;j++)set.add(addDays(st,j))};
s.forEach(st=>rg(st,en[st]?diff(st,en[st])+1:5,p));
const ph=st=>{const ov=addDays(st,-14);o.add(ov);rg(addDays(ov,-5),6,w)};
s.slice(1).forEach(ph);
const c=cyc();if(c){for(let i=0;i<3;i++){const st=addDays(c.next,i*c.avg);rg(st,len,f);ph(st)}}
return{p,f,o,w}}
document.addEventListener('input',e=>{if(e.target.id==='f_pn'){const v=$('#pv2');if(v)v.textContent=e.target.value}});

