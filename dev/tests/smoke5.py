import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':900},has_touch=True,is_mobile=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');
    const d0=baseDay(),d1=addDays(d0,-1),d2=addDays(d0,-2);let n=0;const M=(d,t,nm,ts)=>({id:'m'+(n++),d,t,n:nm,k:100,c:1,p:1,f:1,ts});
    S.meals=[M(d2,'아침','바나나',1),M(d1,'아침','바나나',2),M(d1,'점심','샐러드',3),M(d2,'저녁','샐러드',4),M(d2,'점심','닭가슴살',5),M(d1,'저녁','샐러드',9),M(d0,'점심','요거트',10)];
    location.hash='#meals';render()""");pg.wait_for_timeout(300)
    print('자주 먹는 음식:',pg.evaluate("[...document.querySelectorAll('[data-a=qa]')].map(b=>b.innerText).join(' > ')"))
    print('안내문구:',pg.evaluate("[...document.querySelectorAll('.mut')].map(e=>e.innerText).find(t=>t.includes('바로 추가'))"))
    pg.click('[data-a=qa]');pg.wait_for_timeout(400)
    print('추가된 끼니(오늘 점심은 이미 있음 → 아침):',pg.evaluate("S.meals.filter(m=>m.d===baseDay()).map(m=>m.t+':'+m.n).join(', ')"),'| 토스트:',pg.evaluate("document.querySelector('.toast')?.textContent"))
    pg.click('[data-a=qa]');pg.wait_for_timeout(400)
    print('다음(저녁):',pg.evaluate("S.meals.filter(m=>m.d===baseDay()).map(m=>m.t).join(', ')"))
    pg.click('[data-a=qa]');pg.wait_for_timeout(400)
    print('다음(간식):',pg.evaluate("S.meals.filter(m=>m.d===baseDay()).map(m=>m.t).join(', ')"))
    pg.evaluate("acctSheet()");pg.wait_for_timeout(500)
    print('알림 옵션:',pg.evaluate("[...document.querySelectorAll('.npk')].map(l=>l.innerText.replace(/\\n/g,' ').trim()).join(' / ')"))
    print('오류:',errs)
    b.close()
