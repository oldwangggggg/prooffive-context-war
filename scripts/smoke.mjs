import assert from 'node:assert/strict'
import demo from '../fixtures/demo.json' with {type:'json'}
const base=process.argv[2]||'http://127.0.0.1:3000'
const url=base+'/api/context-war'
const post=body=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Review-Mode':'local'},body})
assert.match(await (await fetch(base)).text(),/ProofFive/)
assert.equal((await fetch(url)).status,405)
assert.equal((await post('{')).status,400)
assert.equal((await post(JSON.stringify({...demo,documents:[demo.documents[0],demo.documents[0]]}))).status,400)
const cases=[[demo.documents,'eligible',['D1','D3','D5']],[demo.documents.slice(0,-1),'insufficient_info',['D1']],[[...demo.documents,{id:'D6',text:'Official correction to D3: Asha now has a CGPA of 6.9.'}],'ineligible',['D1','D6']]]
const times=await Promise.all(Array.from({length:60},async(_,i)=>{
  const [documents,decision,evidence]=cases[i%3]
  const t=performance.now()
  const res=await post(JSON.stringify({...demo,documents}))
  assert.equal(res.status,200)
  assert.deepEqual(await res.json(),{decision,evidence})
  return performance.now()-t
}))
times.sort((a,b)=>a-b)
console.log('60/60 concurrent requests passed. P50/P95 ms:',Math.round(times[29]),Math.round(times[56]))
