# 버튼 눌림(v1.11.3): 누르면 작아지고, 버튼 글자는 선택되지 않고, 입력칸·메모는 선택되는지
import sys,os
from playwright.sync_api import sync_playwright
url=sys.argv[1];eng=os.environ.get('PW_BROWSER','chromium')
US="(s)=>{const e=document.querySelector(s),c=getComputedStyle(e);return c.userSelect||c.webkitUserSelect}"
with sync_playwright() as p:
    b=getattr(p,eng).launch();errs=[];bad=[]
    def ok(n,v):
        print('OK' if v else 'NG',n)
        if not v: bad.append(n)
    def open_app(**k):
        pg=b.new_page(viewport={'width':390,'height':844},**k);pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(url);pg.wait_for_timeout(400)
        pg.evaluate("""()=>{const a=document.querySelector('#auth');if(a)a.remove();me={id:'u1',p:{role:'member',display_name:'회원',gender:'female'}};viewAs=null;document.body.classList.add('in');
          S.workouts=[{id:'w1',d:baseDay(),y:['웨이트'],b:['등'],g:[],sets:[{n:'랫 풀 다운',no:1,w:30,r:12,dn:0}],cardio:[],k:100,notes:'어깨 내리고 천천히'}];render()}""")
        pg.wait_for_timeout(200);return pg
    sc="s=>getComputedStyle(document.querySelector(s)).scale"
    def press(pg,s):
        x=pg.locator(s).first;x.scroll_into_view_if_needed();r=x.bounding_box()
        pg.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);pg.mouse.down();pg.wait_for_timeout(260);v=pg.evaluate(sc,s);pg.mouse.move(2,2);pg.mouse.up();pg.wait_for_timeout(260);return v,pg.evaluate(sc,s)
    pg=open_app()
    v=press(pg,'.tab[data-t=meals]');ok('탭 버튼이 눌리면 작아졌다 돌아온다 %s'%(v,),v==('0.94','none'))
    v=press(pg,'.fab');ok('+ 버튼도 같다 %s'%(v,),v==('0.94','none'))
    v=press(pg,'[data-a=tshare]');ok('넓은 버튼은 조금만 %s'%(v,),v==('0.98','none'))
    ok('버튼 글자는 선택 안 됨',pg.evaluate(US,'.tab')=='none' and pg.evaluate(US,'.tap')=='none')
    pg.evaluate("wdetail('w1')");pg.wait_for_timeout(200)
    ok('수업 메모는 선택됨',pg.evaluate(US,'.wmemo')!='none')
    pg.evaluate("wForm(S.workouts[0])");pg.wait_for_timeout(200)
    ok('특이사항 입력칸은 선택됨',pg.evaluate(US,'#f_nt')!='none' and pg.evaluate(US,'#sets input')!='none')
    pg.evaluate("()=>{const t=document.querySelector('#f_nt');t.closest('details').open=true;t.focus();t.select()}")
    ok('메모 글자 전체 선택',pg.evaluate("()=>{const t=document.querySelector('#f_nt');return t.selectionEnd-t.selectionStart}")==len('어깨 내리고 천천히'))
    pg.close()
    pg=open_app(reduced_motion='reduce');v=press(pg,'.tab[data-t=meals]');ok('동작 줄이기면 크기 그대로 %s'%(v,),v[0]=='none');pg.close()
    pg=open_app()
    has="document.documentElement.classList.contains('press')"
    # 다른 터치 처리(달력 넘기기)가 touches를 읽으니 가짜 값을 넣어요
    T="([s,t])=>{const e=new Event(t,{bubbles:true});e.touches=[{clientX:0,clientY:0}];e.changedTouches=e.touches;document.querySelector(s).dispatchEvent(e)}"
    pg.evaluate(T,['.fab','touchstart']);ok('누르는 동안 표시가 붙음',pg.evaluate(has));v=pg.evaluate(US,'.top h1');ok('누르는 동안 옆 글자도 선택 안 됨 (%s)'%v,v=='none')
    pg.evaluate(T,['.fab','touchend']);ok('떼면 풀림',not pg.evaluate(has) and pg.evaluate(US,'.top h1')!='none')
    pg.evaluate(T,['.top h1','touchstart']);ok('글자를 누르면 막지 않음',not pg.evaluate(has))
    print('오류:',errs+bad);b.close()
