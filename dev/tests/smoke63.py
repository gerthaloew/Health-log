# 관리자 회원 관리 위쪽 버튼 줄이 좁은 화면에서 오른쪽으로 넘치지 않는지 (v1.10.1)
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch()
    errs=[];bad=[]
    for w in (320,375,390,430,768,1200):
        pg=b.new_page(viewport={'width':w,'height':800});pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(url);pg.wait_for_timeout(400)
        pg.evaluate("""()=>{__rows.app_errors=[];ERRS=[];BKA={ok:true,ran_at:new Date().toISOString(),rows:120};me={id:'u1',p:{role:'admin',display_name:'운영자'},members:[]};viewAs=null;DASH=null;_renderDashBase();renderDash()}""")
        pg.wait_for_timeout(300)
        r=pg.evaluate("""()=>{const ap=document.querySelector('.ap').getBoundingClientRect(),s=document.querySelector('.dtop span');
          const out=[...s.children].filter(c=>c.getBoundingClientRect().right>ap.right+0.5||c.getBoundingClientRect().left<ap.left-0.5).map(c=>c.innerText);
          return {txt:s.innerText.replace(/\\n/g,' '),out,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}}""")
        print(w,r)
        if r['out']: bad.append('%d 넘침:%s'%(w,r['out']))
        if r['sw']>r['cw']: bad.append('%d 가로 스크롤'%w)
        if w==390: pg.screenshot(path='/tmp/dtop390.png',clip={'x':0,'y':0,'width':390,'height':260})
        pg.close()
    print('오류:',errs+bad);b.close()
