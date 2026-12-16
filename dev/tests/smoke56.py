# 가입 동의 나누기 + 새 처리방침·약관 (v1.6.1)
import sys,json
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':400,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("me=null;authUI();window.__su=null;sb.auth.signUp=async o=>{window.__su=o;return{data:{session:null},error:null}}")
    pg.fill('#a_e','new@example.com');pg.fill('#a_p','abcdef')
    pg.click('[data-a=signup]');pg.wait_for_timeout(300)
    n=pg.evaluate("document.querySelectorAll('#auth [data-ck]').length");print('필수 항목 수:',n)
    pg.click('[data-a=signup]');pg.wait_for_timeout(300)
    print('동의 없이 가입 시도:',pg.evaluate("window.__su===null"))
    pg.click('#c_all');pg.wait_for_timeout(100)
    allck=pg.evaluate("[...document.querySelectorAll('#auth [data-ck]')].every(x=>x.checked)");print('전체 동의 후 모두 체크:',allck)
    pg.click('[data-cm=st]');pg.wait_for_timeout(100)
    op=pg.evaluate("!document.getElementById('cm_st').hidden");print('보기 펼침:',op)
    pg.click('#auth [data-ck=age]');pg.wait_for_timeout(100)
    print('하나 풀면 전체 동의 풀림:',not pg.evaluate("document.getElementById('c_all').checked"))
    pg.click('#auth [data-ck=age]');pg.click('[data-a=signup]');pg.wait_for_timeout(400)
    su=pg.evaluate("window.__su&&window.__su.options.data");print('가입 데이터:',json.dumps(su,ensure_ascii=False))
    priv=pg.evaluate("privBody()");tos=pg.evaluate("TOS_HTML()")
    bad=[]
    if n!=5: bad.append('필수 항목 5개 아님')
    if not allck or not op: bad.append('전체 동의/보기 안 됨')
    if not su or su.get('consent_ver')!=pg.evaluate('POLICY_VER') or not su.get('staff_consent'): bad.append('동의 기록 안 남음')
    for w in ['습니다','운영자','28일','만 14세','118']:
        if w not in priv: bad.append('처리방침에 '+w+' 없음')
    if '습니다' not in tos or '해요' in tos: bad.append('약관 문체')
    print('오류:',errs+bad);b.close()
