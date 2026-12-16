# 관리자 오류 버튼과 오류 목록 (v1.7.0)
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':1000,'height':800})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    def dash(role,rows):
        pg.evaluate("""([r,rows])=>{__rows.app_errors=rows;ERRS=null;BKA=null;document.querySelectorAll('#auth').forEach(x=>x.remove());me={id:'u1',p:{role:r,display_name:'t'},members:[]};viewAs=null;document.body.classList.add('in');document.querySelectorAll('.dtop span').length||document.body.insertAdjacentHTML('beforeend','<div class=dtop><span></span></div>');renderDash()}""",[role,rows])
        pg.wait_for_timeout(300)
    now=pg.evaluate("new Date().toISOString()")
    rows=[{'created_at':now,'version':'1.7.0','kind':'error','message':"Cannot read properties of undefined (reading 'sets')",'page':'# workouts','device':'Mozilla/5.0 (iPhone) Safari'},
          {'created_at':now,'version':'1.7.0','kind':'error','message':"Cannot read properties of undefined (reading 'sets')",'page':'# workouts','device':'Mozilla/5.0 (iPhone) Safari'},
          {'created_at':now,'version':'1.6.1','kind':'promise','message':'Failed to fetch','page':'# meals','device':'Mozilla/5.0 (Linux; Android 14) Chrome/120'}]
    pg.evaluate("localStorage.removeItem('err_seen')")
    dash('trainer',rows);tr=pg.evaluate("document.querySelectorAll('[data-a=errbox]').length");print('트레이너 오류 버튼:',tr)
    dash('admin',rows);lab=pg.evaluate("document.querySelector('[data-a=errbox]').innerText");print('관리자 버튼:',lab)
    pg.evaluate("document.querySelector('[data-a=errbox]').click()");pg.wait_for_timeout(200)
    n=pg.evaluate("document.querySelectorAll('#sp .erw').length");txt=pg.evaluate("document.querySelector('#sp .erw').innerText");print('묶음 수:',n,'|',txt.replace('\n',' / '))
    pg.evaluate("document.querySelector('[data-a=errseen]').click()");pg.wait_for_timeout(200)
    lab2=pg.evaluate("document.querySelector('[data-a=errbox]').innerText");print('확인 후:',lab2)
    dash('admin',[]);pg.evaluate("document.querySelector('[data-a=errbox]').click()");pg.wait_for_timeout(200);empty=pg.evaluate("document.querySelector('#sp').innerText");print('없을 때:','오류가 없어요' in empty)
    bad=[]
    if tr!=0: bad.append('트레이너에게 보임')
    if lab!='오류 3' or lab2!='오류 0': bad.append('숫자 틀림')
    if n!=2 or '2번' not in txt or 'iPhone · Safari' not in txt: bad.append('묶기 틀림')
    print('오류:',errs+bad);b.close()
