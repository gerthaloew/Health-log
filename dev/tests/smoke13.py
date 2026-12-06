import sys,time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    print('FOODS 개수:',pg.evaluate("FOODS.length"),'| 중복 이름:',pg.evaluate("(()=>{const c={};FOODS.forEach(x=>{const k=x.n.replace(/\\s/g,'');c[k]=(c[k]||0)+1});return Object.keys(c).filter(k=>c[k]>1).length})()"),'| 숫자 이상:',pg.evaluate("FOODS.filter(x=>!(x.k>=0)||!(x.g>0)||isNaN(x.c+x.p+x.f)).length"))
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');location.hash='#meals';render();sheet('meal')");pg.wait_for_timeout(300)
    for q in ['제육','닭가슴살','피자','김치찌개','두부','프로틴']:
        t=time.time();pg.fill('#fq',q);pg.wait_for_timeout(120)
        print(q,'->',pg.evaluate("[...document.querySelectorAll('#fres .chip')].map(x=>x.innerText)"))
    pg.fill('#fq','제육');pg.wait_for_timeout(120);pg.click('#fres .chip');print('선택:',pg.evaluate("[$('#f_n').value,$('#fg').value,$('#f_k').value,$('#f_c').value,$('#f_p').value,$('#f_f').value]"))
    print('오류:',errs);b.close()
