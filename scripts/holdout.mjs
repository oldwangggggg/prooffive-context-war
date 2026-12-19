import {solve} from '../src/engine.js'
import {score} from '../src/score.js'
import {writeFileSync} from 'node:fs'
const report={n:0,correct:0,full:0,total:0,misses:{}}
for(let i=0;i<40;i++){
 const cut=70+i%21
 const rule='Zenith eligibility criteria: attendance at least '+cut+'%; no more than 1 pending backlog.'
 const ok='Transcript: Kavya attendance '+cut+'%.', fail='Kavya attendance '+(cut-1)+'%.'
 const back='Kavya has one active backlog.'
 const sets=[
 ['equal','eligible','012',rule,ok,back],
 ['lower','ineligible','01',rule,fail],
 ['partial','insufficient_info','0',rule,ok],
 ['conflict','insufficient_info','013',rule,ok,back,fail],
 ['abolished','eligible','023',rule,fail,back,'Official correction to Z1: '+ok],
 ['decimal','eligible','01','Zenith requires CGPA not below 7.75.','Kavya has CGPA 7.75/10.'],
 ['branch','eligible','01','Zenith final policy: eligible branches ECE or IT.','Kavya department: IT.'],
 ['current','eligible','01','Zenith requires no active backlogs.','Kavya has no current backlogs.'],
 ['alternative','eligible','02','Zenith requires CGPA 9 or attendance at least '+cut+'%.','Kavya CGPA 8.',ok],
 ['denial','ineligible','01','Zenith policy: fewer than two pending backlogs.','Kavya has two pending backlogs.']
 ]
 for(const [family,decision,ids,...texts] of sets){
  const documents=Array.from({length:30},(_,j)=>({id:'Z'+j,text:texts[j]??['Draft Zenith requires CGPA 10.','Group chat: Kavya has 5 active backlogs.','Amit attendance 15%.','Campus hall '+i][(i+j)%4]}))
  documents.push(...documents.splice(0,i%30))
  const r=solve({question:'Can Kavya join Zenith?',documents})
  const points=score(r,decision,[[...ids].map(id=>'Z'+id)],documents)
  report.n++;report.correct+=Number(r.decision===decision);report.full+=Number(points===100);report.total+=points
  if(points!==100)report.misses[family]=(report.misses[family]||0)+1
 }
}
console.log(report)
if(process.argv.includes('--save'))writeFileSync('fixtures/holdout.json',JSON.stringify(report,null,2)+'\n')
