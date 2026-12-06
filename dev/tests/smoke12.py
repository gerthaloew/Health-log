import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');location.hash='#meals';render();sheet('meal')");pg.wait_for_timeout(300)
    print('사진 칸 수:',pg.evaluate("document.querySelectorAll('#sp #f_img').length"))
    print('순서:',pg.evaluate("[...document.querySelectorAll('#sp > *')].map(e=>e.id||e.dataset.a||e.tagName).slice(-6)"))
    pg.fill('#fq','아메리카노');pg.wait_for_timeout(150)
    print('칩:',pg.evaluate("[...document.querySelectorAll('#fres .chip')].map(x=>x.innerText)"))
    pg.click('#fres .chip');print('이름칸:',pg.evaluate("$('#f_n').value"))
    pg.fill('#fq','계란');pg.wait_for_timeout(150);print('칩2:',pg.evaluate("[...document.querySelectorAll('#fres .chip')].map(x=>x.innerText)"))
    print('오류:',errs);b.close()
