# 관리자·트레이너 회원 관리 화면의 설정 버튼과 설정 창 (v1.7.1)
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':800})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    bad=[]
    for role,lab in (('admin','관리자'),('trainer','트레이너')):
        pg.evaluate("""r=>{__rows.app_errors=[];ERRS=null;BKA=null;me={id:'u1',p:{role:r,display_name:'운영자'},members:[]};viewAs=null;DASH=null;_renderDashBase();renderDash()}""",role)
        pg.wait_for_timeout(300)
        top=pg.evaluate("document.querySelector('.dtop span').innerText")
        print(role,'버튼 줄:',top.replace('\n',' '))
        if '설정' not in top or '로그아웃' in top: bad.append(role+' 버튼 줄')
        pg.evaluate("document.querySelector('.dtop [data-a=acct]').click()");pg.wait_for_timeout(400)
        vis=pg.evaluate("!document.querySelector('#sh').hidden");t=pg.evaluate("document.querySelector('#sp').innerText")
        print(role,'설정 창:',vis,'|',t.replace('\n',' / ')[:260])
        for w in ('유형\n'+lab,'알림','비밀번호 변경','화면 색상','로그아웃'):
            if w.replace('\n','') not in t.replace('\n','').replace('\t',''): bad.append(role+' 없음:'+w)
        for w in ('성별','설정 저장','애플 건강','식사 시간','회원 관리 화면으로'):
            if w in t: bad.append(role+' 있으면 안 됨:'+w)
        if not vis: bad.append(role+' 창 안 뜸')
        pg.evaluate("closeS()")
    print('오류:',errs+bad);b.close()
