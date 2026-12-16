# 앱을 열면 아이콘 숫자 배지를 지우는지 (v1.7.2)
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("window.__bc=0;navigator.clearAppBadge=()=>{window.__bc++;return Promise.resolve()}")
    pg.goto(url);pg.wait_for_timeout(500)
    n=pg.evaluate("window.__bc");print('열 때 지움:',n)
    bad=[] if n>=1 else ['배지 안 지움']
    print('오류:',errs+bad);b.close()
