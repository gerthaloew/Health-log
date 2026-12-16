# 사용법: python3 tests/smoke51.py <주소>  (운동일지 자동 저장 + 실시간 반영: 저장 버튼 없이 저장, 다른 기기 수정 합치기, 겹침, 연결 끊김)
import sys,json
from playwright.sync_api import sync_playwright
def chk(name,ok,info=''):
    print(('통과 ' if ok else '오류: [')+name+('' if ok else '] '+str(info)))
with sync_playwright() as p:
    b=getattr(p,__import__('os').environ.get('PW_BROWSER','chromium')).launch();pg=b.new_page(viewport={'width':430,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(sys.argv[1]);pg.wait_for_timeout(400)
    # 가짜 서버: save_workout(rev 확인), 실시간 채널(콜백 보관)
    pg.evaluate("""()=>{var au=document.querySelector('#auth');if(au)au.remove();document.body.classList.add('in');localStorage.clear();
    window.SV={log:null,sets:[],cardio:[],calls:0};window.CB=null;
    var q=t=>{var f={};var o={select(){return o},eq(k,v){f[k]=v;return o},order(){return o},maybeSingle(){o.one=1;return o},
      then(res){var d=t==='workout_logs'?(SV.log&&SV.log.id===f.id?Object.assign({},SV.log):null):t==='workout_sets'?SV.sets.slice():SV.cardio.slice();res({data:o.one?d:(d||[]),error:null})}};return o};
    sb.from=q;sb.rpc=async(n,a)=>{SV.calls++;if(SV.down)throw new TypeError('Failed to fetch');var cur=SV.log;
      if(cur&&cur.id===a.p_id&&cur.rev!==a.p_rev)return{data:{ok:false,rev:cur.rev},error:null};
      SV.log=Object.assign({id:a.p_id,user_id:a.p_user,log_date:a.p_date,created_at:new Date().toISOString(),updated_by:'u1'},a.p_log,{rev:(cur?cur.rev:0)+1});
      SV.sets=a.p_sets.map((s,i)=>Object.assign({created_at:new Date(Date.now()+i).toISOString()},s));SV.cardio=a.p_cardio.slice();return{data:{ok:true,rev:SV.log.rev},error:null}};
    sb.channel=()=>{var c={on(a,b,cb){CB=cb;return c},subscribe(){return c}};return c};sb.removeChannel=()=>{};
    me={id:'u1',p:{role:'member'}};viewAs=null;S.workouts=[];S.meals=[];S.lessons=[];S.notes=[];day=baseDay();wsSub();wForm()}""")
    # 1) 새 일지: 운동을 넣으면 1초 뒤 저장 버튼 없이 저장
    pg.evaluate("""()=>{[...document.querySelectorAll('.chip')].find(x=>x.textContent.trim()==='웨이트').click();wd.ex=[{n:'레그 프레스',sets:[{w:'100',r:'12'},{w:'120',r:'10'}]},{n:'스쿼트',sets:[{w:'60',r:'10'}]}];wd.main=['레그 프레스'];drawSets();
      document.querySelector('#sp').dispatchEvent(new Event('input',{bubbles:true}))}""")
    pg.wait_for_timeout(1500)
    st=pg.evaluate("({calls:SV.calls,n:SV.sets.length,rev:SV.log&&SV.log.rev,pill:$('#wsst').textContent,list:S.workouts.length,id:WS&&WS.id,btn:$('#sp .save[data-cl]').textContent})")
    chk('새 일지 자동 저장',st['calls']==1 and st['n']==3 and st['rev']==1 and st['list']==1 and st['id'],st)
    chk('저장 상태 표시',st['pill']=='저장됨',st)
    chk('완료 버튼',st['btn']=='완료',st)
    # 2) 다른 기기(트레이너)가 스쿼트를 고침 + 나는 레그 프레스 2세트를 고치는 중 -> 둘 다 남아요
    pg.evaluate("""()=>{SV.log=Object.assign({},SV.log,{rev:2,updated_by:'t9'});SV.sets=SV.sets.map(s=>s.exercise==='스쿼트'?Object.assign({},s,{weight_kg:70}):s);
      wd.ex[0].sets[1].w='125';WS.lastIn=0;CB({eventType:'UPDATE',new:{id:SV.log.id,user_id:'u1',rev:2}})}""")
    pg.wait_for_timeout(300)
    st=pg.evaluate("({ex:wd.ex.map(e=>e.n+':'+e.sets.map(s=>s.w+'x'+s.r).join(',')),hl:document.querySelectorAll('.sr.hl').length,rev:WS.rev})")
    chk('다른 기기 수정 합치기',st['ex']==['레그 프레스:100x12,125x10','스쿼트:70x10'],st)
    chk('고친 세트 강조',st['hl']>=1,st)
    pg.wait_for_timeout(1500)
    st=pg.evaluate("({sv:SV.sets.map(s=>s.exercise+s.weight_kg),rev:SV.log.rev})")
    chk('합친 내용 다시 저장',st['sv']==['레그 프레스100','레그 프레스125','스쿼트70'] and st['rev']==3,st)
    # 3) 겹침: 서버가 먼저 바뀌었는데(알림 안 옴) 내가 저장 -> 거절 -> 받아서 합치고 다시 저장
    pg.evaluate("""()=>{SV.log=Object.assign({},SV.log,{rev:4,notes:'트레이너 메모',updated_by:'t9'});wd.ex[1].sets[0].r='8';drawSets();document.querySelector('#sp').dispatchEvent(new Event('input',{bubbles:true}))}""")
    pg.wait_for_timeout(1800)
    st=pg.evaluate("({notes:SV.log.notes,form:$('#f_nt').value,rev:SV.log.rev,sq:SV.sets.filter(s=>s.exercise==='스쿼트').map(s=>s.reps)})")
    chk('겹침 처리',st['notes']=='트레이너 메모' and st['form']=='트레이너 메모' and st['sq']==[8] and st['rev']==5,st)
    # 4) 연결 끊김: 이 폰에 보관, 다시 연결되면 올림
    pg.evaluate("""()=>{SV.down=1;wd.ex[0].sets[0].r='15';document.querySelector('#sp').dispatchEvent(new Event('input',{bubbles:true}))}""")
    pg.wait_for_timeout(1500)
    st=pg.evaluate("({pill:$('#wsst').textContent,keep:Object.keys(localStorage).filter(k=>k.startsWith('wsync:')).length})")
    chk('연결 끊김 표시와 보관',st['pill'].startswith('연결 끊김') and st['keep']==1,st)
    pg.evaluate("SV.down=0;window.dispatchEvent(new Event('online'))");pg.wait_for_timeout(600)
    st=pg.evaluate("({reps:SV.sets[0].reps,keep:Object.keys(localStorage).filter(k=>k.startsWith('wsync:')).length,pill:$('#wsst').textContent})")
    chk('다시 연결되면 올림',st['reps']==15 and st['keep']==0 and st['pill']=='저장됨',st)
    # 5) 완료: 닫고 목록에 반영, 임시저장 없음
    pg.evaluate("""async()=>{document.querySelector('#sp .save[data-cl]').click();await new Promise(r=>setTimeout(r,500))}""")
    st=pg.evaluate("({hidden:$('#sh').hidden,ws:WS,list:S.workouts.length,sets:S.workouts[0].sets.length,draft:Object.keys(localStorage).filter(k=>k.startsWith('wdraft')).length})")
    chk('완료로 닫기',st['hidden'] and st['ws'] is None and st['list']==1 and st['sets']==3 and st['draft']==0,st)
    # 6) 창이 닫혀 있을 때 다른 기기 수정 -> 목록 기록 바뀜, 지우면 사라짐
    pg.evaluate("""()=>{SV.log=Object.assign({},SV.log,{rev:9});SV.sets=SV.sets.concat([{exercise:'런지',set_no:1,drop_no:0,weight_kg:10,reps:12,created_at:new Date(Date.now()+99).toISOString()}]);CB({eventType:'UPDATE',new:{id:SV.log.id,user_id:'u1',rev:9}})}""")
    pg.wait_for_timeout(300)
    chk('닫혀 있을 때 반영',pg.evaluate("S.workouts[0].sets.length")==4)
    pg.evaluate("CB({eventType:'DELETE',old:{id:SV.log.id}})");pg.wait_for_timeout(100)
    chk('지우면 사라짐',pg.evaluate("S.workouts.length")==0)
    # 7) 수정 화면 열기: 바꾸지 않으면 저장 안 함
    pg.evaluate("""()=>{S.workouts=[{id:'w2',d:day,y:['웨이트'],g:[],b:['하체'],n:'스쿼트',k:0,c:'',notes:'',rev:3,sets:[{n:'스쿼트',no:1,w:50,r:5,dn:0,c:''}],cardio:[]}];SV.log={id:'w2',user_id:'u1',log_date:day,kinds:['웨이트'],categories:[],parts:['하체'],main_exercise:'스쿼트',calories:0,rev:3,created_at:new Date().toISOString()};
      SV.sets=[{exercise:'스쿼트',set_no:1,drop_no:0,weight_kg:50,reps:5,created_at:new Date().toISOString()}];SV.cardio=[];SV.calls=0;wForm(S.workouts[0])}""")
    pg.wait_for_timeout(600)
    pg.evaluate("document.querySelector('#sp').dispatchEvent(new Event('input',{bubbles:true}))");pg.wait_for_timeout(1400)
    st=pg.evaluate("({calls:SV.calls,pill:$('#wsst').textContent,title:$('#sp h2 span').textContent})")
    chk('안 바꾸면 저장 안 함',st['calls']==0 and st['pill']=='저장됨' and st['title']=='운동 수정',st)
    print('페이지 오류:',errs)
