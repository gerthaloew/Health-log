import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');day='2026-11-06';
S.lessons=[];S.workouts=[
{id:'a',d:'2026-11-06',y:['유산소'],g:['개인 운동'],b:[],n:'',k:112,c:'',notes:'',du:30,hr:0,ef:0,di:0,src:'apple',ext:'1',st:'2026-11-05T22:10:00Z',ts:1,sets:[],cardio:[{n:'인클라인 걷기',i:'경사 10 속도 4',t:1800,k:112}],media:[]},
{id:'b',d:'2026-11-06',y:['요가'],g:['개인 운동'],b:[],n:'아쉬탕가 기본 시퀀스 · 어깨, 허리 스트레칭 위주',k:140,c:'하',notes:'',du:60,hr:92,ef:0,di:0,src:'',ext:'',st:'',ts:2,sets:[],cardio:[],media:[]},
{id:'c',d:'2026-11-06',y:['웨이트'],g:['개인 운동'],b:['하체'],n:'스쿼트 프레스',k:498,c:'중',notes:'스쿼트 프레스 · 무릎 접어 가져왔다 밀 때, 늘어난 뒷다리 텐션을 짜주듯이 보내도 되는 건지? 살짝 레그컬 할 때 텐션감이랑 비슷함',du:0,hr:0,ef:0,di:0,src:'',ext:'',st:'',ts:3,
sets:[...[[47,30],[54,25],[61,20],[61,20]].map((v,i)=>({n:'아웃타이',no:i+1,w:v[0],r:v[1],dn:0})),...[[45,12],[35,12],[35,12]].map((v,i)=>({n:'카프레이즈',no:i+1,w:v[0],r:v[1],dn:0})),...[[20,''],[5,20],[10,15],[10,15],[10,15],[5,20],[5,10]].map((v,i)=>({n:'토쳐 스쿼트',no:i+1,w:v[0],r:v[1],dn:0}))],cardio:[{n:'인클라인 걷기',i:'경사 11 속도 4',t:2028,k:153}],media:[{id:'m1',ex:'',kind:'video',path:'x',ts:1}]}];render()""")
    pg.evaluate("tab&&0");
    pg.evaluate("go&&0") if False else None
    pg.evaluate("S.tab='workouts'") if False else None
    # 하루 전체
    pg.evaluate("shMake(dw(day).slice().sort((p,q)=>(Date.parse(p.st)||p.ts||0)-(Date.parse(q.st)||q.ts||0)),day)");pg.wait_for_timeout(2500)
    print('미리보기 열림:',pg.locator('.shimg').count()==1)
    src=pg.evaluate("shUrls[0]");pass
    d=pg.evaluate("(async()=>{const b=await createImageBitmap(shFiles[0]);return b.width+'x'+b.height})()");print('크기:',d)
    pg.evaluate("(async()=>{const r=new FileReader();r.readAsDataURL(shFiles[0]);return await new Promise(o=>r.onload=()=>o(r.result))})()")
    import base64
    u=pg.evaluate("(async()=>{const r=new FileReader();r.readAsDataURL(shFiles[0]);return await new Promise(o=>r.onload=()=>o(r.result))})()")
    open('/tmp/claude-0/-home-claude/ec08bcda-e4be-5782-a64a-a9ccd7897c0c/scratchpad/out_day.png','wb').write(base64.b64decode(u.split(',')[1]))
    # 단일
    pg.evaluate("closeS();shMake([S.workouts[2]],'2026-11-06')");pg.wait_for_timeout(2500)
    u=pg.evaluate("(async()=>{const r=new FileReader();r.readAsDataURL(shFiles[0]);return await new Promise(o=>r.onload=()=>o(r.result))})()")
    open('/tmp/claude-0/-home-claude/ec08bcda-e4be-5782-a64a-a9ccd7897c0c/scratchpad/out_one.png','wb').write(base64.b64decode(u.split(',')[1]))
    # 버튼 존재
    pg.evaluate("closeS();S.tab&&0");
    print('운동탭 버튼:',pg.evaluate("(()=>{try{return workHTML?1:0}catch(e){return -1}})()"))
    print('오류:',errs);b.close()
