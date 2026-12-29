# 사용법: python3 tests/smoke67.py <주소>  (지난 회원권과 누적 PT 횟수 v1.13.0: 남은 횟수·차감에는 안 들어가는지)
import sys,os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,os.environ.get('PW_BROWSER','chromium')).launch();errs=[];bad=[]
    def ok(n,v):
        print('OK' if v else 'NG',n)
        if not v: bad.append(n)
    c=b.new_context(viewport={'width':390,'height':844},timezone_id='Asia/Seoul',device_scale_factor=2);pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.set_fixed_time('2026-12-29T12:00:00+09:00');pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""()=>{const a=document.querySelector('#auth');if(a)a.remove();document.body.classList.add('in');
      const P=(id,s,e,n,t)=>({id,paid_at:s,pt_count:n,mem_start:s,mem_end:e,note:t,use_first:false,past:true});
      window.PAST=[P('o1','2025-06-30','2026-04-07',36,'PT'),P('o2','2025-12-15','2026-02-20',24,'바챌 PT'),P('o3','2026-04-08','2026-11-11',48,'PT'),P('o4','2026-08-11','2026-10-02',24,'바챌 PT')];
      window.CUR=[['n1','2026-04-22',12,'양도'],['n2','2026-10-05',3,'바챌 서비스'],['n3','2026-11-26',60,'PT 연장'],['n4','2026-11-26',3,'PT 연장 서비스']].map(x=>({id:x[0],paid_at:x[1],pt_count:x[2],note:x[3],use_first:false,past:false}));
      me={id:'m1',p:{role:'member',display_name:'회원'}};viewAs=null;S.pt={total:78,mem_start:'2026-07-30',mem_end:'2027-06-18'};S.pay=[...PAST,...CUR];
      S.lessons=Array.from({length:7},(_,i)=>({id:'l'+i,kind:'PT',status:'scheduled',d:'2026-12-0'+(i+1),h:19,m:0}));location.hash='#home';render()}""")
    pg.wait_for_timeout(300);card=pg.locator('section.card',has=pg.locator('.ptsum'));T=lambda l:l.inner_text().replace('\n',' ')
    ok('누적은 등록 이력을 열기 전엔 안 보임',not card.locator('.ptsum').is_visible());card.locator('summary').first.click()
    ok('누적: '+T(card.locator('.ptsum')),T(card.locator('.ptsum'))=='지금까지 받은 PT 139회 (지난 회원권 132 + 지금 7)')
    ok('남은 횟수 그대로','71회' in T(card) and '총 78회 중 7회' in T(card))
    ok('사용 중 수업권 그대로 양도',T(card.locator('.pay.cur b').first)=='양도 · 12회' and '5회 남음' in T(card.locator('.pay.cur')))
    ok('지난 회원권 4개 접힘',card.locator('details details').count()==1 and not card.locator('details details').evaluate('e=>e.open'))
    card.locator('details details summary').click();r=[T(x) for x in card.locator('details details .pay').all()]
    ok('최근 것부터, 기간 표시: '+r[0],len(r)==4 and '2026.04.08 ~ 2026.11.11' in r[0] and 'PT · 48회' in r[0] and '2025.12.15' in r[3])
    ok('지난 회원권에는 우선 사용 버튼 없음',card.locator('[data-a=payfirst]').count()==0)
    if len(sys.argv)>2: card.screenshot(path=sys.argv[2]+'/open.png');card.locator('summary').first.click();card.screenshot(path=sys.argv[2]+'/closed.png')
    pg.evaluate("()=>{S.pay=CUR;render()}");ok('지난 회원권이 없으면 누적 줄도 없음',pg.locator('.ptsum').count()==0)
    pg.evaluate("""()=>{__rows.pt_payments=[...PAST,...CUR];me={id:'t1',p:{role:'trainer'}};SHOW_REG=true;me.members=[{id:'m1',display_name:'회원A',staff_consent:true}];DASH={today:baseDay(),hr:12,lessons:[],rows:[]};PTM={m1:{total:78,used:7,used1:0,start:'2026-07-30',end:'2027-06-18'}};dView='reg';rFil='all';renderDash()}""")
    pg.click('[data-a=regh]');pg.wait_for_timeout(400);h=pg.locator('#rhl')
    ok('관리 화면도 누적·지난 회원권·사용 중','139회' in T(h) and h.locator('details.fold').count()==1 and T(h.locator('.pay.cur b').first)=='양도 · 12회')
    pg.click('#rhl [data-a=payfirst][data-p=n3]');pg.wait_for_timeout(400)
    ok('우선 사용 바꿔도 지난 회원권 유지',T(h.locator('.pay.cur b').first)=='PT 연장 · 60회' and '139회' in T(h) and '지난 회원권' in T(h))
    b.close()
    print('오류:',errs+bad)
    sys.exit(1 if errs or bad else 0)
