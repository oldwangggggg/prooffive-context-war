import {review} from '../src/review.js'
import {packet} from '../fixtures/cases.js'
import {score} from '../src/score.js'
if(!process.env.DEEPSEEK_API_KEY)throw Error('Use node --env-file=.env scripts/live.mjs')
const policy='Nexa requires CGPA 8 unless the registrar grants an individual waiver. Zero active backlogs are mandatory for everyone.'
const cases=[
 ['eligible','1234',policy,'Asha CGPA 7.4','Registrar grants Asha a CGPA waiver for Nexa.','Asha has zero active backlogs.'],
 ['ineligible','14',policy,'Asha CGPA 7.4','Registrar grants Asha a CGPA waiver for Nexa.','Asha has one active backlog.'],
 ['eligible','145','Nexa requires CGPA 7 and no active backlogs.','Asha CGPA 8','Official correction to D2: Asha CGPA 6','Registrar correction to D3: Asha CGPA 7.2','Asha has zero active backlogs.'],
 ['insufficient_info','123','Nexa requires CGPA 7.','Official transcript: Asha CGPA 8.','Official transcript: Asha CGPA 6.']
]
for(const [decision,refs,...texts] of cases){
  const input=packet(texts)
  const {engine,result}=await review(input)
  const points=score(result,decision,[[...refs].map(n=>'D'+n)],input.documents)
  console.log(engine,result,points)
  if(engine!=='deepseek-flash'||result.decision!==decision)process.exitCode=1
}
