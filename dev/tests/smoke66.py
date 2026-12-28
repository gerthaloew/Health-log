# 이번 달 운동 목표와 쓴 근육 그림(v1.12.0): 일수 세기·목표 저장/끄기·지난달·열람 전용, 세부 부위 색칠과 세트 수
import sys,os
from playwright.sync_api import sync_playwright
url=sys.argv[1];eng=os.environ.get('PW_BROWSER','chromium')
with sync_playwright() as p:
    b=getattr(p,eng).launch();errs=[];bad=[]
    def ok(n,v):
        print('OK' if v else 'NG',n)
        if not v: bad.append(n)
    c=b.new_context(viewport={'width':390,'height':844},timezone_id='Asia/Seoul');pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.set_fixed_time('2026-12-27T12:00:00+09:00');pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("""()=>{const a=document.querySelector('#auth');if(a)a.remove();me={id:'u1',p:{role:'member',display_name:'회원',gender:'female'}};viewAs=null;document.body.classList.add('in');
      const st=(n,k,x={})=>Array.from({length:k},(_,i)=>({n,no:i+1,w:30,r:10,dn:0,...x})),W=(d,b,sets=[])=>({id:'w'+d+Math.random(),d,y:['웨이트'],g:[],b,sets,cardio:[],k:100});window.W=W;window.st=st;
      S.workouts=[1,3,7,9,11,14,16,19,21,23].map(d=>W('2026-12-'+pad(d),['등']));S.workouts.push(W('2026-12-23',['하체']),W('2026-11-05',['등']),
        W('2026-12-27',['하체'],[...st('스쿼트',4),...st('레그컬',3),...st('스쿼트',2,{dn:-1}),...st('스쿼트',1,{dn:1})]));location.hash='#workouts';render()}""")
    pg.wait_for_timeout(300);T=lambda s:pg.locator(s).first.inner_text().replace('\n',' ')
    ok('목표가 없으면 운동한 날(같은 날 두 번은 하루)과 버튼','운동한 날 11일' in T('.gbx') and '목표 정하기' in T('.gbx'))
    pg.click('.gbx');ok('처음엔 12일',T('.gst b').startswith('12') and '11월1일' in T('.gpr').replace(' ',''))
    pg.click('.gst button >> nth=1');pg.click('.gst button >> nth=0');pg.click('.save[data-a=wgsave]');pg.wait_for_timeout(200)
    ok('저장한 값',pg.evaluate("__last.goals_up.workout_days_goal")==12 and pg.evaluate("Object.keys(__last.goals_up).sort().join()")=='updated_at,user_id,workout_days_goal')
    ok('1일 남음: '+T('.gbx'),'11 / 12일' in T('.gbx') and '1일 더 하면 목표 달성' in T('.gbx') and '이번 달 4일 남음' in T('.gbx') and pg.locator('.gsg i.f').count()==11)
    f=lambda js:(pg.evaluate("()=>{"+js+";render()}"),T('.gbx'))[1]
    ok('달성','목표를 달성했어요' in f("S.workouts.push(W('2026-12-26',['등']))"))
    ok('넘김','2일 더 했어요' in f("S.goal.wd=10"))
    ok('다 못 채우는 목표는 남은 날만','목표까지 19일 남았어요' in f("S.goal.wd=31"))
    ok('오늘 안 했으면 오늘 포함','오늘 포함 5일 남음' in f("S.goal.wd=20;window.T0=S.workouts.filter(w=>w.d==='2026-12-27');S.workouts=S.workouts.filter(w=>w.d!=='2026-12-27')"))
    pg.evaluate("()=>{S.workouts.push(...T0);S.goal.wd=12;render()}")
    pg.click('[data-a=cprev]');ok('지난달은 일수만',T('.gbx')=='11월 운동한 날 1일')
    pg.evaluate("()=>{cm='2027-01';render()}");ok('다음 달엔 안 보임',pg.locator('.gbx').count()==0)
    pg.evaluate("()=>{cm='2026-12';render()}")
    ok('탄단지 목표를 저장해도 운동 목표 유지',pg.evaluate("async()=>{sheet('goal');await _doSave('goal');location.hash='#workouts';return S.goal.wd}")==12)
    pg.wait_for_timeout(300);on="()=>[...document.querySelectorAll('.mbd figure')].map(f=>f.querySelectorAll('.on').length).join()"
    ok('하체: 앞허벅지·뒷허벅지, 워밍업·드롭 제외: '+T('.mls'),T('.mls').split()==['앞허벅지','4세트','뒷허벅지','3세트'] and pg.evaluate(on)=='4,4')
    ok('부위만 고르면 전체',(pg.evaluate("()=>{S.workouts=[W(day,['등'])];render()}"),T('.mls'))[1]=='등 전체' and pg.evaluate(on)=='0,8')
    ok('직접 만든 종목은 부위 전체',(pg.evaluate("()=>{S.myex=[{name:'내 컬',part:'팔'}];S.workouts=[W(day,[],st('내 컬',2))];render()}"),T('.mls'))[1].split()==['팔','전체','2세트'])
    ok('부위 없는 기록은 그림 없음',(pg.evaluate("()=>{S.workouts=[W(day,[])];render()}"),pg.locator('.mcd').count())[1]==0)
    ok('모든 세부 부위에 그림이 있음',pg.evaluate("Object.values(XSUB).flat().every(s=>MF[s]||MK[s])&&XR.every(r=>XSUB[r.p].includes(r.s))"))
    pg.evaluate("()=>{S.goal.wd=12;render()}");pg.click('.gbx');pg.click('[data-a=wgoff]');pg.wait_for_timeout(200)
    ok('목표 끄기',pg.evaluate("__last.goals_up.workout_days_goal")is None and '목표 정하기' in T('.gbx'))
    pg.evaluate("()=>{viewAs={id:'m2',edit:false};render()}");ok('열람 전용은 버튼 없음',pg.locator('[data-a=wgoal]').count()==0 and '운동한 날' in T('.gbx'))
    pg.evaluate("()=>{S.goal.wd=12;render()}");pg.click('.gbx');ok('열람 전용은 창이 안 열림',pg.evaluate("document.querySelector('#sh').hidden"))
    ok('옆으로 넘치지 않음',pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    print('오류:',errs+bad);b.close()
