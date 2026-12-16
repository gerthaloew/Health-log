# 앱 안 알림함: 버튼, 목록, 한 개 읽기, 모두 읽음, 아이콘 숫자 (v1.8.0)
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':800})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("window.__bd=[];navigator.setAppBadge=n=>{__bd.push(n);return Promise.resolve()};navigator.clearAppBadge=()=>{__bd.push(0);return Promise.resolve()}")
    pg.goto(url);pg.wait_for_timeout(400)
    now=pg.evaluate("new Date().toISOString()")
    rows=[{'id':1,'title':'저녁 식사 기록','body':'저녁 식사를 아직 기록 안 하셨어요.','url':'./#meals','created_at':now,'read_at':None},
          {'id':2,'title':'트레이너 메모','body':'트레이너가 새 메모를 남겼어요','url':'./#today','created_at':now,'read_at':None},
          {'id':3,'title':'수업 안내','body':'내일 19:00 PT 수업이 있어요','url':'./#schedule','created_at':now,'read_at':now}]
    bad=[]
    # 회원: 오늘 화면 위쪽 버튼
    pg.evaluate("""rows=>{__rows.notifications=rows;document.querySelectorAll('#auth').forEach(x=>x.remove());me=me||{};me.id='u1';me.p=Object.assign(me.p||{},{role:'member',display_name:'회원'});viewAs=null;document.body.classList.add('in');NBN=2;location.hash='#today';render()}""",rows)
    pg.wait_for_timeout(300)
    lab=pg.evaluate("(document.querySelector('header [data-a=nbox]')||{}).innerText");print('회원 버튼:',lab)
    if lab!='알림 2': bad.append('회원 버튼')
    pg.evaluate("document.querySelector('[data-a=nbox]').click()");pg.wait_for_timeout(300)
    n=pg.evaluate("document.querySelectorAll('#sp .nbi').length");rd=pg.evaluate("document.querySelectorAll('#sp .nbi.rd').length");print('목록:',n,'읽음:',rd)
    if n!=3 or rd!=1: bad.append('목록')
    pg.evaluate("document.querySelector('#sp [data-a=nbgo][data-i=\"1\"]').click()");pg.wait_for_timeout(300)
    h=pg.evaluate("location.hash");pg.evaluate("location.hash='#today'");pg.wait_for_timeout(300);lab=pg.evaluate("document.querySelector('[data-a=nbox]').innerText");print('한 개 읽음 후:',h,lab)
    if h!='#meals' or lab!='알림 1': bad.append('한 개 읽기')
    pg.evaluate("document.querySelector('[data-a=nbox]').click()");pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('#sp [data-a=nball]').click()");pg.wait_for_timeout(300)
    lab=pg.evaluate("document.querySelector('[data-a=nbox]').innerText");left=pg.evaluate("document.querySelectorAll('#sp .nbi:not(.rd)').length");bd=pg.evaluate("__bd");print('모두 읽음 후:',lab,left,'아이콘:',bd)
    if lab!='알림' or left!=0 or bd[-1]!=0 or 1 not in bd: bad.append('모두 읽음/아이콘')
    pg.evaluate("closeS()")
    # 관리자 화면
    pg.evaluate("""()=>{__rows.notifications=[];NBN=0;ERRS=null;BKA=null;me={id:'a1',p:{role:'admin',display_name:'운영자'},members:[]};viewAs=null;DASH=null;renderDash()}""");pg.wait_for_timeout(300)
    top=pg.evaluate("document.querySelector('.dtop span').innerText");print('관리자 버튼 줄:',top.replace('\n',' '))
    if '알림' not in top: bad.append('관리자 버튼')
    pg.evaluate("document.querySelector('.dtop [data-a=nbox]').click()");pg.wait_for_timeout(300)
    if '받은 알림이 없어요' not in pg.evaluate("document.querySelector('#sp').innerText"): bad.append('빈 목록')
    print('오류:',errs+bad);b.close()
