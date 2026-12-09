# 사용법: python3 tests/smoke47.py <주소>  (사용 기록: 열기·화면 이동·저장 버튼만 보내고, 샘플 계정·내용은 안 보냄)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':430,'height':900})
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    r=pg.evaluate("""async()=>{var au=document.querySelector('#auth');if(au)au.remove();window.CALLS=[];
    sb.from=t=>{var q={insert(row){CALLS.push({t,row});return q},then(res){res&&res({data:null,error:null})}};return q};
    var o={};
    me={id:'u1',p:{role:'member',is_demo:true}};
    location.hash='#meals';await new Promise(r=>setTimeout(r,100));window.dispatchEvent(new Event('pagehide'));o.demo=CALLS.length;
    me={id:'u1',p:{role:'member'}};
    location.hash='#workouts';await new Promise(r=>setTimeout(r,100));
    var bt=document.createElement('button');bt.dataset.a='save';bt.textContent='x';bt.addEventListener('click',e=>e.stopPropagation());document.body.appendChild(bt);bt.click();
    window.dispatchEvent(new Event('pagehide'));
    o.rows=[].concat(...CALLS.filter(c=>c.t==='app_events').map(c=>c.row));return o}""")
    print('샘플 계정 전송:',r['demo'],'| 로그인 후 이벤트:',[(x['event'],x['tab']) for x in r['rows']],'| 키:',sorted(r['rows'][0].keys()) if r['rows'] else None)
