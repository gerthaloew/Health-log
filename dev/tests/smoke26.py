import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');S.workouts=[];S.lessons=[];render()")
    # 1) 수업 없음: 종류 아무것도 안 골라져 있고 부위 숨김
    pg.evaluate("wForm()");pg.wait_for_timeout(100)
    print('수업 없음 -> 선택된 종류:',pg.evaluate("gv('wy')"),'부위 숨김:',pg.evaluate("$('#wpart').hidden"))
    print('종류가 부위보다 위:',pg.evaluate("document.querySelector('[data-g=wy]').compareDocumentPosition(document.querySelector('#wpart'))&4")>0)
    pg.click('[data-g=wy] [data-v=요가]');print('요가 선택 -> 부위 숨김:',pg.evaluate("$('#wpart').hidden"))
    pg.click('[data-g=wy] [data-v=웨이트]');print('웨이트 선택 -> 부위 보임:',not pg.evaluate("$('#wpart').hidden"))
    pg.click('[data-g=wy] [data-v=웨이트]');pg.click('[data-g=wy] [data-v=요가]');print('둘 다 해제 -> 부위 숨김:',pg.evaluate("$('#wpart').hidden"))
    # 2) 수업 있음(과거 날짜의 PT, 요가)
    pg.evaluate("closeS();day='2026-11-20';S.lessons=[{id:'a',d:'2026-11-20',h:10,m:0,kind:'PT',no:3,status:'scheduled',memo:''}];wForm()");pg.wait_for_timeout(100)
    print('PT 수업 -> 종류:',pg.evaluate("gv('wy')"),'부위 보임:',not pg.evaluate("$('#wpart').hidden"))
    pg.evaluate("closeS();S.lessons=[{id:'b',d:'2026-11-20',h:10,m:0,kind:'요가',no:null,status:'scheduled',memo:''}];wForm()");pg.wait_for_timeout(100)
    print('요가 수업 -> 종류:',pg.evaluate("gv('wy')"),'부위 숨김:',pg.evaluate("$('#wpart').hidden"))
    pg.evaluate("closeS();S.lessons=[{id:'c',d:'2026-11-20',h:10,m:0,kind:'PT',no:3,status:'cancelled',memo:''}];wForm()");pg.wait_for_timeout(100)
    print('취소된 수업 -> 종류:',pg.evaluate("gv('wy')"))
    # 3) 저장: 웨이트 아니면 부위/세트 안 저장
    pg.evaluate("closeS();S.lessons=[];wForm()");pg.click('[data-g=wy] [data-v=웨이트]');pg.click('[data-g=wb] [data-v=하체]');pg.click('#exq [data-n=스쿼트]')
    pg.click('[data-g=wy] [data-v=웨이트]');pg.click('[data-g=wy] [data-v=요가]')
    pg.click('.save[data-a=save]');pg.wait_for_timeout(300)
    r=pg.evaluate("JSON.stringify(window.__last.workout_logs||{})");print('요가만 저장 -> 부위 비움:','"parts":[]' in r,'종류:','"kinds":["요가"]' in r)
    # 4) 웨이트 저장
    pg.evaluate("closeS();wForm()");pg.click('[data-g=wy] [data-v=웨이트]');pg.click('[data-g=wb] [data-v=하체]');pg.click('#exq [data-n=스쿼트]')
    pg.click('.save[data-a=save]');pg.wait_for_timeout(300)
    r=pg.evaluate("JSON.stringify(window.__last.workout_logs||{})");print('웨이트 저장 -> 부위 유지:','하체' in r)
    # 5) 수정 화면 (웨이트 기록)
    pg.evaluate("closeS();wForm(S.workouts[S.workouts.length-1])");pg.wait_for_timeout(100)
    print('수정: 웨이트 선택됨',pg.evaluate("gv('wy')"),'부위 보임',not pg.evaluate("$('#wpart').hidden"))
    # 6) 운동명 글꼴
    pg.evaluate("S.workouts[S.workouts.length-1].sets=[{n:'아웃타이',no:1,w:47,r:30,dn:0}]")
    pg.evaluate("closeS();wdetail(S.workouts[S.workouts.length-1].id)");pg.wait_for_timeout(200)
    print('운동명 굵기/글꼴:',pg.evaluate("(()=>{const c=getComputedStyle(document.querySelector('.exh .n'));return c.fontWeight+' '+c.fontFamily.slice(0,20)})()"))
    print('오류:',errs);b.close()
