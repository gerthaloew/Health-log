import sys
from playwright.sync_api import sync_playwright
H=open('/mnt/user-data/outputs/health-app/index.html',encoding='utf-8').read()
FAKE="window.supabase={createClient:()=>({auth:{onAuthStateChange:()=>{},getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}})},from:()=>({select:()=>({})})})}"
def run(name,handler):
    with sync_playwright() as p:
        b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:80]))
        pg.route('**/*',handler);pg.route('http://x.test/',lambda r:r.fulfill(body=H,content_type='text/html'))
        pg.goto('http://x.test/');pg.wait_for_timeout(int(sys.argv[1]) if len(sys.argv)>1 else 4000)
        t=pg.evaluate("(document.querySelector('#auth')||{}).innerText||''")
        print(name,'| 화면 글자:',t.replace('\n',' / ')[:90],'| supabase 있음:',pg.evaluate("!!window.supabase"),'|',errs[:2]);b.close()
def ok_second(r):
    u=r.request.url
    if 'jsdelivr' in u:return r.abort()
    if 'unpkg' in u:return r.fulfill(body=FAKE,content_type='application/javascript')
    return r.continue_()
def all_fail(r):
    u=r.request.url
    if u.startswith('http://x.test'):return r.fallback()
    if 'jsdelivr' in u or 'unpkg' in u:return r.abort()
    return r.continue_()
run('첫 주소 막힘 -> 둘째 주소로 성공',ok_second)
run('모든 주소 막힘 -> 안내 문구',all_fail)
