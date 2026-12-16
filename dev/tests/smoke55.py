# 자동 백업 상태 표시 (관리자 화면 백업 버튼)
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':1100,'height':800})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    def show(rows):
        pg.evaluate("""rows=>{__rows.backup_runs=rows;BKA=undefined;document.querySelectorAll('#auth').forEach(x=>x.remove());me={id:'u1',p:{role:'admin',display_name:'t'},members:[]};viewAs=null;document.body.classList.add('in');document.querySelectorAll('.dtop span').length||document.body.insertAdjacentHTML('beforeend','<div class=dtop><span></span></div>');renderDash()}""",rows)
        pg.wait_for_timeout(300)
        return pg.evaluate("document.querySelector('[data-a=bkup]').innerText")
    now=pg.evaluate("new Date().toISOString()");old=pg.evaluate("new Date(Date.now()-50*3600e3).toISOString()")
    a=show([{'ran_at':now,'ok':True,'rows':3382}]);print('정상:',a)
    c=show([{'ran_at':old,'ok':True,'rows':3382}]);print('이틀 전:',c)
    d=show([{'ran_at':now,'ok':False,'rows':0}]);print('실패:',d)
    e=show([]);print('기록 없음:',e)
    bad=[]
    if '자동 ✓' not in a: bad.append('정상 표시 안 됨')
    if '자동 백업 안 됨' not in c or '자동 백업 안 됨' not in d: bad.append('실패 표시 안 됨')
    if '백업 받기' not in e: bad.append('기록 없을 때 예전 버튼 아님')
    print('오류:',errs+bad);b.close()
