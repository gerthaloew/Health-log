import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');day=baseDay();
S.lessons=[];S.workouts=[{id:'a',d:day,y:['요가'],g:['개인 운동'],b:[],n:'',k:140,c:'하',notes:'',du:60,hr:0,ef:0,di:0,src:'',ext:'',st:'',ts:2,sets:[],cardio:[],media:[]}];location.hash='workouts';render()""");pg.wait_for_timeout(300)
    print('운동탭 버튼:',pg.locator('[data-a=wshare]').inner_text())
    pg.click('[data-a=wshare]');pg.wait_for_timeout(1500)
    print('미리보기:',pg.locator('.shimg').count()==1,'| 공유/저장 버튼:',pg.locator('[data-a=shgo]').count(),pg.locator('[data-a=shdl]').count())
    pg.evaluate("closeS()");pg.click('[data-a=wdet]');pg.wait_for_timeout(200)
    print('상세 버튼:',pg.locator('[data-a=wshare1]').inner_text())
    pg.click('[data-a=wshare1]');pg.wait_for_timeout(1500);print('상세->미리보기:',pg.locator('.shimg').count()==1)
    pg.evaluate("closeS();S.workouts=[]");pg.evaluate("render()");print('기록 없으면 버튼 없음:',pg.locator('[data-a=wshare]').count()==0)
    print('오류:',errs);b.close()
