import sys,base64,os
from playwright.sync_api import sync_playwright
png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')
os.makedirs('/tmp/mxt',exist_ok=True);open('/tmp/mxt/a.png','wb').write(png);open('/tmp/mxt/big.mp4','wb').write(b'0'*(31*1024*1024))
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)+(getattr(e,'stack','') or '')[:300]))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');sb.storage.from=()=>({upload:async()=>({error:null}),remove:async()=>({}),createSignedUrls:async ps=>({data:ps.map(p=>({path:p,signedUrl:'data:image/gif;base64,R0lGODlhAQABAAAAACw='}))})});S.workouts=[{id:'w1',d:day,n:'',y:['웨이트'],g:[],b:['하체'],k:300,media:[],sets:[{n:'스쿼트',no:1,w:60,r:10,dn:0}],cardio:[]}];render();wdetail('w1')");pg.wait_for_timeout(200)
    print('추가 버튼 수(종목1+기타1):',pg.locator('.mxadd').count())
    pg.locator('.exc .mxadd').click() if False else None
    with pg.expect_file_chooser() as fc: pg.locator('.exc .mxadd').click()
    fc.value.set_files('/tmp/mxt/a.png');pg.wait_for_timeout(900)
    print('사진 올린 뒤 종목 카드 썸네일:',pg.locator('.exc .mth:not(.mxadd)').count(),'| 저장 호출:',pg.evaluate("__ins.workout_media||0"),'| 행:',pg.evaluate("JSON.stringify(__last.workout_media)"))
    with pg.expect_file_chooser() as fc: pg.locator('.exc .mxadd').click()
    fc.value.set_files('/tmp/mxt/big.mp4');pg.wait_for_timeout(500)
    print('31MB 영상 거절(썸네일 그대로 1):',pg.locator('.exc .mth:not(.mxadd)').count(),'| 안내:',pg.evaluate("[...document.querySelectorAll('.toast')].map(t=>t.textContent).join('|')"))
    pg.locator('.exc .mth:not(.mxadd)').first.click();pg.wait_for_timeout(150)
    print('크게 보기 열림:',pg.locator('#mxl img').count())
    pg.click('[data-a=mxdel]');print('첫 탭 문구:',pg.inner_text('[data-a=mxdel]'));pg.click('[data-a=mxdel]');pg.wait_for_timeout(400)
    print('삭제 후 썸네일:',pg.locator('.exc .mth:not(.mxadd)').count(),'| 크게보기 닫힘:',pg.locator('#mxl').count()==0)
    pg.evaluate("viewAs={id:'m1',edit:false};wdetail('w1')");pg.wait_for_timeout(100)
    print('읽기 전용에서 추가 버튼:',pg.locator('.mxadd').count())
    print('오류:',errs);b.close()
