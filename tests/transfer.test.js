import {test} from 'node:test'
import assert from 'node:assert/strict'
import {solve} from '../src/engine.js'
const question='Does Mira qualify for Solis?'
const p='Solis requires CGPA >= 7 and (attendance >= 85% or zero active backlogs).'
const g='Mira CGPA: 7.1/10', a='Mira attendance: 85%', b='Mira has 1 pending backlog.'
const v='Solis final policy: minimum cumulative GPA is 7.25.'
const cases=[
 ['eligible',[0,1,2],p,g,a,b],
 ['ineligible',[0,1],p,'Mira CGPA: 6.99',a,b],
 ['insufficient_info',[0],p,g,b],
 ['ineligible',[0,2,3],p,g,'Mira attendance: 84.9%',b],
 ['eligible',[0,1],v,'Mira CGPA: 7.25','Solis draft requires CGPA 9'],
 ['ineligible',[0,2],v,'Mira CGPA: 7.25','Official correction to REC-11: Mira CGPA revised from 7.25 to 6.85'],
 ['insufficient_info',[0,1,2],v,g,'Mira CGPA: 8.1'],
 ['eligible',[0,1],v,'Mira CGPA: 8.1','Solis draft requires CGPA 9','Arun CGPA: 5.0'],
 ['eligible',[0,1,2],'Solis policy: eligible branches CSE or ECE and minimum attendance of 85%.','Mira department: ECE',a],
 ['ineligible',[0,1],'Solis policy: eligible branches CSE or ECE and minimum attendance of 85%.','Mira department: IT',a],
 ['eligible',[0,1],'Solis requires no more than two pending backlogs.','Mira has 2 backlogs'],
 ['ineligible',[0,1],'Solis requires attendance of 80% or more.','Mira attendance 79%']
]
for(const [i,[decision,ids,...texts]] of cases.entries()){
 test('transfer '+i,()=>{
   const documents=Array.from({length:30},(_,j)=>({id:'REC-'+(10+j),text:texts[j]??'WhatsApp: Mira CGPA 9.3'}))
   const evidence=ids.map(k=>documents[k].id)
   let seed=20261219+i
   for(let round=0;round<5;round++){
     for(let j=documents.length-1;j>0;j--){
       seed=(Math.imul(seed,1664525)+1013904223)>>>0
       const k=seed%(j+1)
       ;[documents[j],documents[k]]=[documents[k],documents[j]]
     }
     assert.deepEqual(solve({question,documents}),{decision,evidence})
   }
 })
}
