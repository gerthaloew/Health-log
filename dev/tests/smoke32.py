import sys,base64
from playwright.sync_api import sync_playwright
S='/tmp/claude-0/-home-claude/ec08bcda-e4be-5782-a64a-a9ccd7897c0c/scratchpad/'
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');day='2026-11-06';
const cv=document.createElement('canvas');cv.width=300;cv.height=200;const x=cv.getContext('2d');x.fillStyle='#f6c';x.fillRect(0,0,300,200);x.fillStyle='#fc6';x.beginPath();x.arc(150,100,70,0,7);x.fill();const IMG=cv.toDataURL();
S.goal={c:220,p:110,f:60,k:1800,bg:400};
S.meals=[{id:'m5',d:day,t:'저녁',n:'연어 포케',k:500,c:58,p:34,f:20,amt:'1그릇',ts:Date.parse('2026-11-06T01:00:00Z'),img:IMG},{id:'m4',d:day,t:'간식',n:'프로틴바',k:152,c:10,p:20,f:5,amt:'1개',ts:Date.parse('2026-11-06T02:00:00Z'),img:IMG},{id:'m6',d:day,t:'간식',n:'요거트볼',k:300,c:30,p:10,f:5,amt:'',ts:Date.parse('2026-11-06T03:00:00Z'),img:IMG},{id:'m3',d:day,t:'점심',n:'닭가슴살 샐러드',k:420,c:31,p:42,f:12,amt:'',ts:Date.parse('2026-11-06T04:00:00Z'),img:IMG},{id:'m1',d:day,t:'아침',n:'삶은 계란',k:152,c:1,p:12,f:10,amt:'2개',ts:Date.parse('2026-11-06T05:00:00Z'),img:IMG},{id:'m7',d:day,t:'간식',n:'아메리카노',k:5,c:0,p:0,f:0,amt:'',ts:Date.parse('2026-11-06T06:00:00Z')},{id:'m8',d:day,t:'간식',n:'부스터',k:10,c:2,p:0,f:0,amt:'',ts:Date.parse('2026-11-06T07:00:00Z'),img:IMG},{id:'m9',d:day,t:'저녁',n:'샐러드',k:200,c:10,p:10,f:5,amt:'',ts:Date.parse('2026-11-06T08:00:00Z'),img:IMG}];
S.body=[{id:'b1',d:'2026-11-05',w:54.5},{id:'b2',d:'2026-11-06',w:54.2}];S.sleep=[{d:'2026-11-05',m:410},{d:'2026-11-06',m:440,a:'23:10',b:'06:30'}];S.lessons=[];
S.workouts=[{id:'c',d:day,y:['웨이트'],g:['개인 운동'],b:['하체'],n:'',k:498,c:'중',notes:'메모',du:0,hr:0,ef:0,di:0,src:'',ext:'',st:'',ts:3,sets:[{n:'아웃타이',no:1,w:47,r:30,dn:0},{n:'아웃타이',no:2,w:54,r:25,dn:0}],cardio:[{n:'인클라인 걷기',i:'경사 11',t:2028,k:153}],media:[]}];render()""")
    
    pg.click('[data-a=tshare]');pg.wait_for_timeout(3500)
    n=pg.evaluate('shFiles.length');print('장수:',n)
    for i in range(n):
        u=pg.evaluate("(async i=>{const r=new FileReader();r.readAsDataURL(shFiles[i]);return await new Promise(o=>r.onload=()=>o(r.result))})(%d)"%i)
        open(S+'out_p%d.png'%i,'wb').write(base64.b64decode(u.split(',')[1]))
    pg.evaluate("closeS();sheet('meal');mb=[{n:'계란',amt:'',k:71,c:1,p:6,f:5}];renderMB()")
    print('입력:',pg.evaluate("$('#f_mname').value"))
    pg.click('[data-a=mclr]');print('지운 뒤:',repr(pg.evaluate("$('#f_mname').value")))
    print('오류:',errs)
