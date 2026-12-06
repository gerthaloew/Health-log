import sys
from playwright.sync_api import sync_playwright
out='/tmp/claude-0/-home-claude/ec08bcda-e4be-5782-a64a-a9ccd7897c0c/scratchpad/mock/'
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');S.workouts=[{id:'w1',d:'2026-11-10',n:'',y:['웨이트'],g:[],b:['하체'],sets:[{n:'스쿼트',no:1,w:60,r:10,dn:0},{n:'핵 스쿼트',no:1,w:50,r:10,dn:0},{n:'벤치프레스',no:1,w:40,r:12,dn:0}],cardio:[]},{id:'w2',d:'2026-11-12',n:'',y:['웨이트'],g:[],b:['하체'],sets:[{n:'스쿼트',no:1,w:65,r:10,dn:0}],cardio:[]}];render();wForm()");pg.wait_for_timeout(150)
    names=lambda:pg.evaluate("[...document.querySelectorAll('#exq .chip')].map(x=>x.textContent)")
    print('부위 안 고름:',names())
    pg.click('[data-g=wy] [data-v=웨이트]');pg.click('[data-g=wb] [data-v=하체]');print('하체:',names())
    pg.click('[data-g=wb] [data-v=가슴]');print('하체+가슴:',names())
    pg.click('[data-g=wb] [data-v=하체]');print('가슴만:',names())
    pg.click('[data-g=wb] [data-v=가슴]');pg.click('[data-g=wb] [data-v=하체]');pg.click('#exq [data-n=스쿼트]')
    print('추가 후 부위:',pg.evaluate("gv('wb')"),'| 세트:',pg.evaluate("JSON.stringify(wd.ex[0].sets)"),'| 접힌 줄:',pg.inner_text('#wfold summary'))
    pg.screenshot(path=out+'p1.png');print('오류:',errs);b.close()
