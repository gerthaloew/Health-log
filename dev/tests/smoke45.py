# 사용법: python3 tests/smoke45.py <주소>  (운동 분할·오늘 추천·수업 일지 쓰기)
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':430,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    r=pg.evaluate("""()=>{var au=document.querySelector('#auth');if(au)au.remove();document.body.classList.add('in');localStorage.clear();me={id:'u1',p:{role:'member'}};viewAs=null;
    window.CALLS=[];sb.from=t=>{var q={upsert(){CALLS.push(t+'.upsert');return q},delete(){return q},select(){return q},eq(){return q},maybeSingle(){return q},then(res){res({data:null,error:null})}};return q};
    var td=baseDay(),d=n=>addDays(td,-n),sets=(ex)=>ex.flatMap(([n,k])=>Array.from({length:k},(_,i)=>({n,no:i+1,w:20,r:10,dn:0,c:''})));
    var W=(id,n,ex,g)=>({id,d:d(n),y:['웨이트'],g:g||[],b:[],n:'',k:0,notes:'',sets:sets(ex),cardio:[],media:[],ts:n*-1});
    S.workouts=[W('a',9,[['랫 풀 다운',4],['파나타 티바 로우',4]]),W('b',6,[['MTS 숄더프레스',4],['덤벨 오버헤드 익스텐션',3]]),W('c',5,[['스쿼트',4]]),W('d',3,[['MTS 체스트 프레스',4],['덤벨 컬',3]]),W('e',1,[['랫 풀 다운',4],['암 풀 다운',3],['사이드 레터럴 레이즈',3]])];
    S.rt={name:'4분할',days:[{t:['가슴','이두']},{t:['등']},{t:['어깨','삼두']},{t:['하체']}]};S.lessons=[];
    var o={};o.done=rtState().days.map(x=>x.t.join('')).join('/');var st=rtState();o.last=st.last;o.next=st.next;o.ago=st.ago;
    var pk=rtPick(st,st.cur);o.prev=pk.list.map(x=>x.n+'x'+x.k);o.fresh=pk.fresh;
    day=td;document.querySelector('#main').innerHTML=vWork();o.card=(document.querySelector('.rtc')||{}).innerText.replace(/\\n/g,' | ');return o}""")
    print(r)
    pg.evaluate("rtStart(false)")
    print('추천 구성으로 기록 열기 → 부위:',pg.evaluate("JSON.stringify(gv('wb'))"),'종목:',pg.evaluate("JSON.stringify(wd.ex.map(e=>e.n+'x'+e.sets.length))"),'종류:',pg.evaluate("JSON.stringify(gv('wy'))"))
    print('섞기:',pg.evaluate("""()=>{S.workouts.push({id:'old1',d:addDays(baseDay(),-40),b:['어깨'],sets:[{n:'바이킹 프레스',dn:0,w:'8',r:'15'},{n:'바이킹 프레스',dn:0,w:'8',r:'15'}]});var st=rtState(),pk=rtPick(st,st.cur);return JSON.stringify({fresh:pk.fresh,mix:pk.mix.map(x=>x.n+(x.fr?'*':''))})}"""))
    print('보기전용:',pg.evaluate("""()=>{var o={};viewAs={id:'x',edit:false};day=baseDay();var h=rtCard();o.ro_edit=/rtedit/.test(h);o.ro_start=/rtstart/.test(h);viewAs={id:'x',edit:true};h=rtCard();o.rw_edit=/rtedit/.test(h);o.rw_start=/rtstart/.test(h);viewAs=null;return JSON.stringify(o)}"""))
    pg.evaluate("closeS();S.rt=null;rtForm()")
    print('설정 시트 열림:',pg.evaluate("!document.querySelector('#sh').hidden"))
    pg.evaluate("document.querySelector('[data-a=rtn][data-i=\"4\"]').click()")
    print('N=4 presets:',pg.evaluate("[...document.querySelectorAll('[data-a=rtpre]')].map(b=>b.textContent)"), 'N=3 hidden check')
    pg.evaluate("document.querySelector('[data-a=rtpre][data-i=\"3\"]').click()")
    print('4분할 고르기 →',pg.evaluate("JSON.stringify(RTE)"))
    pg.evaluate("document.querySelector('[data-a=rtsave]').click()");pg.wait_for_timeout(300)
    print('저장 요청:',pg.evaluate("CALLS"),'저장된 분할:',pg.evaluate("S.rt&&S.rt.name+' '+S.rt.days.length"))
    # 수업 일지 버튼
    pg.evaluate("""()=>{var n=sp(new Date().toISOString());S.lessons=[{id:'L1',d:baseDay(),h:Math.max(0,n.h-1),m:0,kind:'PT',no:3,memo:'',status:'scheduled'}];S.workouts=S.workouts.filter(w=>w.d!==baseDay());document.querySelector('#main').innerHTML=lessonCard()}""")
    print('수업 후 일지 버튼:',pg.evaluate("!!document.querySelector('[data-a=wlog]')"))
    pg.evaluate("document.querySelector('[data-a=wlog]').click()")
    ex=pg.evaluate("wd.ex.length");bad=[] if ex==0 and pg.evaluate("gv('wb').length")>0 else ['PT 일지: 부위만 채우고 운동은 비워야 해요 (운동 %d개)'%ex]
    print('일지 쓰기 → 구분:',pg.evaluate("JSON.stringify(gv('wg'))"),'부위:',pg.evaluate("JSON.stringify(gv('wb'))"),'운동 수:',ex,'| 오류:',errs+bad)
