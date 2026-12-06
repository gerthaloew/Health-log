# 모든 화면 시험(tests/smokeNN.py)을 차례로 돌려서 실패한 것만 알려 줘요.
#   python3 run_all.py            -> 하나라도 실패하면 종료 코드 1
#   python3 run_all.py --warn     -> 실패해도 종료 코드 0 (GitHub 경고로만 표시, 사파리 엔진 시험용)
#   PW_BROWSER=webkit python3 run_all.py --warn   -> 사파리와 같은 엔진(WebKit)으로 돌리기
# 실패 기준: 프로그램이 오류로 끝나거나, 출력에 '오류: [내용]'이 있을 때 (알려진 예외는 아래 목록)
import glob,os,re,subprocess,sys,time
root=os.path.dirname(os.path.abspath(__file__))
url='file://'+root+'/testbuild/index.html'
SKIP={'smoke20'}                 # 다른 인자가 필요한 별도 시험
OUT_ERR_OK={'smoke28','smoke39'} # 알려진 안내 메시지가 출력에 나오는 시험 (샌드박스 네트워크, 가짜 응답)
WEBKIT_SKIP={'smoke4':'사파리 엔진에는 알림 API가 없어 시험용 설정이 안 맞아요','smoke40':'사파리 엔진은 Touch 객체를 직접 만들 수 없어 시험을 못 돌려요'} # 앱 문제가 아니라 시험 환경 차이
warn='--warn' in sys.argv
ci=os.environ.get('GITHUB_ACTIONS')=='true'
subprocess.run([sys.executable,root+'/tests/build_test.py'],check=True,stdout=subprocess.DEVNULL)
files=sorted(glob.glob(root+'/tests/smoke[0-9]*.py'),key=lambda f:int(re.search(r'smoke(\d+)',f).group(1)))
bad=[];t0=time.time()
for f in files:
    name=os.path.basename(f)[:-3]
    if name in SKIP: continue
    if os.environ.get('PW_BROWSER')=='webkit' and name in WEBKIT_SKIP: print('건너뜀',name,'-',WEBKIT_SKIP[name]); continue
    try:
        r=subprocess.run([sys.executable,f,url],capture_output=True,text=True,timeout=180)
        out=(r.stdout or '')+(r.stderr or ''); code=r.returncode
    except subprocess.TimeoutExpired:
        out='시간 초과(180초)';code=124
    why=None
    if code!=0: why='종료 코드 %d: %s'%(code,out.strip().splitlines()[-1][:160] if out.strip() else '')
    elif name not in OUT_ERR_OK and re.search(r'오류: \[[^\]]',out): why='출력에 오류: '+re.search(r'오류: \[[^\]]*\]?',out).group(0)[:160]
    if why:
        bad.append((name,why)); print('실패',name,why)
        if ci: print('::%s title=%s::%s'%('warning' if warn else 'error',name,why.replace('\n',' ')))
    else: print('통과',name)
print('\n총 %d개 중 실패 %d개 (%.0f초)'%(len(files)-len(SKIP&{os.path.basename(x)[:-3] for x in files}),len(bad),time.time()-t0))
sys.exit(0 if (warn or not bad) else 1)
