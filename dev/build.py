# site/ 폴더(분리된 파일)를 index.html 한 개로 합쳐요 -> GitHub에는 이 파일 하나만 올리면 돼요
import re,glob,os
root='/home/claude/work/site'
h=open(root+'/index.html',encoding='utf-8').read()
css=open(root+'/css/style.css',encoding='utf-8').read()
h=h.replace('<link rel="stylesheet" href="css/style.css?v=1">','<style>\n'+css+'</style>')
def inline(m):
    js=open(root+'/'+m.group(1),encoding='utf-8').read()
    assert '</script' not in js
    return '<script type="text/app">\n'+js+'</script>'
h=re.sub(r'<script src="(js/[^"?]+)\?v=1"></script>',inline,h)
# 외부 라이브러리(supabase)를 화면을 막지 않고 불러와요: 한 곳이 느리거나 막혀 있으면 다른 곳에서 받고, 모두 안 되면 안내를 보여줘요
CDN='<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.110.9"></script>'
assert CDN in h
h=h.replace(CDN,'')
LOADER=open(root+'/loader.js',encoding='utf-8').read()
h=h.replace('<script src="foods2.js?v=3" defer></script>','<!--SBMOCK--><script>\n'+LOADER+'</script>\n<script src="foods2.js?v=3" defer></script>')
assert '<!--SBMOCK-->' in h
import hashlib
h=h.replace('<head>','<head><meta name="build" content="'+hashlib.md5(h.encode()).hexdigest()[:10]+'">',1)
out='/mnt/user-data/outputs/health-app/index.html'
open(out,'w',encoding='utf-8').write(h)
open('/home/claude/work/bundle.html','w',encoding='utf-8').write(h)
print('built',len(h))
# 알림(PWA)에 필요한 파일도 함께 내보내요
import shutil
for f in ['sw.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','foods2.js']:
    shutil.copy(root+'/'+f,'/mnt/user-data/outputs/health-app/'+f)
print('static copied')
