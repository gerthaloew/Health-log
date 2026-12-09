# 사용법: python3 tools_wrap2.py 파일 줄번호 [최대길이=150]
# 데이터 목록처럼 긴 줄을 따옴표 밖의 쉼표 뒤에서 줄바꿈해요(코드에서 줄바꿈은 의미가 없어요). 지운 결과가 원래 줄과 같은지, 문법 오류가 없는지 확인해요.
import sys,subprocess
f,ln=sys.argv[1],int(sys.argv[2]);mx=int(sys.argv[3]) if len(sys.argv)>3 else 150
txt=open(f,encoding='utf-8').read();L=txt.split('\n');s=L[ln-1]
out=[];cur='';q=None;i=0;depth=0
while i<len(s):
    c=s[i];cur+=c
    if q:
        if c=='\\' and i+1<len(s):cur+=s[i+1];i+=1
        elif c==q:q=None
    else:
        if c in '\'"`':q=c
        elif c in '{[(':depth+=1
        elif c in '}])':depth-=1
        elif c==',' and depth>=1 and len(cur)>=mx-30 and q is None:out.append(cur);cur=''
    i+=1
out.append(cur)
assert ''.join(out)==s
L[ln-1]='\n'.join(out);open(f,'w',encoding='utf-8').write('\n'.join(L))
if subprocess.run(['node','--check',f],capture_output=True).returncode:
    open(f,'w',encoding='utf-8').write(txt);sys.exit('문법 오류라 되돌림')
print(len(out),'줄로 나눔; 가장 긴 줄',max(map(len,out)))
