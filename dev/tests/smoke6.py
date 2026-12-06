import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':900},has_touch=True,is_mobile=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');S.meals=[];location.hash='#meals';render()");pg.wait_for_timeout(300)
    print('식사 등록 버튼:',pg.evaluate("document.querySelector('section.card [data-a=pick][data-k=meal]')?.innerText"))
    pg.click('section.card [data-a=pick][data-k=meal]');pg.wait_for_timeout(300)
    print('식사 입력창 열림:',pg.evaluate("document.querySelector('#sp h2')?.innerText"),'| 한 끼 이름칸(처음):',pg.evaluate("!!document.querySelector('#f_mname')"))
    for q in ['요거트','바나나']:
        pg.fill('#fq',q);pg.wait_for_timeout(150);pg.click('#fres .chip');pg.click('[data-a=madd]')
    print('한 끼 이름칸(담은 뒤):',pg.evaluate("!!document.querySelector('#f_mname')"))
    print('자동 이름:',pg.evaluate("$('#f_mname').value"));pg.fill('#f_mname','요거트볼')
    pg.fill('#fq','블루베리');pg.wait_for_timeout(150);pg.click('#fres .chip');pg.click('[data-a=madd]')
    print('이름 유지:',pg.evaluate("$('#f_mname').value"))
    pg.click('[data-a=msave]');pg.wait_for_timeout(500)
    print('저장 이름:',pg.evaluate("S.meals.map(m=>m.n+' | 음식 '+(m.it?m.it.length:0)+'개')"))
    # 이름 비움 -> 합쳐서
    pg.evaluate("sheet('meal')");pg.wait_for_timeout(200)
    for q in ['요거트','바나나']:
        pg.fill('#fq',q);pg.wait_for_timeout(150);pg.click('#fres .chip');pg.click('[data-a=madd]')
    pg.click('[data-a=msave]');pg.wait_for_timeout(500)
    print('이름 비웠을 때:',pg.evaluate("S.meals.map(m=>m.n)"))
    # 읽기 전용에서는 버튼 숨김
    pg.evaluate("me.p.is_demo=true;render()");pg.wait_for_timeout(200)
    print('샘플 계정 등록 버튼:',pg.evaluate("!!document.querySelector('section.card [data-a=pick][data-k=meal]')"))
    print('오류:',errs)
    b.close()
