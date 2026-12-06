import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();ctx=b.new_context(accept_downloads=True,viewport={'width':1100,'height':800});pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    for role in ['admin','trainer','member']:
        pg.evaluate("localStorage.removeItem('bk_last')")
        pg.evaluate("""r=>{var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:r,display_name:'t'},members:[]};viewAs=null;document.body.classList.add('in');if(r==='member'){render()}else{try{renderDash()}catch(e){}}}""",role)
        pg.wait_for_timeout(300)
        print(role,'버튼 수:',pg.evaluate("document.querySelectorAll('[data-a=bkup]').length"))
    pg.evaluate("document.querySelectorAll('#auth').forEach(x=>x.remove());me.p.role='admin';document.querySelectorAll('.dtop span').length||document.body.insertAdjacentHTML('beforeend','<div class=dtop><span></span></div>');renderDash()")
    print('admin 라벨:',pg.evaluate("document.querySelector('[data-a=bkup]')&&document.querySelector('[data-a=bkup]').innerText"))
    pg.add_style_tag(content='#auth{display:none!important}')
    with pg.expect_download() as d: pg.click('[data-a=bkup]')
    dl=d.value;path=dl.path();import json;j=json.load(open(path,encoding='utf-8'))
    print('파일명:',dl.suggested_filename,'| 표 수:',len(j['tables']),'| 건수:',{k:v for k,v in j['counts'].items() if v},'| 오류:',j['errors'])
    pg.wait_for_timeout(500)
    print('백업 후 라벨:',pg.evaluate("document.querySelector('[data-a=bkup]').innerText"),'| bk_last:',pg.evaluate("localStorage.getItem('bk_last')"))
    pg.evaluate("localStorage.setItem('bk_last',addDays(baseDay(),-3));renderDash()")
    print('3일 후 라벨:',pg.evaluate("document.querySelector('[data-a=bkup]').innerText"))
    print('오류:',errs);b.close()
