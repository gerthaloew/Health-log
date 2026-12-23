# 사용법: python3 tests/smoke64.py <주소>  (운동일지 창 바깥을 누르면 이어쓰기 안내 없이 자동 저장하고 닫기)
import sys
from playwright.sync_api import sync_playwright
bad=[]
def chk(name,ok,info=''):
    if not ok: bad.append(name)
    print(('통과 ' if ok else '오류: [')+name+('' if ok else '] '+str(info)))
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':390,'height':844})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    pg.evaluate("""()=>{var au=document.querySelector('#auth');if(au)au.remove();document.body.classList.add('in');localStorage.clear();window.SV={};window.N=0;
    sb.from=t=>{var f={},o={select(){return o},eq(k,v){f[k]=v;return o},order(){return o},maybeSingle(){o.one=1;return o},then(res){var r=SV[f.id||f.workout_id];res({data:o.one?(r?r.log:null):(r?(t==='workout_sets'?r.sets:r.cardio):[]),error:null})}};return o};
    sb.rpc=async(n,a)=>{N++;SV[a.p_id]={log:Object.assign({id:a.p_id,user_id:a.p_user,log_date:a.p_date,created_at:new Date().toISOString(),updated_by:'u1'},a.p_log,{rev:a.p_rev+1}),sets:a.p_sets,cardio:a.p_cardio};return{data:{ok:true,rev:a.p_rev+1},error:null}};
    me={id:'u1',p:{role:'member'}};viewAs=null;S.workouts=[];S.meals=[];S.lessons=[];S.notes=[];day=baseDay()}""")
    out=lambda:(pg.mouse.click(195,8),pg.wait_for_timeout(300))
    st=lambda:pg.evaluate("({hid:$('#sh').hidden,pill:!!$('#resume'),n:Object.keys(SV).length,calls:N,list:S.workouts.length,ws:WS,sets:S.workouts[0]&&S.workouts[0].sets.map(s=>s.n+s.w+'x'+s.r)})")
    inp="document.querySelector('#sp').dispatchEvent(new Event('input',{bubbles:true}))"
    # 1) 아무것도 안 쓰면 기록을 만들지 않음
    pg.evaluate("wForm()");out();s=st();chk('빈 일지는 그냥 닫힘',s['hid'] and not s['pill'] and s['n']==0 and s['ws'] is None,s)
    # 2) 빈 종목만 고르고 바깥 -> 이 기기에 남고 다시 열면 이어짐
    pg.evaluate("wForm()");pg.click('[data-g=wy] [data-v=웨이트]')
    pg.evaluate("wd.ex=[{n:'스쿼트',sets:[{w:'',r:''}]},{n:'런지',sets:[{w:'',r:''},{w:'',r:''}]}];drawSets();"+inp);out()
    s=st();chk('빈 종목은 기기에 보관',s['hid'] and not s['pill'] and s['n']==0,s)
    pg.evaluate("wForm()");chk('다시 열면 이어짐',pg.evaluate("wd.ex.map(e=>e.n+e.sets.length)")==['스쿼트1','런지2'])
    # 3) 한 세트 쓰고 1초도 안 돼 바깥 -> 저장되고 목록에 보임
    pg.evaluate("wd.ex[0].sets[0]={w:'60',r:'10'};drawSets();"+inp);out()
    s=st();chk('바깥을 누르면 바로 저장',s['hid'] and not s['pill'] and s['n']==1 and s['sets']==['스쿼트60x10'] and s['ws'] is None,s)
    # 4) 저장된 기록을 다시 열면 아직 안 쓴 종목도 그대로, 이어서 쓰면 같은 기록에 저장
    pg.evaluate("wForm(S.workouts[0])");pg.wait_for_timeout(200)
    chk('안 쓴 종목도 이어짐',pg.evaluate("wd.ex.map(e=>e.n+e.sets.length)")==['스쿼트1','런지2'],pg.evaluate("wd.ex"))
    pg.evaluate("wd.ex[1].sets[0]={w:'10',r:'12'};drawSets();"+inp);pg.keyboard.press('Escape');pg.wait_for_timeout(300)
    s=st();chk('Esc도 저장',s['hid'] and not s['pill'] and s['n']==1 and s['sets']==['스쿼트60x10','런지10x12'],s)
    # 5) 완료를 누르면 안 쓴 세트 정리
    pg.evaluate("wForm(S.workouts[0])");pg.wait_for_timeout(200);k=pg.evaluate("wd.ex[1].sets.length");pg.evaluate("document.querySelector('#sp .save[data-cl]').click()");pg.wait_for_timeout(300)
    pg.evaluate("wForm(S.workouts[0])");pg.wait_for_timeout(200);chk('완료하면 정리',k==2 and pg.evaluate("wd.ex[1].sets.length")==1,k);out()
    # 6) 종목 없이 종류·칼로리만 쓴 일지도 저장
    pg.evaluate("S.workouts=[];SV={};wForm()");pg.click('[data-g=wy] [data-v=요가]');pg.evaluate("$('#wfold').open=true");pg.fill('#f_k','150');out()
    s=st();chk('요가·칼로리만 써도 저장',s['n']==1 and pg.evaluate("S.workouts[0].k")==150 and not s['pill'],s)
    # 7) 새 일지를 열면 앞의 내용이 안 섞임
    pg.evaluate("wForm()");chk('새 일지는 비어 있음',pg.evaluate("wd.ex.length===0&&!gv('wy').length"));out()
    chk('페이지 오류 없음',not errs,errs);b.close()
sys.exit(1 if bad else 0)
