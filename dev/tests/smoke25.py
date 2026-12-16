import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');S.workouts=[];S.goal.bg=400;render();wForm()");pg.wait_for_timeout(150)
    pg.click('[data-g=wy] [data-v=웨이트]');pg.click('[data-g=wb] [data-v=하체]');pg.click('#exq [data-n=스쿼트]')
    pg.evaluate("document.querySelector('#wfold').open=true")
    pg.fill('#f_k','200');pg.select_option('#f_dh','1');pg.select_option('#f_dm','14');pg.select_option('#f_ds','30');pg.fill('#f_hr','90');pg.fill('#f_ef','7');pg.fill('#f_di','3.4')
    pg.click('.save[data-a=save]');pg.wait_for_timeout(300)
    r=pg.evaluate("JSON.stringify(window.__last.workout_logs||{})");print('저장 값:',[k for k in ('duration_min','avg_hr','effort','distance_km') if k in r],r.count('"duration_min":75'),r.count('"duration_sec":4470'),r.count('"avg_hr":90'),r.count('"effort":7'))
    w=pg.evaluate("S.workouts.map(x=>[x.du,x.hr,x.ef,x.di])");print('앱 상태:',w)
    pg.evaluate("location.hash='#today';render()");pg.wait_for_timeout(300)
    print('오늘 카드:',pg.inner_text('.wxc').replace('\n',' | '))
    print('목표 400 반영:','/ 400 kcal' in pg.inner_text('.wxc'))
    pg.click('.wxc');pg.wait_for_timeout(200);print('카드 탭 팝업:',pg.evaluate("$('#sh').hidden===false"))
    pg.evaluate("closeS();wdetail(S.workouts[0].id)");pg.wait_for_timeout(100);print('상세 통계:',pg.evaluate("[...document.querySelectorAll('#sp .row')][0].innerText.replace(/\\n/g,' ')"))
    pg.evaluate("S.workouts=[];render()");pg.wait_for_timeout(100);print('빈 카드:',pg.inner_text('.wxc').replace('\n',' | '))
    print('오류:',errs);b.close()
