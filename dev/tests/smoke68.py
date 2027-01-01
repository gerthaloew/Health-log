# 사용법: python3 tests/smoke68.py <주소> [스크린샷 폴더]  (담당 트레이너 연결·끊기 v1.14.0)
import sys,os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,os.environ.get('PW_BROWSER','chromium')).launch();errs=[];bad=[]
    def ok(n,v):
        print('OK' if v else 'NG',n)
        if not v: bad.append(n)
    pg=b.new_context(viewport={'width':390,'height':844},timezone_id='Asia/Seoul',device_scale_factor=2).new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    shot=lambda n:len(sys.argv)>2 and pg.screenshot(path=sys.argv[2]+'/'+n+'.png')
    T=lambda s:pg.locator(s).inner_text().replace('\n',' ')
    pg.evaluate("""()=>{const a=document.querySelector('#auth');if(a)a.remove();document.body.classList.add('in');
      me={id:'m9',p:{role:'member',display_name:'회원',gender:'female',staff_consent:true}};viewAs=null;window.LINKS=[];window.CALL=[];
      const F=sb.from,res=d=>{const o={};['select','eq','in'].forEach(k=>o[k]=(...a)=>{CALL.push([k,...a]);return o});o.delete=()=>{CALL.push(['delete']);LINKS=[];return o};o.then=f=>setTimeout(()=>f({data:typeof d==='function'?d():d,error:null}),5);return o};
      sb.from=t=>t==='trainer_links'?res(()=>LINKS):t==='profiles'?res([{id:'t1',display_name:'김트레이너'}]):F(t);
      sb.rpc=async(n,a)=>{CALL.push([n,a]);if(n==='link_trainer'){if(a.code!=='AB12CD')return{data:null,error:{message:'초대 코드를 찾을 수 없어요'}};LINKS=[{trainer_id:'t1'}]}return{data:null,error:null}};acctSheet()}""")
    pg.wait_for_timeout(200);ok('코드 없으면 담당 트레이너 없음: '+T('#lkat'),'담당 트레이너 없음' in T('#lkat') and pg.locator('#f_lk').is_visible() and pg.locator('[data-a=lkask]').count()==0);shot('none')
    pg.fill('#f_lk','ZZZ');pg.click('[data-a=lkadd]');pg.wait_for_timeout(200)
    ok('틀린 코드는 안내만','맞는 트레이너 코드가 없어요' in pg.inner_text('body') and pg.locator('#f_lk').is_visible())
    pg.fill('#f_lk',' AB12CD ');pg.click('[data-a=lkadd]');pg.wait_for_timeout(300);ok('맞는 코드면 연결: '+T('#lkat'),'김트레이너' in T('#lkat') and pg.locator('#f_lk').count()==0);shot('linked')
    pg.click('[data-a=lkask]');ok('끊기 전에 물어봄','연결을 끊을까요' in T('#sp') and pg.evaluate("!CALL.some(x=>x[0]==='delete')"));shot('ask')
    pg.click('#sp [data-a=acct]');pg.wait_for_timeout(200);ok('취소하면 그대로','김트레이너' in T('#lkat'))
    pg.click('[data-a=lkask]');pg.click('[data-a=lkdel]');pg.wait_for_timeout(300)
    ok('내 연결만 지움',pg.evaluate("(()=>{const i=CALL.findIndex(x=>x[0]==='delete');return JSON.stringify(CALL.slice(i+1,i+3))})()")=='[["eq","member_id","m9"],["eq","trainer_id","t1"]]')
    ok('끊으면 없음','담당 트레이너 없음' in T('#lkat'))
    pg.evaluate("me={id:'t1',p:{role:'trainer',display_name:'김트레이너',invite_code:'AB12CD'}};acctSheet()");pg.wait_for_timeout(100);ok('트레이너 설정에 내 코드: '+T('#lkat'),'AB12CD' in T('#lkat') and pg.locator('#f_lk').count()==0);shot('trainer')
    pg.evaluate("me={id:'a',p:{role:'admin',display_name:'관리자'}};acctSheet()");ok('관리자·샘플은 빈칸',T('#lkat')=='')
    b.close();print('오류:',errs+bad);sys.exit(1 if errs or bad else 0)
