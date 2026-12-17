# 맨 위 시계 줄 뒤 바탕색 띠 (v1.8.1): 시트(.sh)보다 아래, 탭보다 위, 바탕색과 같은 색
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("document.querySelectorAll('#auth').forEach(x=>x.remove())")
    r=pg.evaluate("""()=>{const s=getComputedStyle(document.body,'::before'),bg=getComputedStyle(document.body).backgroundColor;return [s.position,s.zIndex,s.backgroundColor,bg]}""")
    print('띠:',r)
    bad=[]
    if r[0]!='fixed' or r[1]!='19' or r[2]!=r[3]: bad.append('띠 설정')
    print('오류:',errs+bad);b.close()
