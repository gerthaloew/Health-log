// 죽은 코드 찾기: 어디에서도 쓰이지 않는 함수/변수 (이름이 전체 파일에서 한 번만 나오는 것)
let acorn;try{acorn=require('/opt/npm-tools/node_modules/acorn')}catch(e){acorn=require('acorn')}const fs=require('fs');
const dir='/home/claude/work/site/js/';
const files=fs.readdirSync(dir).filter(f=>/\.js$/.test(f)).sort();
const src={};files.forEach(f=>src[f]=fs.readFileSync(dir+f,'utf8'));
const all=Object.values(src).join('\n')+fs.readFileSync('/home/claude/work/site/index.html','utf8');
const cnt=n=>(all.match(new RegExp('(?<![\\w$])'+n.replace(/\$/g,'\\$')+'(?![\\w$])','g'))||[]).length;
const res=[];
for(const f of files){const ast=acorn.parse(src[f],{ecmaVersion:'latest',sourceType:'script'});
 for(const n of ast.body){
  if(n.type==='FunctionDeclaration'){if(cnt(n.id.name)<=1)res.push({f,name:n.id.name,kind:'함수',s:n.start,e:n.end})}
  else if(n.type==='VariableDeclaration'&&n.declarations.length===1&&n.declarations[0].id.type==='Identifier'){const nm=n.declarations[0].id.name;if(cnt(nm)<=1)res.push({f,name:nm,kind:'변수',s:n.start,e:n.end})}
 }}
res.forEach(r=>console.log(r.kind,r.name,r.f,'('+(r.e-r.s)+'자)'));
if(process.argv[2]==='apply'){const by={};res.forEach(r=>(by[r.f]=by[r.f]||[]).push(r));
 for(const [f,a] of Object.entries(by)){let s=src[f];a.sort((x,y)=>y.s-x.s).forEach(r=>{let e=r.e;if(s[e]===';')e++;if(s[e]==='\n')e++;s=s.slice(0,r.s)+s.slice(e)});fs.writeFileSync(dir+f,s)}console.log('삭제 완료',res.length)}
