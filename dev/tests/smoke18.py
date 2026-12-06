import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();ctx=b.new_context(viewport={'width':390,'height':900});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    print('첫 실행 기본 테마:',pg.evaluate("[document.documentElement.dataset.theme||'(없음=화이트핑크)',theme()]"))
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');location.hash='#today';render();acctSheet()");pg.wait_for_timeout(250)
    print('설정 칩:',pg.evaluate("[...document.querySelectorAll('#thm .chip')].map(x=>x.innerText+(x.classList.contains('on')?' [선택]':''))"))
    pg.click('#thm [data-v=mono]');print('모노 선택 후:',pg.evaluate("[document.documentElement.dataset.theme,localStorage.getItem('theme'),getComputedStyle(document.documentElement).getPropertyValue('--pine').trim(),document.querySelector('meta[name=theme-color]').content]"))
    pg.reload();pg.wait_for_timeout(400);print('새로고침 후 유지:',pg.evaluate("document.documentElement.dataset.theme"))
    pg.evaluate("applyTheme('white')");print('화이트핑크로 복귀:',pg.evaluate("[document.documentElement.dataset.theme||'(없음)',localStorage.getItem('theme')]"))
    # 사진 주소 갱신 함수
    pg.evaluate("""S.meals=[{id:'a',d:day,t:'아침',n:'x',k:1,c:1,p:1,f:1,path:'u1/a.jpg',img:'old'}];sb.storage.from=()=>({createSignedUrls:async ps=>({data:ps.map(x=>({path:x,signedUrl:'new-'+x}))})})""")
    print('사진 주소 갱신:',pg.evaluate("signPhotos(['u1/a.jpg']).then(n=>[n,S.meals[0].img])"))
    print('오류:',errs);b.close()
