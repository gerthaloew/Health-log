# 운동 메모(영구 메모칸, F-09 v1.10.0): 일지 카드·운동별 기록·고르기 목록에 보이고, 고치기 창으로 저장·삭제
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':800},has_touch=True,is_mobile=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:errs.append('prompt 사용됨'))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("""var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');
    xnSet([{name:'MTS 하이 로우',note:'시트 3번, 가슴패드 2칸.\\n왼쪽 어깨 불편하면 그립 넓게.\\n당길 때 팔꿈치 옆구리.',updated_by:'u1',updated_at:'2026-12-11T03:00:00Z'}]);
    S.workouts=[{id:'a',d:'2026-12-11',g:['PT'],b:['등'],sets:[{n:'하이 로우',no:1,w:40,r:12,dn:0,c:''}]}];wForm();document.querySelector('[data-g=wy] [data-v=웨이트]').click();addEx('MTS 하이 로우');addEx('랫 풀 다운')""")
    pg.wait_for_timeout(200);bad=[]
    T=lambda q:pg.evaluate("q=>[...document.querySelectorAll(q)].map(x=>x.innerText.trim())",q)
    box=T('#sets .xnb');print('일지 메모칸:',box);print('고친 사람:',T('#sets .xnw'))
    clip=pg.evaluate("getComputedStyle(document.querySelector('#sets .xnb .t')).webkitLineClamp");print('줄임:',clip)
    if len(box)!=2 or '시트 3번' not in box[0] or '+ 메모' not in box[1]: bad.append('일지 메모칸')
    if '12월 11일' not in ''.join(T('#sets .xnw')) or '내가' not in ''.join(T('#sets .xnw')): bad.append('고친 사람 표시')
    # 새 메모 쓰기
    pg.click('#sets .xnb.add');pg.wait_for_timeout(150)
    z=pg.evaluate("[+getComputedStyle($('#xnm')).zIndex,+getComputedStyle($('#sh')).zIndex]");print('창 z:',z)
    if z[0]<=z[1]: bad.append('고치기 창이 일지 창 아래')
    pg.fill('#xnt','  손잡이 넓은 것  ');pg.click('[data-a=xnok]');pg.wait_for_timeout(200)
    up=pg.evaluate("__last.exercise_notes_up");print('저장 요청:',up)
    if not up or up.get('name')!='랫 풀 다운' or up.get('note')!='손잡이 넓은 것' or up.get('user_id')!='u1': bad.append('저장 요청')
    box=T('#sets .xnb');print('저장 뒤:',box,'| 창 닫힘:',pg.evaluate("$('#xnm').hidden"))
    if '손잡이 넓은 것' not in box[1]: bad.append('저장 뒤 화면')
    # 고르기 목록 표시
    pg.evaluate("xOpen()");pg.wait_for_timeout(150);pg.fill('#xq','하이 로우');pg.wait_for_timeout(100)
    print('목록:',T('#xl .xr'))
    if not any('MTS 하이 로우' in r and '메모' in r for r in T('#xl .xr')): bad.append('목록 메모 표시')
    pg.evaluate("xClose()")
    # 운동별 기록: 옛 이름(하이 로우)으로 열어도 같은 메모, 줄임 없음
    pg.evaluate("xHist('하이 로우')");pg.wait_for_timeout(150)
    h=T('#xhp .xnb');print('기록 화면:',h)
    if not h or '팔꿈치 옆구리' not in h[0]: bad.append('기록 화면 메모')
    if pg.evaluate("!!document.querySelector('#xhp .xnb .t.clip')"): bad.append('기록 화면은 줄이지 않아요')
    # 기록 화면에서 지우기 -> 일지도 바뀜
    pg.click('#xhp .xnb');pg.wait_for_timeout(150);pg.click('[data-a=xndel]');pg.wait_for_timeout(200)
    print('지운 뒤 기록 화면:',T('#xhp .xnb'),'| 일지:',T('#sets .xnb'))
    if '시트' in ''.join(T('#sets .xnb')) or 'MTS 하이 로우' in pg.evaluate("Object.keys(XN).join()"): bad.append('지우기')
    pg.evaluate("$('#xhp').hidden=true")
    # 보기 전용(수정 동의 없는 트레이너 보기): 빈 칸·고치기 없음
    pg.evaluate("me={id:'t1',p:{role:'trainer'}};viewAs={id:'m1',edit:false};xnSet([{name:'랫 풀 다운',note:'손잡이',updated_by:'t9',updated_at:'2026-12-17T03:00:00Z'}]);drawSets()")
    print('보기 전용:',pg.evaluate("$('#sets').innerHTML.match(/class=\"xnb[^\"]*\"/g)"),'| 버튼:',pg.evaluate("document.querySelectorAll('#sets button.xnb').length"))
    if pg.evaluate("document.querySelectorAll('#sets button.xnb').length")!=0 or pg.evaluate("document.querySelectorAll('#sets .xnb').length")!=1: bad.append('보기 전용')
    pg.evaluate("viewAs={id:'m1',edit:true};drawSets()");print('수정 동의 트레이너:',T('#sets .xnw'))
    if '트레이너가 12월 17일' not in ''.join(T('#sets .xnw')): bad.append('다른 트레이너 표시')
    pg.screenshot(path='/tmp/smoke62.png')
    print('오류:',errs+bad);b.close()
