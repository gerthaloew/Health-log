import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':700});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');
S.meals=[1,2,3,4,5,6,7,8,9,10,11,12].map(i=>({id:'m'+i,d:day,t:'아침',n:'식사'+i,k:300,c:50,p:10,f:5,amt:'',it:null}));location.hash='#meals';render();document.body.style.minHeight='3000px'""");pg.wait_for_timeout(300)
    pg.evaluate("window.scrollTo(0,400)");y0=pg.evaluate("window.scrollY")
    pg.evaluate("sheet('meal')");pg.wait_for_timeout(200)
    print('열기 전 위치',y0,'| 열린 뒤 body:',pg.evaluate("document.body.style.position"))
    pg.mouse.move(195,100);pg.mouse.wheel(0,500);pg.wait_for_timeout(200)   # 팝업 바깥(어두운 영역)에서 스크롤
    print('바깥에서 스크롤해도 뒤 화면 위치:',pg.evaluate("Math.abs(parseInt(document.body.style.top))"),'(고정값, 그대로면 정상)')
    pg.mouse.move(195,500);pg.mouse.wheel(0,300);pg.wait_for_timeout(200)
    print('팝업 안 스크롤 위치:',pg.evaluate("$('#sp').scrollTop"))
    pg.evaluate("closeS()");pg.wait_for_timeout(200)
    print('닫은 뒤 위치:',pg.evaluate("window.scrollY"),'| body position:',repr(pg.evaluate("document.body.style.position")))
    print('오류:',errs);b.close()
