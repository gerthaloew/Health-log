import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();ctx=b.new_context(viewport={'width':390,'height':900},accept_downloads=True);pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'김지아'}};viewAs=null;document.body.classList.add('in');
var m=monOf(baseDay()),pw=addDays(m,-7);
S.meals=[{id:1,d:m,t:'아침',n:'a',k:500},{id:2,d:m,t:'점심',n:'b',k:700},{id:3,d:pw,t:'아침',n:'a',k:1500},{id:4,d:addDays(pw,1),t:'점심',n:'b',k:1800},{id:5,d:addDays(pw,2),t:'저녁',n:'c',k:2400}];
S.workouts=[{id:1,d:m},{id:2,d:pw},{id:3,d:addDays(pw,2)}];S.body=[{id:1,d:pw,w:60.5},{id:2,d:addDays(pw,4),w:60.1}];S.sleep=[{id:1,d:pw,m:420},{id:2,d:addDays(pw,1),m:380}];
S.lessons=[{id:1,d:addDays(pw,1),h:10,m:0,kind:'PT',status:'scheduled'}];location.hash='#today';render()""");pg.wait_for_timeout(300)
    print('이번 주 카드:',pg.evaluate("document.querySelector('.wkc')?.innerText.replace(/\\s+/g,' ')"))
    pg.click('.wkc');pg.wait_for_timeout(300)
    print('시트:',pg.evaluate("$('#sp').innerText.replace(/\\s+/g,' ').slice(0,260)"))
    pg.click('[data-a=mwmv][data-v=\"-7\"]');pg.wait_for_timeout(300)
    print('이전 주:',pg.evaluate("$('#sp').innerText.replace(/\\s+/g,' ').slice(0,330)"))
    with pg.expect_download() as d:
        pg.click('[data-a=wrep]')
    dl=d.value;dl.save_as('/tmp/report.png');print('저장 파일명:',dl.suggested_filename)
    pg.screenshot(path='/tmp/mw_sheet.png',full_page=True)
    # 샘플/열람 전용에서도 카드는 보임
    print('오류:',errs)
    b.close()
