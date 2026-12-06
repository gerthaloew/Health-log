import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':800},has_touch=True,is_mobile=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    # 트레이너: 대시보드 불러오기
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'t1',p:{role:'trainer',display_name:'트'}}");
    pg.evaluate("adminUI()");pg.wait_for_timeout(700)
    print('대시보드 제목:',pg.evaluate("document.querySelector('.ap h1')?.innerText"),'| 카드수',pg.evaluate("document.querySelectorAll('.dr').length"),'| 탭',pg.evaluate("[...document.querySelectorAll('.dtabs button')].map(b=>b.innerText).join(',')"))
    print('PT맵:',pg.evaluate("typeof PTM+':'+Object.keys(PTM).length"))
    # 회원 보기
    pg.click('.dr');pg.wait_for_timeout(900)
    print('회원보기 탭:',pg.evaluate("tab()"),'| viewAs',pg.evaluate("viewAs&&viewAs.name"),'| ro',pg.evaluate("document.body.classList.contains('ro')"),'| vb',pg.evaluate("!!document.querySelector('#vb')"))
    print('오늘 카드:',pg.evaluate("[...document.querySelectorAll('section.card')].map(c=>c.innerText.split('\\n')[0]).join(' / ')"))
    pg.evaluate("location.hash='#body'");pg.wait_for_timeout(300)
    print('신체 카드:',pg.evaluate("[...document.querySelectorAll('section.card')].map(c=>c.innerText.split('\\n')[0]).join(' / ')"))
    pg.evaluate("location.hash='#schedule'");pg.wait_for_timeout(300)
    print('일정 탭 카드:',pg.evaluate("document.querySelectorAll('section.card').length"))
    # 회원 모드: 계정 화면, 수업, 메모 카드
    pg.evaluate("viewAs=null;document.body.classList.remove('ro','vw');var v=document.querySelector('#vb');if(v)v.remove();me={id:'u1',p:{role:'member',display_name:'회원',staff_consent:true},linked:true};S.notes=[{id:'n1',d:baseDay(),body:'오늘도 수고했어요',kind:'oneline'}];location.hash='#today';render()");pg.wait_for_timeout(300)
    print('회원 오늘 카드:',pg.evaluate("[...document.querySelectorAll('section.card')].map(c=>c.innerText.split('\\n')[0]).join(' / ')"))
    pg.evaluate("acctSheet()");pg.wait_for_timeout(300)
    print('설정 화면:',pg.evaluate("document.querySelector('#sp h2').innerText"),'|',pg.evaluate("[...document.querySelectorAll('#sp button,#sp .row')].map(b=>b.innerText.replace(/\\n/g,' ')).join(' / ')"))
    print('운동탭 검색표시:',pg.evaluate("location.hash='#workouts';render();document.querySelector('#main').className"))
    print('오류:',errs)
    b.close()
