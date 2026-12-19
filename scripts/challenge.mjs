import {packet,E,I,U} from '../fixtures/cases.js'
import {solve} from '../src/engine.js'
import {score} from '../src/score.js'
const g='Asha has CGPA 7.5', b='Asha has no active backlogs', bad='Asha has two outstanding arrears'
const p='Nexa requires CGPA 7.5 and no active backlogs.'
const m='Nexa requires (CGPA >= 8 or attendance >= 90%) and zero pending backlogs.'
const a='Asha attendance 95%', low='Asha attendance 82%'
const branch='Nexa final policy: eligible branches are CSE, IT and ECE. Minimum CGPA 7.'
const cs='Registrar: Asha studies Computer Science and Engineering.'
const batch='Nexa requires batch of 2027 and at least 75% attendance.'
const cases=[
[E,'123',p,'Asha cumulative GPA: 7.5 out of 10.','Registrar: Asha is backlog-free.'],
[I,'13',p,g,bad],[E,'123',p,g,'Asha cleared all backlogs.'],
[U,'1',p,g,'Asha cleared one past backlog.'],
[I,'12','Nexa requires CGPA strictly greater than 7.5',g],
[E,'12','Nexa requires CGPA greater than or equal to 7.5',g],
[I,'12','Nexa requires fewer than two backlogs','Asha has 2 active backlogs'],
[E,'123',branch,cs,g],[I,'12',branch,'Asha branch: ME',g],[U,'1',branch,g],
[E,'123',batch,'Asha graduating class of 2027',a],[I,'12',batch,'Asha batch: 2026',a],
[E,'134',m,g,a,b],[I,'14',m,g,a,bad],[I,'123',m,g,low,b],[U,'1',m,g,a],
[I,'13',p,g,'Asha has 1 active backlog','Draft Nexa rule: no backlogs'],
[E,'123',p,g,b,'Ravi has CGPA 3','Official correction to D4: Ravi has CGPA 4'],
[E,'123',p,g,b,'Asha says her CGPA is 6.2'],
[E,'123',p,g,b,'Final policy for Delta: CGPA 9'],
[E,'134',p,'Asha CGPA 5',b,'Official correction to D2: CGPA is 7.5, not 5'],
[E,'123',p,'Transcript: Asha CGPA 7.5 (2026)',b],
[I,'13',p,g,'Asha active backlogs: three'],
[E,'123',p,g,'Registrar: Asha has nil live backlogs'],
[I,'13',p,g,'Asha has 1 active backlog','Asha has no history of backlogs'],
[U,'1','Nexa requires CGPA 8 unless a waiver is approved.',g],
[E,'123','Nexa requires CGPA 7.5 or higher and attendance 90% or above.',g,a],
[I,'13','Nexa requires CGPA 7.5 or higher and attendance 90% or above.',g,low],
]
let correct=0, total=0
for(const [i,[decision,refs,...texts]] of cases.entries()){
 const input=packet(texts), result=solve(input)
 const s=score(result,decision,[[...refs].map(n=>'D'+n)],input.documents)
 total+=s; correct+=Number(result.decision===decision)
 if(s<100)console.log(i+1,result.decision,result.evidence.join(','))
}
console.log({correct,count:cases.length,average:total/cases.length})
if(total!==100*cases.length)process.exitCode=1
