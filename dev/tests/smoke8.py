import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch()
    for name,vp in [('wide',{'width':1000,'height':900}),('phone',{'width':390,'height':900})]:
        pg=b.new_page(viewport=vp);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(url);pg.wait_for_timeout(400)
        pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();
var t=baseDay(),m=monOf(t),R=window.__rows;
R.meal_logs=[{user_id:'m1',log_date:m,meal_type:'아침',calories:500},{user_id:'m1',log_date:m,meal_type:'점심',calories:700},{user_id:'m1',log_date:m,meal_type:'저녁',calories:600}];
R.workout_logs=[{user_id:'m1',log_date:m}];
R.body_logs=[{user_id:'m1',log_date:m,weight:60.2}];
R.sleep_logs=[{user_id:'m1',log_date:m,minutes:428}];
R.lessons=[{member_id:'m1',kind:'PT',status:'scheduled',start_at:m+'T10:00:00+09:00'}];R.workout_logs.push({user_id:'m1',log_date:m});
me={id:'t',p:{role:'trainer'},members:[{id:'m1',display_name:'회원A'},{id:'m2',display_name:'회원B'}],demos:[]};DASH=null;dView='wk';wkStart='';wkSel='m1';""")
        pg.evaluate("loadWeek().then(()=>renderDash())");pg.wait_for_timeout(600)
        print(name,'탭:',pg.evaluate("[...document.querySelectorAll('.dtabs button')].map(x=>x.innerText).join(',')"))
        print(name,'기간:',pg.evaluate("document.querySelector('.wknav b').innerText"),'| 다음주 비활성:',pg.evaluate("document.querySelector('[data-a=wkmv][data-v=\"7\"]').disabled"))
        print(name,'표:',pg.evaluate("[...document.querySelectorAll('.wkt tbody tr')].map(r=>r.innerText.replace(/\\s+/g,' '))"))
        print(name,'패널:',pg.evaluate("document.querySelector('.wpan')?.innerText.replace(/\\s+/g,' ')"))
        pg.click('tr[data-a=wksel][data-i=m2]');pg.wait_for_timeout(200)
        print(name,'선택 변경:',pg.evaluate("document.querySelector('.wph b').innerText"))
        pg.click('[data-a=wkmv][data-v=\"-7\"]');pg.wait_for_timeout(500)
        print(name,'이전 주:',pg.evaluate("document.querySelector('.wknav b').innerText"))
        pg.evaluate("loadWeek().then(()=>renderDash())")
        pg.screenshot(path=f'/tmp/wk_{name}.png',full_page=True)
        print(name,'오류:',errs)
    b.close()
