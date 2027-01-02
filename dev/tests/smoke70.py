# 사용법: python3 tests/smoke70.py <주소>  (첫 로딩 화면 v1.15.0)
import sys,os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,os.environ.get('PW_BROWSER','chromium')).launch();errs=[];bad=[]
    def ok(n,v):
        print('OK' if v else 'NG',n)
        if not v: bad.append(n)
    for w,h in ((320,568),(1180,820)):
        # 앱 코드를 막아서 로딩 화면에 멈춘 상태를 만들어요
        pg=b.new_page(viewport={'width':w,'height':h});pg.route('**/js/99-boot.js*',lambda r:r.abort());pg.goto(sys.argv[1]);pg.wait_for_timeout(300)
        r=pg.evaluate("""()=>{const s=document.querySelector('#auth .spl'),g=s.querySelector('div').getBoundingClientRect(),b=s.getBoundingClientRect();
          return{full:b.width===innerWidth&&b.height===innerHeight,mid:Math.abs(g.left+g.width/2-innerWidth/2)<1,fit:g.top>0&&g.width>150&&g.bottom<innerHeight,top:document.elementFromPoint(5,5)===s,txt:s.textContent,move:document.getAnimations().filter(a=>s.contains(a.effect.target)&&a.playState==='running').length,hide:s.querySelector('p').getBoundingClientRect().width<=1}}""")
        ok('%dpx 별 그림이 화면 가득 가운데에 보임 %s'%(w,r),r['full'] and r['mid'] and r['fit'] and r['top'] and '불러오는 중' in r['txt'] and r['hide'] and r['move']==6)
    pg=b.new_page(reduced_motion='reduce');pg.route('**/js/99-boot.js*',lambda r:r.abort());pg.goto(sys.argv[1]);pg.wait_for_timeout(200)
    ok('움직임 줄이기를 켠 기기에서는 멈춰 있음',pg.evaluate("document.getAnimations().length")==0)
    # 로그인 화면이 로딩 화면을 대신해요
    pg=b.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    ok('로그인 화면으로 바뀌면 로딩 화면이 없어짐',pg.evaluate("authUI(),!document.querySelector('.spl')&&!!document.querySelector('#auth [data-a=login]')"))
    # 오래 걸리면 안내와 다시 시도 버튼으로 바뀌어요
    pg=b.new_page();pg.clock.install();pg.route('**/js/99-boot.js*',lambda r:r.fulfill(body=open(os.path.dirname(os.path.abspath(__file__))+'/../site/js/99-boot.js',encoding='utf-8').read().replace('render();','',1),content_type='text/javascript'));pg.goto(sys.argv[1]);pg.clock.run_for(10500)
    ok('10초 넘으면 다시 시도 안내로 바뀜',pg.evaluate("!document.querySelector('.spl')&&/다시 시도/.test(document.querySelector('#auth').textContent)"))
    b.close();print('오류:',errs+bad);sys.exit(1 if errs or bad else 0)
