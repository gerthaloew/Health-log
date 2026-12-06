# 사용법: python3 tests/smoke39.py  (새 버전 알림: 서버 버전이 다르면 버튼이 뜨고, 같으면 안 떠요)
from playwright.sync_api import sync_playwright
import re
html=open('/home/claude/work/bundle.html',encoding='utf-8').read()
mock=open('/home/claude/work/tests/mock.html',encoding='utf-8').read()
cdn=re.search(r'<script src="https://cdn[^"]*supabase[^"]*"></script>',html)
html=html.replace('<!--SBMOCK-->',mock) if not cdn else html.replace(cdn.group(0),mock)
def run(server_ver):
    with sync_playwright() as p:
        b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        srv=re.sub(r'name="build" content="[^"]+"','name="build" content="'+server_ver+'"',html)
        pg.route('https://x.test/**',lambda r:r.fulfill(status=200,content_type='text/html',body=srv if 'chk=' in r.request.url else html))
        pg.goto('https://x.test/index.html');pg.wait_for_timeout(3500)
        print(server_ver,'버튼:',pg.evaluate("!!document.querySelector('#upd')"),'오류:',[e for e in errs if 'FOODS' not in e][:2])
run('zzzzzzzzzz')
run(re.search(r'name="build" content="([^"]+)"',html).group(1))
