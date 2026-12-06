import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');
S.meals=[{id:'a',d:day,t:'아침',n:'요거트볼',k:300,c:50,p:10,f:5,amt:'',img:'data:image/gif;base64,R0lGODlhAQABAAAAACw=',it:[{n:'그릭요거트',amt:'100g',k:120,c:5,p:10,f:5},{n:'바나나',amt:'100g',k:90,c:23,p:1,f:0},{n:'블루베리',amt:'50g',k:90,c:22,p:1,f:0}]},{id:'b',d:day,t:'점심',n:'닭가슴살',k:165,c:0,p:31,f:3,amt:'100g',it:null}];
S.body=[1,2,3,4,5].map(i=>({id:'w'+i,d:addDays(baseDay(),-i*2),w:70-i*0.1,m:30,f:15}));S.sleep=[1,2,3,4,5,6,7,8,9].map(i=>({d:addDays(baseDay(),-i),m:420+i*5,a:'23:00',b:'07:00'}));
S.workouts=[{id:'x1',d:day,y:['웨이트'],g:['PT'],b:['하체'],n:'스쿼트',k:200,c:'상',sets:[]},{id:'x2',d:day,y:['웨이트'],g:['개인 운동'],b:['등'],n:'랫풀다운',k:150,c:'하',sets:[]}];
S.lessons=[{id:'l1',d:baseDay(),h:10,m:0,kind:'PT',no:3,memo:'',own:true,status:'scheduled'},{id:'l2',d:baseDay(),h:19,m:0,kind:'요가',no:null,memo:'',own:true,status:'scheduled'},{id:'l3',d:baseDay(),h:20,m:0,kind:'필라테스',no:null,memo:'',own:true,status:'scheduled'}];
location.hash='#meals';render()""");pg.wait_for_timeout(300)
    # 1 신규 입력창
    pg.evaluate("sheet('meal')");pg.wait_for_timeout(200)
    print('1) 라벨 순서:',pg.evaluate("[...document.querySelectorAll('#sp > label, #sp > .chips, #sp > h2')].map(e=>e.innerText.split('\\n')[0].slice(0,14))"),'| #f_n type:',pg.evaluate("$('#f_n').type"))
    pg.fill('#fq','제육');pg.wait_for_timeout(150);pg.click('#fres .chip');print('   고른 뒤 이름칸:',pg.evaluate("[$('#fq').value,$('#f_n').value,!$('#fqty').hidden]"))
    pg.fill('#fq','내가만든음식');print('   직접 입력:',pg.evaluate("[$('#f_n').value,$('#fqty').hidden]"));pg.fill('#f_k','200');pg.click('[data-a=madd]');print('   담김:',pg.evaluate("mb.map(x=>x.n+x.k)"))
    pg.evaluate("closeS()")
    # 4 타일
    print('4) 타일:',pg.evaluate("[...document.querySelectorAll('.gi .gt')].map(e=>e.innerText.replace(/\\n/g,' | '))"))
    # 2 확인 팝업
    pg.click('.gi[data-i=a]');pg.wait_for_timeout(200)
    print('2) 팝업 구조:',pg.evaluate("[...document.querySelectorAll('#sp .mi > *')].map(e=>e.tagName+'.'+(e.className||''))"),'| 제목:',pg.evaluate("$('#sp h2').innerText"))
    print('3) 구성 줄:',pg.evaluate("[...document.querySelectorAll('#sp .mi .row small')].map(e=>e.innerText)"))
    print('   수정창인가(아니어야):',pg.evaluate("!!$('#mb')"))
    pg.click('#sp [data-a=edit]');pg.wait_for_timeout(250)
    print('   수정하기 후:',pg.evaluate("$('#sp h2').innerText"),'| 사진 맨위:',pg.evaluate("$('#sp').children[1].tagName"),'| 사진칸 수:',pg.evaluate("document.querySelectorAll('#f_img').length"),'| 담긴:',pg.evaluate("[...document.querySelectorAll('#mb .row b')].map(x=>x.innerText)"))
    pg.evaluate("closeS()");pg.evaluate("detail('meal','아침')");pg.wait_for_timeout(150)
    print('   끼니 상세:',pg.evaluate("$('#sp').innerText.replace(/\\n+/g,' / ').slice(0,260)"))
    pg.evaluate("closeS()")
    # 5 신체
    pg.evaluate("location.hash='#body';render()");pg.wait_for_timeout(200)
    print('5) 체중 행:',pg.evaluate("document.querySelectorAll('[data-a=bedit]').length"),'| 수면 행:',pg.evaluate("[...document.querySelectorAll('section.card')].filter(s=>s.innerText.includes('수면'))[0].querySelectorAll('.row').length"),'| 더보기:',pg.evaluate("[...document.querySelectorAll('[data-a=hist]')].map(x=>x.innerText)"))
    pg.click('[data-a=hist][data-k=body]');pg.wait_for_timeout(150)
    print('   체중 7일:',pg.evaluate("document.querySelectorAll('#sp [data-a=bedit]').length"),pg.evaluate("$('#sp .calc').innerText"))
    pg.click('[data-a=hrng][data-v="all"]');print('   체중 전체:',pg.evaluate("document.querySelectorAll('#sp [data-a=bedit]').length"))
    pg.evaluate("closeS()");pg.click('[data-a=hist][data-k=sleep]');print('   수면 7일:',pg.evaluate("document.querySelectorAll('#sp .row').length"),pg.evaluate("$('#sp .calc').innerText"));pg.click('[data-a=hrng][data-v="30"]');print('   수면 30일:',pg.evaluate("document.querySelectorAll('#sp .row').length"))
    pg.evaluate("closeS()")
    # 6 운동 검색
    pg.evaluate("location.hash='#workouts';render()");pg.wait_for_timeout(200)
    print('6) 칩 수:',pg.evaluate("document.querySelectorAll('#wsb .chip').length"))
    for q in ['하체','하체 상','등 하','컨디션 상','스쿼트','하']:
        pg.fill('#wq',q);pg.wait_for_timeout(120);print('  ',q,'->',pg.evaluate("$('#wres').innerText.replace(/\\n+/g,' / ')"))
    # 7 스케줄
    pg.evaluate("location.hash='#schedule';render()");pg.wait_for_timeout(200)
    print('7) 점 색:',pg.evaluate("[...document.querySelectorAll('.cc.td .dots i')].map(i=>i.getAttribute('style'))"),'| 범례:',pg.evaluate("$('.lgd').innerText"),'| 행 점:',pg.evaluate("[...document.querySelectorAll('.ld')].map(i=>i.getAttribute('style'))"))
    pg.screenshot(path='/home/claude/work/s7.png')
    print('오류:',errs);b.close()
