# 사용법: python3 tests/smoke42.py <주소>  (트레이너가 회원 운동일지를 대신 기록·저장할 때 서버로 요청이 가는지)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':430,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    r=pg.evaluate("""async()=>{var au=document.querySelector('#auth');if(au)au.remove();document.body.classList.add('in');
    window.CALLS=[];var mk=t=>{var q={_t:t,_op:null,insert(o){CALLS.push(t+'.insert');q._op='i';return q},update(){CALLS.push(t+'.update');return q},delete(){CALLS.push(t+'.delete');return q},select(){return q},eq(){return q},single(){return q},order(){return q},range(){return q},in(){return q},then(res){res({data:q._op==='i'?{id:'new1'}:[],error:null})}};return q};
    sb.from=mk;
    me={id:'t1',p:{role:'trainer'}};viewAs={id:'m1',name:'회원A',edit:true};S.workouts=[];S.meals=[];S.lessons=[];S.notes=[];day=baseDay();
    wForm();await new Promise(r=>setTimeout(r,200));
    var out={form:!!document.querySelector('#f_nt')};
    var chips=[...document.querySelectorAll('[data-a]')].map(x=>x.dataset.a).filter(a=>/wy|wg|chip|save/.test(a));
    out.chipsActions=[...new Set(chips)].join(',');
    return out}""")
    print(r)
    # 운동 종류 선택 후 저장
    pg.evaluate("""()=>{var c=[...document.querySelectorAll('.chip')].find(x=>x.textContent.trim()==='웨이트');c&&c.click()}""")
    pg.evaluate("""()=>{wd.ex=[{n:'스쿼트',sets:[{w:'60',r:'10'}]}];wd.main=['스쿼트']}""")
    pg.evaluate("""async()=>{var s=document.querySelector('.save[data-a=save]');s&&s.click();await new Promise(r=>setTimeout(r,500))}""")
    print('서버 요청:',pg.evaluate("CALLS"),'| 토스트:',pg.evaluate("(document.querySelector('.toast')||{}).textContent"),'| 오류:',errs)
