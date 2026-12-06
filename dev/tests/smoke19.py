import sys,re
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');render()")
    # 1) 식사 입력 중 바깥 탭 -> 이어쓰기
    pg.evaluate("sheet('meal')");pg.wait_for_timeout(100)
    pg.fill('#fq','닭가슴살');
    pg.evaluate("document.querySelector('#sh').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
    print('바깥 탭 후 팝업 숨김:',pg.evaluate("document.querySelector('#sh').hidden"),'| 이어쓰기 버튼:',pg.locator('#resume').count())
    pg.click('#resume [data-r=go]')
    print('이어쓰기 후 열림:',not pg.evaluate("document.querySelector('#sh').hidden"),'| 입력값 유지:',pg.input_value('#fq'),'| 버튼 사라짐:',pg.locator('#resume').count()==0)
    # 2) 아무것도 안 쓴 팝업은 그냥 닫힘
    pg.evaluate("closeS();sheet('meal')");pg.evaluate("document.querySelector('#sh').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
    print('빈 팝업은 바로 닫힘:',pg.evaluate("document.querySelector('#sh').hidden"),'| 이어쓰기 없음:',pg.locator('#resume').count()==0)
    # 3) 운동 기록: 세트 입력 후 바깥 탭 -> 유지
    pg.evaluate("wForm()");pg.click('[data-g=wy] [data-v=웨이트]');pg.wait_for_timeout(100)
    pg.evaluate("document.querySelector('#wfold').open=true");pg.fill('#f_k','120');pg.evaluate("wd.ex.push({n:'스쿼트',sets:[{w:'60',r:'10'}]});drawSets()")
    pg.click('#sets [data-a=addset]') if pg.locator('#sets [data-a=addset]').count() else None
    pg.keyboard.press('Escape')
    print('Esc 후 숨김:',pg.evaluate("document.querySelector('#sh').hidden"),'| 이어쓰기:',pg.locator('#resume').count())
    pg.click('#resume [data-r=go]');print('운동 칼로리 유지:',pg.input_value('#f_k'),'| 세트 유지:',pg.evaluate("wd.ex.length+'종목 '+wd.ex[0].sets.length+'세트'"))
    # 4) 저장/닫기로 끝내면 이어쓰기 안 남음
    pg.evaluate("closeS()");print('닫기 후 이어쓰기 없음:',pg.locator('#resume').count()==0)
    # 5) 이어쓰기 중 새 팝업 열면 버튼 정리
    pg.evaluate("sheet('meal')");pg.fill('#fq','밥');pg.evaluate("document.querySelector('#sh').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
    pg.evaluate("sheet('sleep')" if False else "acctSheet()");print('새 팝업 열면 버튼 정리:',pg.locator('#resume').count()==0)
    # 6) 비밀번호 팝업은 보관 안 함
    pg.evaluate("acctSheet()");
    print('오류:',errs);b.close()
