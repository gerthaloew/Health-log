# 사용법: python3 tests/smoke52.py <주소>  (회원 탈퇴: 식사 사진과 운동 사진·영상 파일도 지우고 나서 계정을 지워요)
import sys,json
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':375,'height':760})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:errs.append('prompt 사용됨'))
    pg.goto(url);pg.wait_for_timeout(400)
    pg.evaluate("""()=>{var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member'}};viewAs=null;document.body.classList.add('in');
    window.__log=[];const L=x=>window.__log.push(x);
    const q={select(){return q},eq(){return Promise.resolve({data:Array.from({length:120},(_,i)=>({path:'u1/w/w9/'+i+'.jpg'})).concat([{path:null}])})}};
    sb.from=t=>{L('from:'+t);return q};
    sb.storage.from=bk=>({list:async(f)=>{L('list:'+bk+':'+f);return{data:[{name:'a.jpg'},{name:'b.jpg'}]}},remove:async ps=>{L('remove:'+bk+':'+ps.length+':'+ps[0]);return{}}});
    sb.rpc=async n=>{L('rpc:'+n);return{}};sb.auth.signOut=async()=>{L('signout');return{}};
    const t=document.createElement('button');t.dataset.a='delask';t.id='tdel';document.body.appendChild(t)}""")
    pg.evaluate("$('#sh').hidden=false;$('#tdel').click()");pg.wait_for_timeout(100)
    pg.fill('#f_dq','탈퇴');pg.click('[data-a=dodel]');pg.wait_for_timeout(400)
    log=pg.evaluate('window.__log');print('순서:',log)
    want=['list:meal-photos:u1','remove:meal-photos:2:u1/a.jpg','from:workout_media','remove:workout-media:100:u1/w/w9/0.jpg','remove:workout-media:20:u1/w/w9/100.jpg','rpc:delete_my_account','signout']
    ok=log==want
    print('사진 먼저 지우고 계정 삭제:',ok)
    print('오류:',errs if ok else errs+['순서가 달라요: '+json.dumps(log,ensure_ascii=False)])
    b.close()
