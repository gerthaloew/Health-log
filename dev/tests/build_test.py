# site/ 폴더를 복사해서 supabase 가짜(mock)로 바꾼 시험용 폴더(testbuild/)를 만들어요
import shutil,os
root='/home/claude/work'
d=root+'/testbuild'
shutil.rmtree(d,ignore_errors=True);shutil.copytree(root+'/site',d)
h=open(d+'/index.html',encoding='utf-8').read()
cdn='<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.110.9"></script>'
assert cdn in h
h=h.replace(cdn,open(root+'/tests/mock.html',encoding='utf-8').read())
open(d+'/index.html','w',encoding='utf-8').write(h)
print('ok')
