# 사용법: python3 tests/smoke41.py <주소>  (회원권·PT 카드의 등록 이력이 접혀 있다가 눌러야 보이는지)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':375,'height':760})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    r=pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');
    S.pt={total:75,mem_end:'2027-06-18'};S.lessons=[];S.pay=[{paid_at:'2026-11-26',pt_count:63,mem_end:'2027-06-18',note:'결제 60 + 서비스 3'}];
    var d=document.createElement('div');d.innerHTML=ptCard();document.body.appendChild(d);var dt=d.querySelector('details.fold');[!!dt,dt&&dt.open,dt&&dt.textContent.includes('2026')]""")
    print('접힘 상자 있음/처음엔 닫힘(False)/내용 포함:',r,'오류:',errs)
