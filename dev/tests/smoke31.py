import sys,base64
from playwright.sync_api import sync_playwright
S='/tmp/claude-0/-home-claude/ec08bcda-e4be-5782-a64a-a9ccd7897c0c/scratchpad/'
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');day='2026-11-06';
const cv=document.createElement('canvas');cv.width=300;cv.height=200;const x=cv.getContext('2d');x.fillStyle='#f6c';x.fillRect(0,0,300,200);x.fillStyle='#fc6';x.beginPath();x.arc(150,100,70,0,7);x.fill();const IMG=cv.toDataURL();
S.goal={c:220,p:110,f:60,k:1800,bg:400};
S.meals=[{id:'m1',d:day,t:'아침',n:'그릭요거트 + 블루베리',k:215,c:22,p:14,f:8,amt:'150g',ts:Date.parse('2026-11-05T23:10:00Z'),img:IMG},{id:'m2',d:day,t:'아침',n:'삶은 계란',k:152,c:1,p:12,f:10,amt:'2개',ts:Date.parse('2026-11-05T23:12:00Z')},
{id:'m3',d:day,t:'점심',n:'닭가슴살 샐러드',k:420,c:31,p:42,f:12,amt:'',ts:Date.parse('2026-11-06T03:40:00Z'),img:IMG},{id:'m4',d:day,t:'간식',n:'프로틴바',k:152,c:10,p:20,f:5,amt:'1개',ts:Date.parse('2026-11-06T06:30:00Z')},{id:'m5',d:day,t:'저녁',n:'연어 포케',k:500,c:58,p:34,f:20,amt:'1그릇',ts:Date.parse('2026-11-06T10:20:00Z')}];
S.body=[{id:'b1',d:'2026-11-05',w:54.5},{id:'b2',d:'2026-11-06',w:54.2}];S.sleep=[{d:'2026-11-05',m:410},{d:'2026-11-06',m:440,a:'23:10',b:'06:30'}];S.lessons=[];
S.workouts=[{id:'c',d:day,y:['웨이트'],g:['개인 운동'],b:['하체'],n:'',k:498,c:'중',notes:'메모',du:0,hr:0,ef:0,di:0,src:'',ext:'',st:'',ts:3,sets:[{n:'아웃타이',no:1,w:47,r:30,dn:0},{n:'아웃타이',no:2,w:54,r:25,dn:0}],cardio:[{n:'인클라인 걷기',i:'경사 11',t:2028,k:153}],media:[]}];render()""")
    pg.evaluate("document.querySelector('[data-a=tshare]')&&0")
    print('오늘탭 버튼:',pg.locator('[data-a=tshare]').count())
    pg.click('[data-a=tshare]');pg.wait_for_timeout(2500)
    print('이미지 수:',pg.locator('.shimg').count())
    for i in range(pg.locator('.shimg').count()):
        u=pg.evaluate("(async i=>{const f=shFiles[i];return await new Promise(o=>{const r=new FileReader();r.onload=()=>o(r.result);r.readAsDataURL(f)})})(%d)"%i)
        open(S+'out_t%d.png'%(i+1),'wb').write(base64.b64decode(u.split(',')[1]))
    pg.evaluate("closeS()");pg.evaluate("location.hash='meals'");pg.wait_for_timeout(300);pg.evaluate("day='2026-11-06';render()")
    print('식사탭 버튼:',pg.locator('[data-a=mshare]').count())
    pg.click('[data-a=mshare]');pg.wait_for_timeout(2500);print('식사만 이미지 수:',pg.locator('.shimg').count())
    # 기록 없음
    pg.evaluate("closeS();S.meals=[];S.workouts=[];S.body=[];S.sleep=[];render()");pg.evaluate("shMake([],day,'day')");pg.wait_for_timeout(300)
    print('빈 날 토스트:',pg.locator('.toast').count()>0,'이미지 없음:',pg.locator('.shimg').count()==0)
    print('오류:',errs);b.close()
