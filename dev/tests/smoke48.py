# 사용법: python3 tests/smoke48.py <주소>  (운동별 기록 보기: PT 기록과 개인 운동 합쳐 보기, F-08)
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':375,'height':760},has_touch=True,is_mobile=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:errs.append('prompt 사용됨'))
    pg.goto(url);pg.wait_for_timeout(400)
    E='MTS 랫 풀 다운'
    pg.evaluate("""E=>{var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');
    const W=(id,d,g,ws,c)=>({id,d,g,b:['등'],sets:ws.map((w,i)=>({n:E,no:i+1,w,r:10,dn:0,c:i?'':(c||'')}))});
    S.workouts=[W('a','2026-11-08',['개인 운동'],[25,25]),W('b','2026-11-12',['PT'],[27.5,27.5]),W('c','2026-11-29',['개인 운동'],[30,30,30]),
    W('d','2026-12-01',['PT'],[35,35,35,35],'팔꿈치를 옆구리로')];S.workouts[0].sets.unshift({n:E,no:0,w:50,r:5,dn:-1,c:''});xHist(E)}""",E)
    pg.wait_for_timeout(150)
    T=lambda q:pg.evaluate("q=>[...document.querySelectorAll(q)].map(x=>x.innerText.trim())",q)
    print('칩:',T('#xhp .xhf .chip'))
    print('이어서 하기:',pg.evaluate("($('#xhp .xcont')||{}).innerText||''").replace('\n',' / '))
    print('줄 표시:',T('#xhp .row .xtag'))
    print('그래프 점(빈 점 수):',pg.evaluate("document.querySelectorAll('#xhp .xchart circle[fill=\"var(--sf)\"]').length"),'/',pg.evaluate("document.querySelectorAll('#xhp .xchart circle').length"))
    pg.click('#xhp [data-a=xhf][data-v=pt]');pg.wait_for_timeout(100)
    print('PT만:',len(T('#xhp .row')),'줄 | 이어서 하기 숨김:',pg.evaluate("!$('#xhp .xcont')"),'| 선택:',T('#xhp .xhf .chip.on'))
    pg.click('#xhp [data-a=xhf][data-v=me]');pg.wait_for_timeout(100)
    print('개인만:',len(T('#xhp .row')),'줄 | 워밍업 무게(50kg) 안 셈:',pg.evaluate("!$('#xhp').innerText.includes('50kg')"))
    pg.evaluate("E=>{S.workouts.push({id:'e',d:'2026-12-05',g:['개인 운동'],b:['등'],sets:[{n:E,no:1,w:32.5,r:10,dn:0,c:''}]});xHist(E)}",E);pg.wait_for_timeout(100)
    print('PT 뒤 개인 운동:',pg.evaluate("($('#xhp .xcont')||{}).innerText||''").replace('\n',' / '))
    pg.screenshot(path='/tmp/smoke48.png',full_page=True)
    # PT 기록만 있으면 칩과 표시를 숨겨요
    pg.evaluate("E=>{S.workouts=S.workouts.filter(w=>w.g[0]==='PT');xHist(E)}",E);pg.wait_for_timeout(100)
    print('PT만 있을 때 칩:',len(T('#xhp .xhf .chip')),'| 표시:',len(T('#xhp .row .xtag')),'| 안내:',pg.evaluate("($('#xhp .xcont p')||{}).innerText||''"))
    ok=(T('#xhp .row .xtag')==[])
    print('오류:',errs if ok else errs+['PT만 있을 때 표시가 남아 있어요'])
    b.close()
