# 사용법: python3 tools_wrap.py 파일 줄번호 [최대길이=150]
# 긴 줄을 HTML 태그 경계(><, <b>, <br> 앞)나, 그래도 길면 띄어쓰기 뒤에서 줄바꿈해요.
# 줄 끝의 '\'+줄바꿈은 문자열 안에서 "아무것도 아님"이라 화면에 나오는 글자는 그대로예요(지운 결과가 원래 줄과 같은지 확인해요).
import sys,re
f,ln=sys.argv[1],int(sys.argv[2]);mx=int(sys.argv[3]) if len(sys.argv)>3 else 150
L=open(f,encoding='utf-8').read().split('\n');s=L[ln-1]
if s.lstrip().startswith('//') or '//' in re.sub(r"https?://",'',s): sys.exit('주석이 섞인 줄이라 건너뜀')
pts=sorted({m.start()+1 for m in re.finditer(r'><',s)}|{m.start() for m in re.finditer(r'<b>|<br>|<p[ >]',s)})
out=[];st=0;cur=0
def cut(a,b):
    # a..b 구간이 길면 띄어쓰기 뒤에서 더 자름
    while b-a>mx*1.5:
        k=s.rfind(' ',a+mx//2,a+mx)
        if k<0 or s[k-1]=='\\':break
        out.append(s[a:k+1]);a=k+1
    out.append(s[a:b])
last=0
for p in pts:
    if p-last>mx: cut(last,st if st>last else p);last=st if st>last else p
    st=p
cut(last,len(s))
# 짧은 조각은 합치기
rows=[];c=''
for r in out:
    if c and len(c)+len(r)>mx:rows.append(c);c=''
    c+=r
rows.append(c)
new='\\\n'.join(rows)
assert new.replace('\\\n','')==s and all(not r.endswith('\\') for r in rows)
L[ln-1]=new;open(f,'w',encoding='utf-8').write('\n'.join(L))
print(len(rows),'줄로 나눔; 가장 긴 줄',max(map(len,rows)))
