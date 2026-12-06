import sys
from playwright.sync_api import sync_playwright
out='/tmp/claude-0/-home-claude/ec08bcda-e4be-5782-a64a-a9ccd7897c0c/scratchpad/mock/'
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'t'}};viewAs=null;document.body.classList.add('in');render()")
    pg.evaluate("const n=sp(new Date().toISOString());S.lessons=[{id:'l1',d:n.d,h:n.h,m:n.m,kind:'PT',no:12,status:'scheduled'},{id:'l0',d:addDays(n.d,-3),h:19,m:0,kind:'PT',no:11,status:'done'}];S.workouts=[]")
    pg.evaluate("wForm()");pg.wait_for_timeout(100)
    print('수업 시간대 -> 구분:',pg.evaluate("gv('wg')"),'| 안내:',pg.evaluate("(document.querySelector('#sp .hint')||{}).textContent"))
    print('메인 운동 칸 없음:',pg.locator('#f_mp').count()==0,'| 오류:',errs)
    pg.evaluate("closeS();S.lessons[0].h=(S.lessons[0].h+8)%24;wForm()");print('수업이 8시간 뒤면 자동선택 안 함:',pg.evaluate("gv('wg')"))
    # 종목별 단위
    pg.evaluate("S.lessons[0].h=(S.lessons[0].h+16)%24;closeS();wForm()")
    for n in ['스쿼트','벤치프레스','랫 풀 다운','사이드 레터럴 레이즈','바벨 컬']:
        print('기본 단위',n,pg.evaluate(f"stepFor('{n}')"),'(부위',pg.evaluate(f"partOf('{n}')")+')')
    pg.evaluate("localStorage.clear()");pg.click('[data-g=wb] [data-v=하체]');pg.click('#exq [data-n=스쿼트]') if pg.locator('#exq [data-n=스쿼트]').count() else pg.evaluate("addEx('스쿼트')")
    print('스쿼트 버튼:',pg.inner_text('.stk'),'| + 누르면:',end=' ')
    pg.click('[data-a=stp][data-f=w][data-s="5"]');print(pg.evaluate("wd.ex[0].sets[0].w"))
    pg.click('.stk');print('단위 탭 -> ',pg.inner_text('.stk'),'(1→2.5→5→10 순서)')
    pg.click('.stk');pg.click('.stk');print('두 번 더 ->',pg.inner_text('.stk'),'| 저장됨:',pg.evaluate("stepMap()"))
    # 기록에서 알아내기
    pg.evaluate("localStorage.clear();S.workouts=[{id:'a',d:'2026-11-01',y:['웨이트'],g:[],b:['어깨'],sets:[{n:'덤벨 숄더프레스',w:10,r:10,dn:0},{n:'덤벨 숄더프레스',w:12.5,r:10,dn:0},{n:'덤벨 숄더프레스',w:15,r:10,dn:0},{n:'덤벨 숄더프레스',w:17.5,r:10,dn:0},{n:'덤벨 숄더프레스',w:20,r:8,dn:0},{n:'덤벨 숄더프레스',w:22.5,r:8,dn:0}],cardio:[]}]")
    print('기록에서 알아낸 단위(어깨인데 2.5):',pg.evaluate("stepFor('덤벨 숄더프레스')"))
    # 이름
    pg.evaluate("S.workouts=[{id:'p',d:S.lessons[1].d,y:[],g:['PT'],b:['하체'],sets:[],cardio:[],n:'스쿼트'},{id:'q',d:'2026-11-01',y:['웨이트'],g:['개인 운동'],b:['하체','어깨'],sets:[],cardio:[]},{id:'r',d:'2026-11-02',y:['유산소'],g:[],b:['유산소'],sets:[],cardio:[]},{id:'s',d:'2026-11-03',y:[],g:['PT'],b:['등'],sets:[],cardio:[]}]")
    print('이름:',pg.evaluate("S.workouts.map(wName)"))
    pg.evaluate("closeS();wdetail('p')");print('상세 제목:',pg.inner_text('#sp h2'),'| 메인 표시(예전기록):',pg.locator('#sp p b').count())
    print('오류:',errs);b.close()
