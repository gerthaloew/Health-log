# 대시보드 오늘 수업 → 일지 쓰기 바로가기 (v1.9.0)
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':800},has_touch=True,is_mobile=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'t1',p:{role:'trainer',display_name:'트'}};
    const t=baseDay();__rows.profiles=[{id:'m1',display_name:'회원A',gender:'female',staff_consent:true},{id:'m2',display_name:'회원B',gender:'male',staff_consent:false}];
    __rows.lessons=[{id:1,member_id:'m1',start_at:t+'T10:00:00+09:00',kind:'PT',session_no:5,status:'scheduled'},{id:2,member_id:'m2',start_at:t+'T11:00:00+09:00',kind:'OT',status:'scheduled'}];
    __rows.workout_logs=[];['trainer_notes','sleep_logs','user_routines','cycle_logs','goals','ddays','pt_payments','pt_packages','trainer_holidays','workout_sets','workout_cardio','workout_media','notifications'].forEach(t=>__rows[t]=__rows[t]||[])""")
    pg.evaluate("adminUI()");pg.wait_for_timeout(700)
    rows=pg.evaluate("[...document.querySelectorAll('.dlr')].map(r=>r.innerText.replace(/\\n/g,' '))");print('수업 줄:',rows)
    bad=[]
    # 아이패드 가로(1194px)에서 수업 줄이 한 줄, 세 자리 회차까지 여유
    pg.set_viewport_size({'width':1194,'height':834});pg.evaluate("__rows.lessons[0].session_no=100;adminUI()");pg.wait_for_timeout(600)
    fit=pg.evaluate("[...document.querySelectorAll('.dlr .dl')].map(e=>{const r=document.createRange();r.selectNodeContents(e);return Math.round(e.clientWidth-24-r.getBoundingClientRect().width)})");print('수업 줄 남는 폭(px):',fit)
    pg.set_viewport_size({'width':390,'height':800});pg.evaluate("__rows.lessons[0].session_no=5;adminUI()");pg.wait_for_timeout(600)
    if min(fit)<40: bad.append('수업 줄 폭 부족')
    if len(rows)!=2 or '일지 쓰기' not in rows[0] or '열람만' not in rows[1]: bad.append('버튼 표시')
    pg.click('.dlw');pg.wait_for_timeout(900)
    sh=pg.evaluate("!document.querySelector('#sh').hidden");h2=pg.evaluate("document.querySelector('#sp h2')?.innerText");pt=pg.evaluate("[...document.querySelectorAll('[data-g=wg] .chip.on')].map(b=>b.dataset.v).includes('PT')");vb=pg.evaluate("viewAs&&viewAs.id")
    print('일지 창:',sh,h2,'| PT:',pt,'| 회원:',vb)
    if not sh or not pt or vb!='m1': bad.append('일지 쓰기 열기')
    # 오늘 PT 일지가 있으면 '일지 보기'
    pg.evaluate("closeS&&closeS();document.querySelector('[data-a=vback]').click()");pg.wait_for_timeout(700)
    pg.evaluate("__rows.workout_logs=[{id:'w9',user_id:'m1',log_date:baseDay(),categories:['PT'],parts:['등'],main_exercise:'랫 풀 다운',created_at:new Date().toISOString()}];adminUI()");pg.wait_for_timeout(700)
    t=pg.evaluate("document.querySelector('.dlw').innerText");print('있을 때 버튼:',t)
    if t!='일지 보기': bad.append('일지 보기 표시')
    pg.click('.dlw');pg.wait_for_timeout(900)
    wid=pg.evaluate("typeof wd!=='undefined'&&wd&&wd.id");print('연 일지:',wid)
    if wid!='w9': bad.append('기존 일지 열기')
    print('오류:',errs+bad);b.close()
