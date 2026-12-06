import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');S.workouts=[];S.lessons=[];render();wForm();document.querySelector('#wfold').open=true");pg.wait_for_timeout(100)
    t=lambda:pg.inner_text('#ktot').replace('\n',' ')
    print('라벨:',pg.inner_text('#kl').split('\n')[0],'| 종류 없음:',t())
    pg.click('[data-g=wy] [data-v=요가]');pg.fill('#f_k','150');print('요가:',t())
    pg.click('[data-g=wy] [data-v=유산소]');pg.evaluate("wd.cd[0].k='80';kTot()");print('요가+유산소:',t(),'| 칼로리칸 보임:',not pg.evaluate("$('#kl').hidden"))
    pg.click('[data-g=wy] [data-v=요가]');print('유산소만:',t(),'| 칼로리칸 숨김:',pg.evaluate("$('#kl').hidden"))
    pg.click('[data-g=wy] [data-v=웨이트]');print('웨이트+유산소:',t())
    pg.click('[data-g=wy] [data-v=유산소]');pg.click('.save[data-a=save]');pg.wait_for_timeout(300)
    print('저장 칼로리:',pg.evaluate("window.__last.workout_logs.calories"))
    print('오류:',errs);b.close()
