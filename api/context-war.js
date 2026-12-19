import {review} from '../src/review.js'
export default async function handler(req,res) {
  function send(status,data) {
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
    res.end(JSON.stringify(data))
  }
  if(req.method!=='POST') return send(405,{error:'POST required'})
  let payload
  try {
    payload=req.body
    if(payload===undefined) {
      let data=''
      req.setEncoding('utf8')
      for await(const chunk of req) {
        data+=chunk
        if(data.length>1000000) return send(413,{error:'Payload too large'})
      }
      payload=data
    }
    if(typeof payload==='string') payload=JSON.parse(payload)
  } catch {return send(400,{error:'Invalid JSON'})}
  const {case_id,caseId,question,documents}=payload||{}
  const valid=s=>typeof s==='string' && s.trim().length>0
  if(!valid(case_id??caseId)||!valid(question)||!Array.isArray(documents)||!documents.length||documents.length>100||
    documents.some(d=>!valid(d?.id)||!valid(d.text??d.content))) return send(400,{error:'Expected case_id, question and documents with id and text'})
  const ids=new Set(documents.map(d=>d.id))
  if(question.length>2048||documents.some(d=>d.id.length>128||(d.text??d.content).length>4096))return send(413,{error:'Record too large'})
  if(ids.size!==documents.length) return send(400,{error:'Duplicate document IDs'})
  try {
    const {result,engine,audit}=await review({question,documents:documents.map(d=>({id:d.id,text:d.text??d.content}))},req.headers?.['x-review-mode'])
    if(audit)res.setHeader('X-Review-Audit',JSON.stringify(audit))
    res.setHeader('X-Review-Engine',engine)
    const e=result.evidence
    if(!e.length||e.length>5||new Set(e).size!==e.length||!e.every(id=>ids.has(id))) throw Error()
    send(200,result)
  } catch {send(500,{error:'Decision failed'})}
}
