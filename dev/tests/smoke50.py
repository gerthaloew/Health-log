# 총 운동 시간: 웨이트 시간 + 유산소 시간, 웨이트 시간 시·분·초 입력
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');S.workouts=[];render()")
    m=pg.evaluate("""[wMin({y:['웨이트','유산소'],du:76,ds:null,cardio:[{t:1890}]}),wMin({y:['웨이트','유산소'],du:77,ds:4618,cardio:[{t:1890}]}),wMin({y:['유산소'],du:30,cardio:[{t:1800}]}),wMin({y:['요가'],du:60,cardio:[]}),wMin({y:['유산소'],du:0,cardio:[{t:1800}]})]""")
    print('계산:',m,m==[108,108,30,60,30])
    pg.evaluate("wForm()");pg.wait_for_timeout(150)
    pg.click('[data-g=wy] [data-v=웨이트]');pg.click('[data-g=wy] [data-v=유산소]');pg.evaluate("document.querySelector('#wfold').open=true");pg.wait_for_timeout(100)
    print('이름:',pg.inner_text('#dul'))
    pg.select_option('#f_dh','1');pg.select_option('#f_dm','16');pg.select_option('#f_ds','58')
    pg.select_option('[data-c=tm][data-i="0"]','31');pg.select_option('[data-c=ts][data-i="0"]','30');pg.wait_for_timeout(100)
    t=pg.inner_text('#dtot');print('합계 줄:',t,'1시간 48분' in t and '01:16:58' in t and '00:31:30' in t)
    pg.click('[data-g=wy] [data-v=웨이트]');pg.wait_for_timeout(50);print('웨이트 끔 이름:',pg.inner_text('#dul'))
    pg.evaluate("S.workouts=[{id:'e',d:day,y:['웨이트'],g:[],b:['가슴'],n:'',k:0,c:'',notes:'',du:77,ds:4618,hr:0,ef:0,di:0,src:'',ext:'',st:'',ts:1,sets:[],cardio:[],media:[]}];wForm(S.workouts[0])");pg.wait_for_timeout(100)
    print('수정 화면 값:',[pg.input_value(s) for s in ('#f_dh','#f_dm','#f_ds')])
    print('오류:',errs);b.close()
