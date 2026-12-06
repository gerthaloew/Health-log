import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');
S.meals=[{id:'a',d:day,t:'아침',n:'요거트볼',k:300,c:50,p:10,f:5,amt:'',it:null}];
S.body=[{id:'w1',d:addDays(baseDay(),-1),w:70,m:30,f:15}];S.sleep=[{d:addDays(baseDay(),-1),m:450,a:'23:00',b:'06:30'}];
S.cycle=[addDays(baseDay(),-3)];S.cid={[addDays(baseDay(),-3)]:'c1'};S.cinfo={[addDays(baseDay(),-3)]:{flow:'medium',pain:4,pk:true,e:null}};
S.lessons=[{id:'l1',d:baseDay(),h:10,m:0,kind:'PT',no:3,memo:'하체',own:true,status:'scheduled'}];S.pt={total:12,mem_end:'2027-06-18'};
location.hash='#meals';render()""");pg.wait_for_timeout(300)
    def show(name,hs):
        print(name,'| 제목:',pg.evaluate("$('#sp h2').innerText"),'| 입력칸:',pg.evaluate("document.querySelectorAll('#sp input:not([type=hidden]),#sp select').length"),'| 버튼:',pg.evaluate("[...document.querySelectorAll('#sp .sbrow button, #sp > button')].map(x=>x.innerText)"),'| 값:',pg.evaluate("[...document.querySelectorAll('#sp .row')].map(r=>r.innerText.replace(/\\n/g,'=')).slice(0,7)"))
    pg.click('.gi[data-i=a]');show('식사',0)
    pg.click('#sp .sbrow [data-a=edit]');print('  식사 수정 ->',pg.evaluate("$('#sp h2').innerText"));pg.evaluate("closeS()")
    pg.click('.gi[data-i=a]');pg.click('#sp [data-a=shut]');print('  식사 닫기 후 팝업 숨김:',pg.evaluate("$('#sh').hidden"))
    pg.evaluate("location.hash='#body';render()");pg.wait_for_timeout(200)
    pg.click('[data-a=bview]');show('체중',0);pg.click('#sp [data-a=bedit]');print('  체중 수정 ->',pg.evaluate("$('#sp h2').innerText"),'| 저장옆 닫기:',pg.evaluate("[...document.querySelectorAll('#sp button')].map(x=>x.innerText)"));pg.evaluate("closeS()")
    pg.click('[data-a=sview]');show('수면',0);pg.click('#sp [data-a=sleepset]');print('  수면 수정 ->',pg.evaluate("$('#sp h2').innerText"));pg.evaluate("closeS()")
    pg.click('[data-a=hist][data-k=body]') if pg.evaluate("!!document.querySelector('[data-a=hist][data-k=body]')") else print('  (더보기 없음: 기록 2개 이하)')
    pg.evaluate("sheet('goal')") if False else None
    pg.evaluate("location.hash='#workouts';render();location.hash='#body';render()");pg.wait_for_timeout(200)
    cv=pg.evaluate("!!document.querySelector('[data-a=cview]')");print('생리 행 있음:',cv)
    if cv:
        pg.click('[data-a=cview]');show('생리',0);pg.click('#sp [data-a=cedit]');print('  생리 수정 ->',pg.evaluate("$('#sp h2').innerText"));pg.evaluate("closeS()")
    pg.evaluate("location.hash='#schedule';render()");pg.wait_for_timeout(200)
    print('범례:',pg.evaluate("$('.lgd').innerText.replace(/\\n/g,' / ')"))
    pg.click('[data-a=lview]');show('수업',0);pg.click('#sp [data-a=ledit]');print('  수업 수정 ->',pg.evaluate("$('#sp h2').innerText"));pg.evaluate("closeS()")
    pg.evaluate("S.pt=null;render()");print('PT 미등록 범례:',pg.evaluate("$('.lgd').innerText.replace(/\\n/g,' / ')"))
    pg.evaluate("S.pt={total:null,mem_end:'2027-06-18'};render()");print('회원권만 범례:',pg.evaluate("$('.lgd').innerText.replace(/\\n/g,' / ')"))
    print('오류:',errs);b.close()
