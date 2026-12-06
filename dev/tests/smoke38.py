# 사용법: python3 tests/smoke38.py <주소>  (기록 이미지에 올린 운동 사진이 들어가는지)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    r=pg.evaluate("""async()=>{var au=document.querySelector('#auth');if(au)au.remove();
    var c=document.createElement('canvas');c.width=c.height=20;c.getContext('2d').fillRect(0,0,20,20);var u=c.toDataURL();
    var x={id:'w1',media:[{id:'m1',kind:'photo',url:u,ex:'',path:'a'},{id:'m2',kind:'video',url:u,ex:'',path:'b'}]};
    var im=await shLoad([x]);return Object.keys(im)}""")
    print('불러온 사진(사진만 m1):',r,'오류:',errs)
