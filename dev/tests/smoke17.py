import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');
S.meals=[{id:'a',d:addDays(day,-1),t:'아침',n:'요거트볼',k:300,c:50,p:10,f:5,amt:'',ts:2,it:[{n:'계란',amt:'120g',k:170,c:1,p:14,f:12},{n:'내가만든쉐이크',amt:null,k:210,c:20,p:25,f:3}]},{id:'b',d:addDays(day,-2),t:'점심',n:'닭가슴살',k:165,c:0,p:31,f:3,amt:'100g',it:null,ts:1}];
location.hash='#meals';render();sheet('meal')""");pg.wait_for_timeout(250)
    print('최근:',pg.evaluate("[...document.querySelectorAll('#fquick .qc .chip')].map(x=>x.innerText)"))
    pg.click('#fquick .qc .chip >> text=계란');print('계란(DB 음식) ->',pg.evaluate("[$('#fq').value,$('#fg').value,$('#f_k').value,!$('#fqty').hidden]"))
    pg.click('#fquick .qc .chip >> text=내가만든쉐이크');print('직접입력 음식 ->',pg.evaluate("[$('#fq').value,$('#f_k').value,$('#f_p').value,$('#fqty').hidden]"))
    pg.click('#fquick .qc:has-text("계란") .qs');print('★ 후 즐겨찾기:',pg.evaluate("[...document.querySelectorAll('#fquick .qh')].map(x=>x.innerText)"),pg.evaluate("[...document.querySelectorAll('#fquick .qc .chip')].map(x=>x.innerText)"),'| 저장:',pg.evaluate("localStorage.getItem('fav_u1')").__len__()>5)
    pg.evaluate("closeS();sheet('meal')");pg.wait_for_timeout(200);print('다시 열면 즐겨찾기:',pg.evaluate("$('#fquick').innerText.replace(/\\n/g,' / ')"))
    pg.click('#fquick .qc:has-text("계란") .qs');print('★ 해제 후:',pg.evaluate("$('#fquick').innerText.replace(/\\n/g,' / ')"))
    # 저장 재시도
    pg.evaluate("""()=>{window.__calls=0;window.__mode='once';const of=sb.from.bind(sb);sb.from=t=>{const q=of(t);if(t==='meal_logs'){const oi=q.insert.bind(q);q.insert=r=>{window.__calls++;if(window.__mode==='always'||window.__calls===1)return{select:()=>({single:async()=>({data:null,error:{message:'TypeError: Failed to fetch'}})})};return oi(r)}}return q}}""")
    pg.evaluate("closeS();sheet('meal')");pg.wait_for_timeout(200);pg.fill('#fq','테스트음식');pg.fill('#f_k','100');pg.click('[data-a=msave]');pg.wait_for_timeout(2500)
    print('저장 시도 횟수(자동 재시도):',pg.evaluate("window.__calls"),'| 팝업 닫힘(성공):',pg.evaluate("$('#sh').hidden"),'| 저장된 식사:',pg.evaluate("S.meals.filter(m=>m.n==='테스트음식').length"))
    pg.evaluate("window.__calls=0;window.__mode='always'");pg.evaluate("sheet('meal')");pg.wait_for_timeout(200);pg.fill('#fq','실패음식');pg.fill('#f_k','50');pg.click('[data-a=msave]');pg.wait_for_timeout(2600)
    print('계속 실패: 팝업 유지',not pg.evaluate("$('#sh').hidden"),'| 입력값',pg.evaluate("[$('#fq').value,$('#f_k').value]"),'| 안내:',pg.evaluate("[...document.querySelectorAll('.toast')].map(t=>t.innerText).pop()"))
    print('오류:',errs);b.close()
