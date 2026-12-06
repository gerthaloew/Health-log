import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');day='2026-11-20';S.workouts=[];S.lessons=[{id:'a',d:'2026-11-20',h:10,m:5,kind:'PT',no:3,status:'scheduled',memo:''}];render();wForm();document.querySelector('#wfold').open=true");pg.wait_for_timeout(100)
    print('수업 시각 자동:',pg.input_value('#f_tm'))
    print('wExtra:',pg.evaluate("JSON.stringify(wExtra().start_at)"))
    pg.fill('#f_tm','08:30');print('수정 후:',pg.evaluate("wExtra().start_at"))
    pg.fill('#f_tm','');print('비우면:',pg.evaluate("wExtra().start_at"))
    pg.evaluate("closeS();S.lessons=[];day='2026-11-20';wForm()");print('수업 없음(지금 시각 자동):',pg.input_value('#f_tm'),'| 현재:',pg.evaluate("wHM(Date.now())"))
    pg.evaluate("closeS();S.workouts=[{id:'z',d:'2026-11-20',y:['요가'],g:[],b:[],n:'',k:1,c:'',notes:'',du:0,hr:0,ef:0,di:0,src:'',ext:'',st:'2026-11-20T01:07:00Z',ts:5,sets:[],cardio:[],media:[]}];wForm(S.workouts[0])");print('수정 화면(st=UTC 01:07):',pg.input_value('#f_tm'))
    pg.evaluate("closeS();S.workouts[0].st='';S.workouts[0].ts=Date.parse('2026-11-20T10:20:00Z');wForm(S.workouts[0])");print('기록 시각 대체(UTC 10:20):',pg.input_value('#f_tm'))
    print('오류:',errs);b.close()
