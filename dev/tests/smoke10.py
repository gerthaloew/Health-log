import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');
S.meals=[{id:'a',d:day,t:'아침',n:'요거트볼',k:300,c:50,p:10,f:5,amt:'',it:[{n:'그릭요거트',amt:'100g',k:120,c:5,p:10,f:5},{n:'바나나',amt:'100g',k:90,c:23,p:1,f:0},{n:'블루베리',amt:'50g',k:90,c:22,p:1,f:0}]},{id:'b',d:day,t:'점심',n:'닭가슴살',k:165,c:0,p:31,f:3,amt:'100g',it:null}];location.hash='#meals';render()""");pg.wait_for_timeout(300)
    # 1) 복수 음식 수정
    pg.click('.gi[data-i=a]');pg.click('#sp [data-a=edit]');pg.wait_for_timeout(300)
    print('수정창 제목/담은 음식:',pg.evaluate("$('#sp h2').innerText"),'|',pg.evaluate("[...document.querySelectorAll('#mb .row b')].map(x=>x.innerText)"),'| 이름칸:',pg.evaluate("$('#f_mname').value"))
    pg.click('#mb [data-a=mrm][data-i=\"2\"]');pg.wait_for_timeout(100)   # 블루베리 빼기
    pg.fill('#fq','로메인');pg.wait_for_timeout(150);pg.click('#fres .chip');pg.click('[data-a=madd]')
    print('편집 후 목록:',pg.evaluate("[...document.querySelectorAll('#mb .row b')].map(x=>x.innerText)"),'| 이름칸 유지:',pg.evaluate("$('#f_mname').value"))
    pg.click('[data-a=upd][data-i=a]');pg.wait_for_timeout(500)
    print('저장 후:',pg.evaluate("(m=>[m.n,m.k,m.it.map(i=>i.n)])(S.meals.find(x=>x.id==='a'))"))
    # 2) 단일 음식 -> 음식 추가
    pg.click('.gi[data-i=b]');pg.click('#sp [data-a=edit]');pg.wait_for_timeout(300)
    print('단일 음식 목록:',pg.evaluate("[...document.querySelectorAll('#mb .row b')].map(x=>x.innerText)"))
    pg.fill('#fq','방울토마토');pg.fill('#f_k','30')   # 담기 안 누르고 바로 저장
    pg.fill('#f_mname','닭가슴살 도시락');pg.click('[data-a=upd][data-i=b]');pg.wait_for_timeout(500)
    print('단일->복수:',pg.evaluate("(m=>[m.n,m.k,m.it&&m.it.map(i=>i.n)])(S.meals.find(x=>x.id==='b'))"))
    # 3) 새 식사 기본 이름
    pg.evaluate("sheet('meal')");pg.wait_for_timeout(200)
    for q in ['요거트','바나나','방울토마토']:
        pg.fill('#fq',q);pg.wait_for_timeout(150);pg.click('#fres .chip');pg.click('[data-a=madd]')
    print('새 식사 이름칸(자동):',pg.evaluate("$('#f_mname').value"))
    pg.click('[data-a=msave]');pg.wait_for_timeout(500)
    print('저장 이름:',pg.evaluate("S.meals.filter(m=>m.id!=='a'&&m.id!=='b').map(m=>m.n)"))
    # 4) 음식 DB
    print('DB 방울토마토 개수:',pg.evaluate("FOODS.filter(x=>x.n==='방울토마토').length"),'| 로메인:',pg.evaluate("FOODS.filter(x=>x.n==='로메인').length"),'| 중복 이름:',pg.evaluate("(()=>{const c={};FOODS.forEach(x=>c[x.n]=(c[x.n]||0)+1);return Object.keys(c).filter(k=>c[k]>1)})()"))
    print('오류:',errs)
    b.close()
