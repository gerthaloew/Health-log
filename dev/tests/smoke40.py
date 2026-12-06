# 사용법: python3 tests/smoke40.py <주소>  (달력 밀기로 달 이동, 식사시간 표시 설정)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':375,'height':760},has_touch=True,is_mobile=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');S.workouts=[];S.meals=[]")
    pg.evaluate("cm=baseDay().slice(0,7);document.querySelector('#main').innerHTML=calCard('meals')")
    print('달력 있음:',pg.evaluate("!!document.querySelector('.cg')"))
    before=pg.evaluate("cm")
    def sw(dx):
        pg.evaluate("document.querySelector('#main').innerHTML=calCard('meals')")
        pg.evaluate("""dx=>{const el=document.querySelector('.cg');const r=el.getBoundingClientRect(),y=r.top+60,x=r.left+r.width/2;
        const mk=(t,px)=>new Touch({identifier:1,target:el,clientX:px,clientY:y});
        el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[mk(0,x)],changedTouches:[mk(0,x)]}));
        el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[mk(0,x+dx)]}))}""",dx);pg.wait_for_timeout(150)
    sw(-120);a=pg.evaluate("cm");sw(120);c=pg.evaluate("cm");sw(20);d=pg.evaluate("cm")
    print('왼쪽 밀기(다음 달):',before,'→',a,'| 오른쪽 밀기(원복):',c,'| 짧게 밀기(변화없음):',d)
    print('식사시간 기본 표시:',pg.evaluate("mtOn()"))
    pg.evaluate("localStorage.setItem('mtime','0')");print('숨김 후:',pg.evaluate("mtOn()"))
    print('touch-action:',pg.evaluate("getComputedStyle(document.body).touchAction"),'오류:',errs)
