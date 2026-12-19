import {packet,E,I,U} from '../fixtures/cases.js'
import {score} from '../src/score.js'
import {solve} from '../src/engine.js'
const policy='Nexa requires CGPA of at least 8.0 and no active backlogs.'
const good='Official transcript: Asha has 8.2 CGPA.'
const poor='Asha has a CGPA of 7.99.'
const none='Asha has zero pending backlogs.'
const one='Asha has one pending backlog.'
const cases=[
 [E,'123',policy,good,none],
 [I,'12',policy,poor,none],
 [I,'13',policy,good,one],
 [U,'1',policy,good],
 [U,'123',policy,good,poor,none],
 [I,'12|13',policy,poor,one],
 [E,'124',policy,good,one,'Registrar correction to D3: Asha has no pending backlogs.'],
 [I,'14',policy,good,none,'Registrar correction to D2: CGPA is 7.5.'],
 [E,'123',policy,good,none,'Unofficial report: Asha has 4 backlogs.'],
 [E,'123',policy,good,none,'Nexa draft policy: CGPA 9.'],
 [E,'12','Nexa requires attendance >= 80%.','Asha attendance: 80%.'],
 [I,'12','Nexa requires attendance above 80%.','Asha attendance: 80%.'],
 [E,'12','Nexa requires graduation year 2027.','Asha graduation year: 2027.'],
 [I,'12','Nexa requires graduation year 2026.','Asha graduation year: 2027.'],
 [E,'12345',policy+' Minimum attendance 80%. Graduation year 2027.',good,none,'Asha attendance 88%.','Asha graduation year 2027.'],
 [E,'12','Nexa requires CGPA ≥ 8.2.',good],
 [I,'12','Nexa requires CGPA higher than 8.2.',good],
 [U,'1','Nexa requires a degree in engineering.',good],
 [E,'123',policy,good,none,"Ravi's CGPA is 3."],
 [U,'1',policy,good,'Asha cleared 2 historical backlogs.']
]
let total=0,correct=0
for(const [i,[decision,refs,...texts]] of cases.entries()){
  const input=packet(texts)
  const result=solve(input)
  const points=score(result,decision,refs.split('|').map(s=>[...s].map(n=>'D'+n)),input.documents)
  if(points<100)console.log('Case',i+1,result,points)
  total+=points
  correct+=Number(result.decision===decision)
}
console.log({correct,count:cases.length,average:total/cases.length})
if(total<100*cases.length)process.exitCode=1
