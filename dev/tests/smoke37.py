# 사용법: python3 tests/smoke37.py <주소>  (트레이너 화면: 회원별 생리 시기 작은 표시)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':430,'height':900},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();document.body.classList.add('in');me={id:'t1',p:{role:'trainer'}};viewAs=null")
    print('배지 계산:',pg.evaluate("""(()=>{const t=baseDay();return JSON.stringify(cycBadges([
      {user_id:'a',start_date:addDays(t,-30)},{user_id:'a',start_date:addDays(t,-2)},
      {user_id:'b',start_date:addDays(t,-56)},{user_id:'b',start_date:addDays(t,-28+5)},
      {user_id:'c',start_date:addDays(t,-3)},{user_id:'d',start_date:addDays(t,-10)}],
      [{id:'a',gender:'female'},{id:'b',gender:'female'},{id:'c',gender:'male'},{id:'d',gender:null}],t))})()"""))
    pg.evaluate("""(()=>{const t=baseDay();me.members=[{id:'a',display_name:'회원A',gender:'female',staff_consent:true},{id:'b',display_name:'회원B',gender:'female',staff_consent:true}];
      CYB={a:'생리 3일차',b:'PMS'};DASH={today:t,hr:12,week:[],lessons:[{d:t,h:10,m:0,kind:'PT',no:3,name:'회원A',id:'a',t:Date.now()}],rows:me.members.map(p=>({p,kc:0,goal:1735,ty:new Set(),wk:0,last:'',next:null,days:null,noMeal:true,stale:true}))};renderDash()})()""");pg.wait_for_timeout(300)
    print('대시보드 표시 개수:',pg.evaluate("document.querySelectorAll('.cyb').length"),'| 수업 일정 줄:',pg.evaluate("document.querySelector('.dl .cyb')?.innerText"))
    pg.locator('.dsc').first.scroll_into_view_if_needed();pg.locator('.dsc').first.screenshot(path='/tmp/claude-0/-home-claude/ec08bcda-e4be-5782-a64a-a9ccd7897c0c/scratchpad/cyb1.png');pg.locator('.dr').first.screenshot(path='/tmp/claude-0/-home-claude/ec08bcda-e4be-5782-a64a-a9ccd7897c0c/scratchpad/cyb3.png')
    print('오류:',errs)
    b.close()
