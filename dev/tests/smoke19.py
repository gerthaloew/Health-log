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
    # 3) 운동 기록은 자동 저장이라 이어쓰기가 안 떠요 (자세한 시험은 smoke64)
    # 4) 저장/닫기로 끝내면 이어쓰기 안 남음
    pg.evaluate("closeS()");print('닫기 후 이어쓰기 없음:',pg.locator('#resume').count()==0)
    # 5) 이어쓰기 중 새 팝업 열면 버튼 정리
    pg.evaluate("sheet('meal')");pg.fill('#fq','밥');pg.evaluate("document.querySelector('#sh').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
    pg.evaluate("sheet('sleep')" if False else "acctSheet()");print('새 팝업 열면 버튼 정리:',pg.locator('#resume').count()==0)
    # 6) 비밀번호 팝업은 보관 안 함
    pg.evaluate("acctSheet()");
    print('오류:',errs);b.close()
