# 사용법: python3 tests/smoke49.py <주소>  (수업권별 차감: 우선 사용 · 사용 중 · 사용완료)
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':375,'height':800},has_touch=True,is_mobile=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("""__rows.pt_payments=[{id:'p3',paid_at:'2026-11-26',pt_count:60,note:'결제 60',mem_end:'2027-06-18',use_first:false},{id:'p2',paid_at:'2026-10-05',pt_count:3,note:'바챌 서비스',use_first:false},{id:'p1',paid_at:'2026-04-22',pt_count:12,note:'양도',use_first:false}];
    var au=document.querySelector('#auth');if(au)au.remove();document.body.classList.add('in');me={id:'t1',p:{role:'trainer'}};viewAs=null;SHOW_REG=true;me.members=[{id:'m1',display_name:'회원A',staff_consent:true}];DASH={today:baseDay(),hr:12,lessons:[],rows:[]};PTM={m1:{total:75,used:14,used1:0,start:'2026-07-30',end:'2027-06-18'}};dView='reg';rFil='all';renderDash()""");pg.wait_for_timeout(200)
    pg.click('[data-a=regh]');pg.wait_for_timeout(400)
    t=pg.evaluate("$('#rhl').innerText.replace(/\\n/g,' / ')")
    print('수업권 목록:',t[:300])
    print('오래된 순서·사용 중은 바챌:',pg.evaluate("[...document.querySelectorAll('#rhl .pay:not(.done) b')].map(x=>x.innerText).join(',')"),'|',pg.evaluate("document.querySelector('#rhl .pay.cur b').innerText"))
    print('사용완료 접힘:',pg.evaluate("!!document.querySelector('#rhl details.fold') && !document.querySelector('#rhl details.fold').open"),'| 사용완료 항목:',pg.evaluate("document.querySelector('#rhl .pay.done b').textContent"))
    pg.click('#rhl [data-a=payfirst][data-p=p3]');pg.wait_for_timeout(400)
    print('결제 60 우선 사용 후 사용 중:',pg.evaluate("document.querySelector('#rhl .pay.cur b').innerText"),'| 사용완료 없음:',pg.evaluate("!document.querySelector('#rhl .pay.done')"),'| 표시:',pg.evaluate("document.querySelector('#rhl .cp.on').innerText"))
    pg.evaluate("__rows.pt_payments[0].use_first=true");
    print('이력 합계가 다르면 나누지 않음:',pg.evaluate("payAlloc([{pt_count:63}],4,75)===null"))
    pg.evaluate("closeS();me={id:'m1',p:{role:'member'}};viewAs=null;S.pt={total:75,mem_start:'2026-07-30',mem_end:'2027-06-18'};S.pay=__rows.pt_payments;S.lessons=[];location.hash='#home';render()");pg.wait_for_timeout(300)
    print('회원 카드 보기 전용(버튼 없음):',pg.evaluate("![...document.querySelectorAll('[data-a=payfirst]')].some(x=>!x.closest('#sh'))"),'| 우선 사용 표시:',pg.evaluate("[...document.querySelectorAll('.pay .tag')].filter(x=>!x.closest('#sh')).map(x=>x.textContent).join(',')"))
    print('오류:',errs)
    b.close()
