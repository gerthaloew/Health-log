# 맨 위 시계 줄 뒤 바탕색 띠 (v1.8.1, v1.8.2: 높이 1.4배): 시트(.sh)보다 아래, 탭보다 위, 바탕색과 같은 색
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("document.querySelectorAll('#auth').forEach(x=>x.remove())")
    r=pg.evaluate("""()=>{const s=getComputedStyle(document.body,'::before'),bg=getComputedStyle(document.body).backgroundColor;return [s.position,s.zIndex,(s.backgroundImage.match(/rgb[(][^)]*[)]/)||[''])[0],bg]}""")
    print('띠:',r)
    pad=pg.evaluate("getComputedStyle(document.documentElement).paddingTop");print('위 여백(안전 영역 없음):',pad)
    # 아이폰처럼 안전 영역 62px을 흉내 내서 띠 높이·내용 시작 위치 확인
    css=open(__import__('os').path.join(__import__('os').path.dirname(url[7:]),'css','style.css'),encoding='utf-8').read().replace('env(safe-area-inset-top,0px)','62px').replace('env(safe-area-inset-top)','62px')
    pg.evaluate("document.querySelectorAll('link[rel=stylesheet][href*=style]').forEach(l=>l.remove())");pg.add_style_tag(content=css)
    pg.wait_for_timeout(100)
    h=pg.evaluate("getComputedStyle(document.body,'::before').height");pad2=pg.evaluate("getComputedStyle(document.documentElement).paddingTop");print('62px일 때 띠:',h,'위 여백:',pad2)
    bad=[]
    if r[0]!='fixed' or r[1]!='19' or r[2]!=r[3]: bad.append('띠 설정')
    if pad!='0px': bad.append('안전 영역 없는데 여백')
    if abs(float(h[:-2])-86.8)>0.5 or abs(float(pad2[:-2])-78.8)>0.5: bad.append('62px 계산')
    print('오류:',errs+bad);b.close()
