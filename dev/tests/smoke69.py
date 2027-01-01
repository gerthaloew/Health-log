# 사용법: python3 tests/smoke69.py <주소> [스크린샷 폴더]  (달력 색·폭, 어두운 모드 글자 v1.14.1)
import sys,os
from playwright.sync_api import sync_playwright
LUM="""const L=c=>{const x=document.createElement('canvas').getContext('2d',{willReadFrequently:true});x.fillStyle=c;x.fillRect(0,0,1,1);const v=[...x.getImageData(0,0,1,1).data].slice(0,3).map(n=>{n/=255;return n<=.03928?n/12.92:((n+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]},
CR=(e)=>{const s=getComputedStyle(e),a=L(s.color),b=L(s.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};"""
with sync_playwright() as p:
    b=getattr(p,os.environ.get('PW_BROWSER','chromium')).launch();errs=[];bad=[]
    def ok(n,v):
        print('OK' if v else 'NG',n)
        if not v: bad.append(n)
    def page(w,scheme):
        pg=b.new_context(viewport={'width':w,'height':844},timezone_id='Asia/Seoul',color_scheme=scheme).new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(sys.argv[1]);pg.wait_for_timeout(400);return pg
    shot=lambda pg,n:len(sys.argv)>2 and pg.screenshot(path=sys.argv[2]+'/'+n+'.png',full_page=True)
    for w in (320,360,390):
        pg=page(w,'light')
        pg.evaluate("""async()=>{const a=document.querySelector('#auth');if(a)a.remove();document.body.classList.add('in');me={id:'u1',p:{role:'member',display_name:'회원',gender:'female',staff_consent:true}};viewAs=null;
          ['meal_logs','workout_logs','workout_sets','sleep_logs','body_logs','goals','ddays','lessons','pt_payments','pt_packages','user_routines','workout_cardio','workout_media','notifications','exercise_notes','trainer_notes'].forEach(t=>__rows[t]=[]);
          const t=baseDay();__rows.cycle_logs=[[20,16],[48,44]].map(([s,e],i)=>({id:i+1,user_id:'u1',start_date:addDays(t,-s),end_date:addDays(t,-e)}));
          await loadAll();location.hash='#body'}""");pg.wait_for_timeout(400)
        r=pg.evaluate("""()=>{const bg=c=>{const e=document.querySelector('.cc.'+c+':not(.sel)');return e?getComputedStyle(e).backgroundColor:'없음'},out=[];
          /* 이번 달에 없는 종류는 앞뒤 달에서 찾아요 */
          const seen={};const look=()=>['pr','og','fw'].forEach(c=>{const v=bg(c);if(v!=='없음')seen[c]=v});look();document.querySelector('[data-a=cprev2]').click();look();
          const g=document.querySelector('.cg').getBoundingClientRect(),last=Math.max(...[...document.querySelectorAll('.cg .cc')].map(e=>e.getBoundingClientRect().right));
          return{seen,over:Math.round(last-g.right),page:document.documentElement.scrollWidth-innerWidth}}""")
        if w==390: ok('생리·배란·가임기 날짜가 칠해짐 '+str(r['seen']),len(r['seen'])==3 and 'rgba(0, 0, 0, 0)' not in r['seen'].values() and len(set(r['seen'].values()))==3)
        ok('%dpx 달력이 카드 안에 들어옴 %s'%(w,(r['over'],r['page'])),r['over']<=0 and r['page']<=0);shot(pg,'cycle%d'%w)
    for w in (320,390):
        pg=page(w,'dark')
        pg.evaluate("""()=>{const a=document.querySelector('#auth');if(a)a.remove();me={id:'t1',p:{role:'trainer',display_name:'트'}};const t=baseDay();
          __rows.profiles=[{id:'m1',display_name:'회원A',gender:'female',staff_consent:true}];__rows.lessons=[{id:1,member_id:'m1',trainer_id:'t1',start_at:t+'T10:00:00+09:00',kind:'PT',session_no:5,status:'scheduled'}];
          ['workout_logs','trainer_notes','sleep_logs','user_routines','cycle_logs','goals','ddays','pt_payments','pt_packages','workout_sets','workout_cardio','workout_media','notifications'].forEach(t=>__rows[t]=[]);__rows.trainer_holidays=[{day:t.slice(0,8)+'15',note:''}];adminUI()}""");pg.wait_for_timeout(700)
        ok('%dpx 회원 관리가 넘치지 않음'%w,pg.evaluate("(()=>{const a=document.querySelector('.au');return a.scrollWidth-a.clientWidth})()")<=0);shot(pg,'dash%d'%w)
        pg.click('[data-a=dview][data-v=cal]');pg.wait_for_timeout(500)
        ok('어두운 모드 수업 상태 글자가 보임',pg.evaluate("()=>{"+LUM+"return CR(document.querySelector('.lst'))}")>4)
        ok('기록 버튼이 한 줄',pg.evaluate("document.querySelector('.lrow .cp').getBoundingClientRect().height")<34);shot(pg,'cal%d'%w)
        ok('어두운 모드 알림 숫자가 보임',pg.evaluate("()=>{"+LUM+"const e=document.createElement('button');e.className='gear nbon';document.body.append(e);return CR(e)}")>4)
    b.close();print('오류:',errs+bad);sys.exit(1 if errs or bad else 0)
