import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import handler from './api/context-war.js'
const routes=new Map([['/','index.html'],['/fixtures/demo.json','fixtures/demo.json']])
createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  if(path==='/api/context-war') return handler(req,res)
  if(routes.has(path)) {
    try {
      const body=await readFile(new URL(routes.get(path),import.meta.url))
      res.setHeader('Content-Type',path==='/'?'text/html; charset=utf-8':'application/json')
      return res.end(body)
    } catch {}
  }
  res.writeHead(404).end()
}).listen(process.env.PORT||3000,process.env.HOST||'127.0.0.1',()=>console.log('ProofFive listening'))
