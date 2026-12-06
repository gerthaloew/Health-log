# 사용법: python3 tests/smoke44.py <주소>  (운동별 큐잉 기록: 입력·저장 행·불러오기·상세 표시)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':430,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""()=>{var au=document.querySelector('#auth');if(au)au.remove();document.body.classList.add('in');localStorage.clear();me={id:'u1',p:{role:'member'}};viewAs=null;S.workouts=[];day=baseDay();wForm();
    [...document.querySelectorAll('.chip')].find(x=>x.textContent.trim()==='웨이트').click();wd.ex=[{n:'스쿼트',sets:[{w:'60',r:'10'}]},{n:'레그컬',sets:[{w:'30',r:'12'}]}];drawSets()}""")
    print('큐잉 버튼 수:',pg.evaluate("document.querySelectorAll('[data-a=addcue]').length"))
    pg.evaluate("document.querySelector('[data-a=addcue]').click()")
    print('클릭 후 시트 열림:',pg.evaluate("!document.querySelector('#sh').hidden"),'| 입력칸:',pg.evaluate("document.querySelectorAll('[data-cue]').length"))
    pg.fill('[data-cue="0"]','팔꿈치 고정, 천천히')
    print('저장 행:',pg.evaluate("JSON.stringify(setRows('w1',wd.ex.map(e=>({n:e.n,cue:(e.cue||'').trim(),sets:e.sets}))).map(r=>[r.exercise,r.set_no,r.note]))"))
    print('불러오기:',pg.evaluate("JSON.stringify(wGroup({sets:[{n:'스쿼트',no:1,w:60,r:10,dn:0,c:'팔꿈치 고정'},{n:'스쿼트',no:2,w:60,r:10,dn:0,c:''}]}).map(g=>[g.n,g.cue,g.sets.length]))"))
    pg.evaluate("""()=>{S.workouts=[{id:'a',d:baseDay(),y:['웨이트'],g:[],b:[],n:'',k:0,notes:'',sets:[{n:'스쿼트',no:1,w:60,r:10,dn:0,c:'팔꿈치 고정'}],cardio:[],media:[]}];wdetail('a')}""")
    pg.evaluate("S.workouts=[{id:'e1',d:baseDay(),y:['웨이트'],g:[],b:[],n:'',k:0,notes:'',sets:[{n:'스쿼트',no:1,w:60,r:10,dn:0,c:''}],cardio:[],media:[],ts:1}];wForm(S.workouts[0])")
    pg.evaluate("document.querySelector('[data-a=addcue]').click()");pg.fill('[data-cue="0"]','수정 큐잉')
    pg.evaluate("document.querySelector('[data-a=uwork]').click()");pg.wait_for_timeout(600)
    print('수정 저장 직후 메모리:',pg.evaluate("JSON.stringify(S.workouts[0].sets.map(s=>s.c))"))
    pg.evaluate("wdetail('e1')")
    print('상세 표시:',pg.evaluate("(document.querySelector('.cuen')||{}).textContent"),'| 오류:',errs)
