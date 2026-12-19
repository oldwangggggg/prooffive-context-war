import test from 'node:test'
import assert from 'node:assert/strict'
import {review} from '../src/review.js'
import {packet} from '../fixtures/cases.js'
const data=packet(['Nexa requires CGPA >= 7 and no active backlogs','Asha has CGPA 7','Asha has zero active backlogs','Office hours are 9 to 5'])
for(const [decision,indices,reason] of [
 ['eligible',[0,1,2,3],'shorter-proof'],['eligible',[0,1],'missing-support'],
 ['ineligible',[0,1],'rule-conflict'],['eligible',[0,1,2],'agreement']
]){
 test(reason,async()=>{
  const citations=indices.map(i=>({id:data.documents[i].id,quote:data.documents[i].text}))
  const request=async()=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({decision,citations})}}]})
  const {audit,result}=await review(data,'flash',request,'mock')
  assert.equal(audit.reason,reason)
  assert.deepEqual(result,{decision:'eligible',evidence:['D1','D2','D3']})
 })
}
