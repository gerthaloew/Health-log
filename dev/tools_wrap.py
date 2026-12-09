# 사용법: python3 tools_wrap.py 파일 줄번호 [최대길이=150]
# 긴 줄을 '><' 경계에서 줄바꿈해요. 따옴표/백틱 문자열 안의 '\'+줄바꿈은 "아무것도 아님"이라 화면에 나오는 글자는 그대로예요.
import sys,re
f,ln=sys.argv[1],int(sys.argv[2]);mx=int(sys.argv[3]) if len(sys.argv)>3 else 150
L=open(f,encoding='utf-8').read().split('\n');s=L[ln-1];out=[];cur=''
if s.lstrip().startswith('//') or '//' in re.sub(r"https?://",'',s): sys.exit('주석이 섞인 줄이라 건너뜀')
parts=s.split('><')
for i,p in enumerate(parts):
    piece=p if i==0 else '<'+p
    if i<len(parts)-1: piece+='>'
    if cur and len(cur)+len(piece)>mx: out.append(cur+'\\');cur=''
    cur+=piece
out.append(cur)
new='\n'.join(out);assert new.replace('\\\n','')==s
L[ln-1]=new;open(f,'w',encoding='utf-8').write('\n'.join(L))
print(len(out),'줄로 나눔; 가장 긴 줄',max(map(len,out)))
