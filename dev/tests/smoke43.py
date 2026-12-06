# 사용법: python3 tests/smoke43.py <주소>  (운동 기록 임시저장: 쓰다 닫아도 다시 열면 복구, 저장하면 삭제)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':430,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""()=>{var au=document.querySelector('#auth');if(au)au.remove();document.body.classList.add('in');localStorage.clear();window.CALLS=[];
    var mk=t=>{var q={insert(){CALLS.push(t+'.insert');q.i=1;return q},update(){return q},delete(){return q},select(){return q},eq(){return q},single(){return q},order(){return q},range(){return q},then(res){res({data:q.i?{id:'n1',user_id:'m1',log_date:day}:[],error:null})}};return q};sb.from=mk;
    me={id:'t1',p:{role:'trainer'}};viewAs={id:'m1',name:'회원A',edit:true};S.workouts=[];S.meals=[];S.lessons=[];S.notes=[];day=baseDay();wForm()}""")
    pg.evaluate("""()=>{[...document.querySelectorAll('.chip')].find(x=>x.textContent.trim()==='웨이트').click();wd.ex=[{n:'스쿼트',sets:[{w:'60',r:'10'}]}];wd.main=['스쿼트'];document.querySelector('#f_nt').value='임시 메모';document.querySelector('#sp').dispatchEvent(new Event('input',{bubbles:true}))}""")
    pg.wait_for_timeout(800)
    print('임시저장 생성:',pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('wdraft')).length"))
    pg.evaluate("closeS();wd={main:[],ex:[],cd:[]};wForm()");pg.wait_for_timeout(200)
    print('닫고 다시 열기:',pg.evaluate("JSON.stringify({ex:wd.ex.map(e=>e.n),memo:document.querySelector('#f_nt').value,type:gv('wy')})"))
    pg.evaluate("""async()=>{document.querySelector('.save[data-a=save]').click();await new Promise(r=>setTimeout(r,600))}""")
    print('저장 후 임시저장 남음:',pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('wdraft')).length"),'| 서버 요청:',pg.evaluate("CALLS"),'| 오류:',errs)
