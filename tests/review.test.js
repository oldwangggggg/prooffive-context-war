import test from 'node:test'
import assert from 'node:assert/strict'
import {review} from '../src/review.js'
import {solve} from '../src/engine.js'
import {packet} from '../fixtures/cases.js'

const p='Nexa requires CGPA 8 unless the registrar grants an individual waiver. Zero active backlogs are mandatory for everyone.'
const grant='Registrar grants Asha a CGPA waiver for Nexa.'
const input=packet([p,'Asha CGPA 7',grant,'Asha has zero active backlogs'])
const local=solve(input)
const citation={id:'D1',quote:'Nexa requires CGPA 8'}
const reply=citations=>async()=>({ok:true,json:async()=>({choices:[{finish_reason:'stop',message:{content:JSON.stringify({decision:'eligible',citations})}}]})})
test('auto routes exceptions and explicitly disables thinking',async()=>{
 const response=await review(input,'auto',async(url,options)=>{
   assert.equal(url,'https://api.deepseek.com/chat/completions')
   const body=JSON.parse(options.body)
   assert.equal(body.model,'deepseek-flash')
   assert.deepEqual(body.thinking,{type:'disabled'})
   assert.ok(!body.messages[1].content.includes('case_id'))
   return reply([citation,{id:'D3',quote:grant},{id:'D4',quote:'zero active backlogs'}])()
 },'fake')
 assert.equal(response.engine,'deepseek-flash')
 assert.deepEqual(response.result,local)
})
for(const [name,request] of Object.entries({
 timeout:async()=>{throw new DOMException('','TimeoutError')},
 quota:async()=>({ok:false,status:429}),
 malformed:async()=>({ok:true,json:()=>({})}),
 unknown:reply([{...citation,id:'D77'}]),
 duplicate:reply([citation,citation]), empty:reply([]),
 fabricated:reply([{...citation,quote:'made up'}])
}))test('safe fallback: '+name,async()=>{
 const r=await review(input,'flash',request,'fake')
 assert.match(r.engine,/^fallback/)
 assert.deepEqual(r.result,local)
})
test('local and unconfigured modes never call provider',async()=>{
 let calls=0
 for(const [mode,key] of [['local','fake'],['flash','']])await review(input,mode,()=>calls++,key)
 assert.equal(calls,0)
})
test('waiver is scoped to applicant and drive',()=>{
 assert.deepEqual(local,{decision:'eligible',evidence:['D1','D3','D4']})
 for(const other of ['Registrar grants Ravi a CGPA waiver for Nexa.','Registrar grants Asha a CGPA waiver for Delta.','Asha requested a waiver.']){
   assert.equal(solve(packet([p,'Asha CGPA 7',other,'Asha has zero active backlogs'])).decision,'insufficient_info')
 }
 assert.deepEqual(solve(packet([p,'Asha CGPA 7',grant,'Asha has one active backlog'])),{decision:'ineligible',evidence:['D1','D4']})
})
test('relative corrections resolve in reverse id order',()=>{
 const x=packet(['Nexa requires CGPA 7','Official correction to D3: now 7.8','Official correction to D4: now 6.5','Asha CGPA 5'])
 assert.deepEqual(solve(x),{decision:'eligible',evidence:['D1','D2','D3','D4']})
})
test('threshold grid with separate and shared proof records',()=>{
 for(const cutoff of [6,6.5,7,7.25,8])for(const delta of [-0.01,0,0.01])for(const backlog of [0,1])for(const together of [true,false]){
   const g='Asha CGPA '+(cutoff+delta).toFixed(2), b='Asha has '+backlog+' active backlogs'
   const data=packet(['Nexa requires CGPA >= '+cutoff+' and no active backlogs',...(together?[g+' and '+b]:[g,b])])
   const result=solve(data)
   assert.equal(result.decision,delta>=0&&!backlog?'eligible':'ineligible')
   assert.equal(result.evidence.length,together||delta<0||backlog?2:3)
 }
})
