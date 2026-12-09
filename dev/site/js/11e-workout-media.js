/* ===== 운동 사진·영상: 종목 카드마다 붙이기 / 눌러서 크게 보기 / 삭제. 사진은 자동으로 줄이고, 영상은 30초·30MB까지 ===== */
const MX_MAX=30*1024*1024,MX_SEC=30;
const mxOne=(x,m)=>`<button type="button" class="mth" data-a="mxview" data-w="${x.id}" data-m="${m.id}" aria-label="${m.kind==='video'?'영상':'사진'} 크게 보기">${m.url?(m.kind==='video'?`<video src="${m.url}#t=0.1" preload="metadata" muted playsinline></video><i class="mpl">▶</i>`:`<img src="${m.url}" alt="">`):'<span class="mld"></span>'}</button>`;
function mxInner(x,n){return(x.media||[]).filter(m=>m.ex===n).map(m=>mxOne(x,m)).join('')+(isRO()?'':`<button type="button" class="mth mxadd" data-a="mxadd" data-w="${x.id}" data-n="${esc(n)}">＋<small>사진·영상</small></button>`)}
function mxStrip(x,n){const has=(x.media||[]).some(m=>m.ex===n);return has||!isRO()?`<div class="mxs" data-w="${x.id}" data-n="${esc(n)}">${mxInner(x,n)}</div>`:''}
function mxGeneral(x){const has=(x.media||[]).some(m=>m.ex==='');return has||!isRO()?`<h3 class="wsec">운동 영상·사진</h3><div class="mxs" data-w="${x.id}" data-n="">${mxInner(x,'')}</div>`:''}
function mxFill(x){document.querySelectorAll('.mxs[data-w="'+x.id+'"]').forEach(e=>{e.innerHTML=mxInner(x,e.dataset.n)})}
async function mxSign(x){const ms=(x.media||[]).filter(m=>!m.url);if(!ms.length)return;try{const r=await sb.storage.from('workout-media').createSignedUrls(ms.map(m=>m.path),3600);(r.data||[]).forEach(u=>{const m=ms.find(y=>y.path===u.path);if(m&&u.signedUrl)m.url=u.signedUrl});mxFill(x)}catch(e){}}
const mxLen=f=>new Promise(ok=>{const v=document.createElement('video'),u=URL.createObjectURL(f);v.preload='metadata';v.onloadedmetadata=()=>{URL.revokeObjectURL(u);ok(v.duration)};v.onerror=()=>{URL.revokeObjectURL(u);ok(0)};v.src=u});
async function mxUpload(fs,wid,n){const x=S.workouts.find(y=>String(y.id)===String(wid));if(!x||isRO())return;let ok=0;
for(const f of fs){try{const vid=/^video\//.test(f.type);let blob=f,ext,ct=f.type;
if(vid){if(f.size>MX_MAX){toast('영상은 30MB까지 올릴 수 있어요');continue}const L=await mxLen(f);if(L>MX_SEC+0.5){toast('영상은 30초까지 올릴 수 있어요');continue}ext=f.name&&f.name.includes('.')?f.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,4)||'mp4':'mp4';if(!ct)ct='video/mp4'}
else{blob=await shrinkBlob(f);ext='jpg';ct='image/jpeg'}
toast('올리는 중...');const path=OID()+'/w/'+x.id+'/'+Date.now()+'-'+ok+'.'+ext,u=await sb.storage.from('workout-media').upload(path,blob,{contentType:ct});if(u.error)throw u.error;
const r=await sb.from('workout_media').insert({workout_id:x.id,user_id:OID(),exercise:n||null,kind:vid?'video':'photo',path}).select().single();if(r.error){await sb.storage.from('workout-media').remove([path]);throw r.error}
x.media=(x.media||[]).concat([{id:r.data.id,ex:n||'',kind:r.data.kind,path,ts:Date.parse(r.data.created_at)||0}]);ok++}catch(e){toast('올리지 못했어요: '+em(e.message||'연결을 확인해 주세요'))}}
if(ok){toast(ok+'개 올렸어요');await mxSign(x);mxFill(x)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a=mxadd],[data-a=mxview],[data-a=mxclose],[data-a=mxdel]');if(!b)return;const a=b.dataset.a;
if(a==='mxadd'){if(isRO())return;let i=$('#mxf');if(!i){i=document.createElement('input');i.type='file';i.id='mxf';i.multiple=true;i.accept='image/*,video/*';i.hidden=true;document.body.appendChild(i);i.addEventListener('change',()=>{const fs=[...i.files],w=i.dataset.w,n=i.dataset.n;i.value='';if(fs.length)mxUpload(fs,w,n)})}i.dataset.w=b.dataset.w;i.dataset.n=b.dataset.n||'';i.click();return}
if(a==='mxclose'){const o=$('#mxl');if(o){const v=o.querySelector('video');if(v)v.pause();o.remove()}return}
const x=S.workouts.find(y=>String(y.id)===String(b.dataset.w));if(!x)return;
if(a==='mxview'){const m=(x.media||[]).find(y=>String(y.id)===b.dataset.m);if(!m||!m.url)return toast('잠시 후 다시 눌러 주세요');const o=document.createElement('div');o.id='mxl';o.className='mxl';o.innerHTML=`<div class="mxb">\
<button type="button" class="mxc" data-a="mxclose">닫기</button>${isRO()?'':`<button type="button" class="mxc mxd" data-a="mxdel" data-w="${x.id}" \
data-m="${m.id}">삭제</button>`}</div>${m.kind==='video'?`<video src="${m.url}" controls autoplay playsinline>\
</video>`:`<img src="${m.url}" alt="">`}`;document.body.appendChild(o);return}
if(a==='mxdel'){if(isRO())return;if(!b.dataset.ok){b.dataset.ok='1';b.textContent='한 번 더 누르면 삭제';return}
const m=(x.media||[]).find(y=>String(y.id)===b.dataset.m);if(!m)return;(async()=>{try{const r=await sb.from('workout_media').delete().eq('id',m.id);if(r.error)throw r.error;await sb.storage.from('workout-media').remove([m.path]);x.media=x.media.filter(y=>y.id!==m.id);const o=$('#mxl');if(o)o.remove();mxFill(x);toast('삭제했어요')}catch(e){toast('삭제하지 못했어요')}})()}});
