import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    # 어제 식사 복사
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');var y=addDays(day,-1);S.meals=[{id:'a',d:y,t:'아침',n:'오트밀',k:300,c:50,p:10,f:5},{id:'b',d:y,t:'점심',n:'닭가슴살',k:400,c:10,p:50,f:8},{id:'c',d:day,t:'아침',n:'토스트',k:200,c:30,p:6,f:4}];location.hash='#meals';render()");pg.wait_for_timeout(300)
    print('가져오기 버튼:',pg.evaluate("document.querySelector('[data-a=ycopy]')?.innerText"))
    pg.click('[data-a=ycopy]');pg.wait_for_timeout(500)
    print('복사 후 오늘 끼니:',pg.evaluate("dm(day).map(x=>x.t+':'+x.n)"),'| 버튼:',pg.evaluate("!!document.querySelector('[data-a=ycopy]')"))
    # 비밀번호 변경
    pg.evaluate("me.p.display_name='테스트';acctSheet();$('#sh').hidden=false");pg.wait_for_timeout(200)
    print('설정에 비번 버튼:',pg.evaluate("!!document.querySelector('[data-a=pwform]')"))
    pg.click('[data-a=pwform]');pg.fill('#f_pw1','abc');pg.fill('#f_pw2','abc');pg.click('[data-a=pwsave]');pg.wait_for_timeout(200)
    print('짧은 비번 경고:',pg.evaluate("[...document.querySelectorAll('.toast')].pop()?.innerText"))
    pg.fill('#f_pw1','abcdef');pg.fill('#f_pw2','abcdeg');pg.click('[data-a=pwsave]');pg.wait_for_timeout(200)
    print('불일치 경고:',pg.evaluate("[...document.querySelectorAll('.toast')].pop()?.innerText"))
    # 샘플 계정은 숨김
    pg.evaluate("me.p.is_demo=true;acctSheet()");print('샘플 비번 버튼:',pg.evaluate("!!document.querySelector('[data-a=pwform]')"))
    # 주간 요약
    pg.evaluate("window.__rows.meal_logs=[{user_id:'m1',log_date:baseDay(),calories:500},{user_id:'m1',log_date:addDays(baseDay(),-1),calories:700}];window.__rows.workout_logs=[{user_id:'m1',log_date:baseDay()}];window.__rows.body_logs=[{user_id:'m1',log_date:addDays(baseDay(),-5),weight:60},{user_id:'m1',log_date:baseDay(),weight:59.2}];me={id:'t',p:{role:'trainer'},members:[{id:'m1',display_name:'회원A'},{id:'m2',display_name:'회원B'}],demos:[]};DASH=null;dView='wk';closeS()")
    pg.evaluate("loadWeek().then(()=>renderDash())");pg.wait_for_timeout(500)
    print('주간 탭:',pg.evaluate("document.querySelector('.dtabs .on')?.innerText"))
    print('표:',pg.evaluate("[...document.querySelectorAll('.wkt tbody tr')].map(r=>r.innerText.replace(/\\s+/g,' '))"))
    pg.click('[data-a=wkmv][data-v=\"-7\"]');pg.wait_for_timeout(500)
    print('이전 주:',pg.evaluate("document.querySelector('.wknav b').innerText"),'| 다음주 버튼 비활성:',pg.evaluate("document.querySelector('[data-a=wkmv][data-v=\"7\"]').disabled"))
    pg.screenshot(path='/tmp/wk.png')
    print('오류:',errs)
    b.close()
