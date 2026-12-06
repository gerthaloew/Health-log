# 사용법: python3 tests/smoke46.py <주소>  (오류 자동 수집: 보내기, 중복·한도, 로그인 전 미전송)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':430,'height':900})
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    r=pg.evaluate("""async()=>{var au=document.querySelector('#auth');if(au)au.remove();window.CALLS=[];
    sb.from=t=>{var q={insert(row){CALLS.push({t,row});return q},then(res){res&&res({data:null,error:null})}};return q};
    var o={};
    me=null;setTimeout(()=>{throw new Error('로그인 전 오류')});await new Promise(r=>setTimeout(r,50));o.before=CALLS.length;
    me={id:'u1',p:{role:'member'}};
    setTimeout(()=>{throw new Error('테스트 오류 A')});setTimeout(()=>{throw new Error('테스트 오류 A')});
    Promise.reject(new Error('테스트 약속 오류'));
    for(let i=0;i<8;i++)setTimeout(()=>{throw new Error('다른 오류 '+i)});
    await new Promise(r=>setTimeout(r,200));
    o.after=CALLS.length;o.first=CALLS[0]&&CALLS[0].row;o.table=CALLS[0]&&CALLS[0].t;
    return o}""")
    print('로그인 전 전송:',r['before'],'| 로그인 후 전송(중복 제거, 최대 5):',r['after'],'| 표:',r['table'])
    f=r['first'] or {}
    print('첫 오류:',{k:(str(v)[:40]) for k,v in f.items()})
