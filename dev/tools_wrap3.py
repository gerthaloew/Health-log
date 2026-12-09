# 사용법: python3 tools_wrap3.py 파일 줄번호 [최대길이=150]
# 코드가 길게 이어진 줄을 문자열·정규식 밖의 ; { } , 뒤에서 줄바꿈해요(코드에서 줄바꿈은 의미가 없어요).
# 지운 결과가 원래 줄과 같은지, 문법 오류가 없는지 확인하고 문제가 있으면 되돌려요.
import sys,subprocess
f,ln=sys.argv[1],int(sys.argv[2]);mx=int(sys.argv[3]) if len(sys.argv)>3 else 150
txt=open(f,encoding='utf-8').read();L=txt.split('\n');s=L[ln-1]
if '//' in s.replace('://',''):sys.exit('주석 의심 줄이라 건너뜀')
out=[];cur='';i=0;st=['code'];br=[0]  # st: code/'/"/tpl ; br: 코드 안 중괄호 깊이(템플릿 ${ } 구분)
prev=''  # 마지막 의미 있는 글자(정규식 판별용)
while i<len(s):
    c=s[i];m=st[-1];cur+=c
    if m in("'",'"'):
        if c=='\\':cur+=s[i+1];i+=1
        elif c==m:st.pop();prev='x'
    elif m=='tpl':
        if c=='\\':cur+=s[i+1];i+=1
        elif c=='`':st.pop();prev='x'
        elif c=='$' and s[i+1:i+2]=='{':cur+='{';i+=1;st.append('code');br.append(0)
    else:
        if c in'\'"':st.append(c)
        elif c=='`':st.append('tpl')
        elif c=='/' and prev in '(,=:[!&|?{};' and s[i+1:i+2] not in '/*':
            j=i+1;cls=False
            while j<len(s):
                if s[j]=='\\':j+=1
                elif s[j]=='[':cls=True
                elif s[j]==']':cls=False
                elif s[j]=='/' and not cls:break
                j+=1
            cur+=s[i+1:j+1];i=j;prev='x'
        elif c=='{':br[-1]+=1;prev=c
        elif c=='}':
            if br[-1]==0 and len(st)>1:st.pop();br.pop()
            else:br[-1]-=1;prev=c
        elif not c.isspace():prev=c
        if st[-1]=='code' and c in ';{},' and len(cur)>=mx-30 and not(c=='}' and s[i+1:i+2] in ')]`,;.'):
            # 템플릿 ${ } 안에서도 안전: 코드 위치
            if len(st)==1 or True: out.append(cur);cur=''
    i+=1
out.append(cur)
assert ''.join(out)==s
L[ln-1]='\n'.join(out);open(f,'w',encoding='utf-8').write('\n'.join(L))
if subprocess.run(['node','--check',f],capture_output=True).returncode:
    open(f,'w',encoding='utf-8').write(txt);sys.exit('문법 오류라 되돌림')
print(len(out),'줄로 나눔; 가장 긴 줄',max(map(len,out)))
