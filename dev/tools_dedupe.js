// 같은 이름으로 여러 번 선언된 함수 중 마지막(실제로 쓰이는) 것만 남기고 지워요
let acorn;try{acorn=require('/opt/npm-tools/node_modules/acorn')}catch(e){acorn=require('acorn')}const fs=require('fs'),path=require('path');
const dir='/home/claude/work/site/js/';
const files=fs.readdirSync(dir).filter(f=>/^\d\d-.*\.js$/.test(f)&&f!=='99-boot.js').sort();
const src={},decls=[];
for(const f of files){src[f]=fs.readFileSync(dir+f,'utf8');const ast=acorn.parse(src[f],{ecmaVersion:'latest',sourceType:'script'});
 for(const n of ast.body)if(n.type==='FunctionDeclaration')decls.push({f,name:n.id.name,s:n.start,e:n.end});}
const by={};decls.forEach(d=>(by[d.name]=by[d.name]||[]).push(d));
const all=Object.values(src).join('\n');
const apply=process.argv[2]==='apply';const del={};
for(const [name,arr] of Object.entries(by)){if(arr.length<2)continue;
 // 다른 곳에서 이 함수를 변수로 붙잡거나 다시 할당하면 건드리지 않아요
 const force=(process.env.FORCE||'').split(',').includes(name);const cap=!force&&new RegExp('(=|\\()\\s*'+name+'\\s*[;,)]|\\b'+name+'\\s*=\\s*(async\\s+)?function').test(all);
 if(cap){console.log('건너뜀(붙잡힘/재할당):',name);continue}
 arr.slice(0,-1).forEach(d=>{(del[d.f]=del[d.f]||[]).push(d);console.log('삭제:',name,d.f,'길이',d.e-d.s)});}
if(apply){for(const [f,arr] of Object.entries(del)){let s=src[f];arr.sort((a,b)=>b.s-a.s).forEach(d=>{let e=d.e;while(s[e]==='\n'&&s[e+1]==='\n')e++;s=s.slice(0,d.s)+s.slice(e+(s[e]==='\n'?1:0))});fs.writeFileSync(dir+f,s)};console.log('적용 완료')}
