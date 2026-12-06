from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':375,'height':800},has_touch=True,is_mobile=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/work/testbuild/index.html');pg.wait_for_timeout(500);pg.evaluate('authUI()');pg.wait_for_timeout(200)
    # 로그인 화면 푸터
    print('로그인푸터:',pg.evaluate("document.querySelector('#auth .foot')?.innerText.replace(/\\n/g,' / ')"))
    pg.click('[data-a=ft_terms]');pg.wait_for_timeout(150)
    print('약관:',pg.evaluate("document.querySelector('#sp h2').innerText"),pg.evaluate("getComputedStyle(document.querySelector('#sh')).zIndex"))
    pg.click('#sp [data-a=shut]');pg.click('[data-a=ft_priv]');pg.wait_for_timeout(150)
    print('방침:',pg.evaluate("document.querySelector('#sp h2').innerText"),'|',pg.evaluate("document.querySelector('#sp').innerText.slice(-80).replace(/\\n/g,' ')"))
    pg.click('#sp [data-a=shut]');pg.click('[data-a=ft_inq]');pg.wait_for_timeout(150)
    print('로그인전 문의:',pg.evaluate("document.querySelector('#sp').innerText.replace(/\\n/g,' ').slice(0,90)"))
    pg.click('#sp [data-a=shut]')
    # Enter 로그인 (가짜 로그인 호출 확인)
    pg.evaluate("window.__login=0;sb.auth.signInWithPassword=async()=>{window.__login++;return{error:null}}")
    pg.fill('#a_e','a@b.com');pg.fill('#a_p','123456');pg.press('#a_p','Enter');pg.wait_for_timeout(200)
    print('엔터로그인호출:',pg.evaluate("window.__login"))
    # 로그인 후 문의 보내기 / 계정 푸터
    pg.evaluate("var au=document.querySelector('#auth');if(au)au.remove();me={id:'u1',p:{role:'member',display_name:'테스트'}};viewAs=null;document.body.classList.add('in');render();acctSheet()");pg.wait_for_timeout(150)
    print('계정푸터:',pg.evaluate("!!document.querySelector('#sp .foot')"))
    pg.click('#sp [data-a=ft_inq]');pg.wait_for_timeout(150)
    pg.click('[data-g=iq] .chip:nth-child(2)');pg.fill('#f_iq','버튼이 안 눌려요');
    print('닫기버튼:',pg.evaluate("document.querySelectorAll('#sp [data-a=shut]').length"))
    pg.click('[data-a=inqsave]');pg.wait_for_timeout(300)
    print('저장값:',pg.evaluate("JSON.stringify(__last.inquiries)"))
    # 관리자 문의함
    pg.evaluate("closeS();me={id:'t1',p:{role:'admin'}};me.members=[];DASH={today:baseDay(),hr:12,lessons:[],rows:[]};renderDash()");pg.wait_for_timeout(300)
    print('문의함버튼:',pg.evaluate("document.querySelector('[data-a=inqbox]')?.innerText"))
    pg.click('[data-a=inqbox]');pg.wait_for_timeout(300)
    print('문의함:',pg.evaluate("document.querySelector('#sp').innerText.replace(/\\n/g,' ').slice(0,80)"))
    print('오류:',errs)
    b.close()
