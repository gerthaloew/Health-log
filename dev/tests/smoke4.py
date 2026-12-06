import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();ctx=b.new_context(viewport={'width':390,'height':900},has_touch=True,is_mobile=True,permissions=['notifications']);pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("Object.defineProperty(Notification,'permission',{get:()=>'granted'})");pg.goto(url);pg.wait_for_timeout(400)
    for role in ['member','trainer']:
        pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'%s',display_name:'테'}};viewAs=null;document.body.classList.add('in');render();acctSheet()"%role);pg.wait_for_timeout(500)
        print(role,'알림박스:',pg.evaluate("!!document.querySelector('#npbox')"),'| 상태:',pg.evaluate("document.querySelector('#npst')?.innerText"),'| 버튼:',pg.evaluate("document.querySelector('#npbtn')?.innerText"))
        pg.evaluate("window.__sub=true;pushSub=async()=>({endpoint:'x'});pushRefresh()");pg.wait_for_timeout(500)
        print(role,'켜진상태:',pg.evaluate("document.querySelector('#npst')?.innerText"),'| 옵션:',pg.evaluate("[...document.querySelectorAll('.npk')].map(l=>l.innerText.trim()).join(' / ')"),'| 버튼:',pg.evaluate("document.querySelector('#npbtn')?.innerText"))
        pg.evaluate("closeS()")
    pg.evaluate("me={id:'u1',p:{role:'member'}};acctSheet()");pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('[data-np=note]').click()");pg.wait_for_timeout(300)
    print('토스트:',pg.evaluate("document.querySelector('.toast')?.textContent"))
    print('오류:',errs)
    b.close()
