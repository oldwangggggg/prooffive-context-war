// Bundle only the public demo and deterministic engine, never local credentials.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8')
const files=['index.html','fixtures/demo.json','fixtures/holdout.json','fixtures/report.json']
const assets=Object.fromEntries(files.map(f=>['/'+f,read(f)]))
const engine=['src/language.js','src/engine.js'].map(file=>read(file).replace(/^import .*$/gm,'')).join('\n')
const handler=read('api/context-war.js').replace(/^import .*$/gm,'').replace('export default','')
const source=engine+'\n'+handler+'\nconst assets='+JSON.stringify(assets)+';\n'+`
function review(packet,mode){
  return {engine:mode==='flash'?'fallback-unconfigured':'local',result:solve(packet)}
}
export default {
 async fetch(request){
   const path=new URL(request.url).pathname
   if(path==='/api/context-war'){
     const body=await request.text()
     if(body.length>128000)return new Response('Too large',{status:413})
     const headers=new Headers()
     let status,output
     await handler({method:request.method,headers:Object.fromEntries(request.headers),body},{
       setHeader:(k,v)=>headers.set(k,v),
       writeHead:(s,h)=>{status=s;for(const [k,v] of Object.entries(h))headers.set(k,v)},
       end:s=>output=s
     })
     return new Response(output,{status,headers})
   }
   const file=path==='/'?'/index.html':path
   if(!Object.hasOwn(assets,file))return new Response('Not found',{status:404})
   return new Response(assets[file],{headers:{'Content-Type':file.endsWith('html')?'text/html; charset=utf-8':'application/json'}})
 }
}`
mkdirSync('dist/server',{recursive:true})
writeFileSync('dist/server/index.js',source)
mkdirSync('dist/.openai',{recursive:true})
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
const worker=(await import('../dist/server/index.js')).default
const response=await worker.fetch(new Request('https://example.org/api/context-war',{method:'POST',body:assets['/fixtures/demo.json']}))
const result=await response.json()
if(result.decision!=='eligible'||result.evidence.join()!=='D1,D3,D5')throw Error('Worker demo failed')
