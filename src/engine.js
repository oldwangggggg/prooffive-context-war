import {normalize, branches, partition} from './language.js'
const tokens = /cgpa|(?:active |pending |current |standing )?backlogs?|attendance|graduation year|passing year|10th|12th/gi
const numbers = /\d+(?:\.\d+)?/g
const noise = /rumou?r|whatsapp|group chat|unofficial|ignore (?:all|previous)|hearsay|friend says|student claims|\b(?:says|claims|self[- ]reported|telegram|allegedly)\b/i
const rule = /policy|require|criteria|eligibility|minimum|must|cutoff|only students|final rules?|must satisfy|cut-off|eligible branches/i
const words = s => s.toLowerCase().match(/[a-z0-9_-]+/g) || []
function parse(text, policy) {
  const codes=branches(text)
  const result = codes.length?[{key:'branch',op:'in',value:codes.join('|')}]:[]
  for (const part of text.toLowerCase().replace(/or (higher|above|more)/g,'minimum').replace(/or (lower|less|below)/g,'maximum')
    .replace(/\b(no|zero|none)\b/g,'0').replace(/\bone\b/g,'1')
    .split(/[,;\n]|\.(?!\d)|\b(?:and|or|with|but)\b/)) {
    const hits = [...part.matchAll(tokens)]
    for (const [i,m] of hits.entries()) {
      const key = m[0].includes('backlog') ? 'backlog' : m[0].includes('year') ? 'year' : m[0]
      if (key==='backlog' && /history|historical|cleared|past /.test(part)) continue
      const right = part.slice(m.index+m[0].length,hits[i+1]?.index)
      const left = part.slice(0,m.index)
      const raw = right.replace(/\s*(?:\/|out of)\s*10\b/g,'').match(numbers)?.at(-1) ?? left.match(numbers)?.at(-1)
      if (raw==null) continue
      const value = Number(raw)
      if (key==='cgpa' && value>10) continue
      const op = /<=|≤|at most|maximum|up to|0 more than/.test(part) ? '<=' :
        />=|≥|at least|minimum|0 less than/.test(part) ? '>=' :
        />|above|more than|greater than|higher than/.test(part) ? '>' :
        /<|below|less than|under |lower than/.test(part) ? '<' :
        key==='year'||/exactly/.test(part) ? '=' : key==='backlog' ? '<=' : '>='
      result.push({key,value,op:policy?op:'='})
    }
  }
  return result
}
const matches = (x,{op,value:v}) => op==='in'?v.split('|').includes(x): ({'>':x>v,'<':x<v,'=':x===v,'>=':x>=v,'<=':x<=v})[op]
const union = (...sets) => [...new Set(sets.flat())].sort()
const compare = (a,b) => a.length-b.length || JSON.stringify(a).localeCompare(JSON.stringify(b))
function minimal(paths) {
  const kept=[]
  for (const p of paths.sort(compare)) {
    if (!kept.some(k=>k.every(id=>p.includes(id)))) kept.push(p)
  }
  return kept
}
function combine(groups) {
  // Later groups may reuse an ID. Preserve every non-dominated partial proof.
  return groups.reduce((paths,g)=>{
    const next=paths.flatMap(p=>g.map(q=>union(p,q)))
    return minimal(next.sort(compare).slice(0,512))
  },[[]])
}
function group(items,field) {
  const map=new Map()
  for(const x of items) {
    const key=field(x)
    if(!map.has(key)) map.set(key,[])
    map.get(key).push(x)
  }
  return [...map.values()]
}
function scope(question, docs) {
  const q=words(question)
  const student=question.match(/\b(?:is|does|can|student)\s+([\w-]+)/i)?.[1] ?? question.match(/^([\w-]+)\s+/)?.[1]
  const drive=question.match(/\b(?:for|join|at)\s+(?:the\s+)?([\w-]+)/i)?.[1]
  return docs.flatMap(({id,text})=>{
    if(noise.test(text)||(/\bdraft\b/i.test(text) && !/\bfinal\b/i.test(text))) return []
    const correction=/correct(?:ion|ed|s)|supersede|replaces/i.test(text)
    const policy=rule.test(text) && !(/transcript|record|registrar/i.test(text) && !/policy|requires?|must/i.test(text))
    const w=words(text)
    const target=policy?drive:student
    if(target && !w.includes(target.toLowerCase()) ) {
      const named=(policy?text.match(/\b(?:policy|drive|criteria) for ([A-Z][\w-]*)/):text.match(/\b([A-Z][\w-]*)\s+(?:CGPA|attendance|branch|graduation year)\b/)) || text.match(policy ? /\b([A-Z][\w-]*)\s+(?:final |placement )?(?:policy|requires|drive)/ :
        /\b([A-Z][\w-]*)('s|’s| has| scored|: CGPA)/)
      if(named && !docs.some(doc=>doc.id===named[1]) && !/^(official|final|the|student|record|placement|transcript|academic|eligibility|university|registrar)$/i.test(named[1]) && !q.includes(named[1].toLowerCase())) return []
    }
    const clean=normalize(text).replace(/\b(?:from\s+)\d+(?:\.\d+)?\s+to\s+/gi,'to ')
      .replace(/\b(?:not|instead of|rather than)\s+\d+(?:\.\d+)?/gi,'')
    const codes=branches(clean)
    // Collapse enumerations before looking for boolean connectors.
    const expr=(codes.length ? clean.replace(/\b(?:CSE|IT|ECE|EEE|ME|CE|EE|CS|AIML|ISE|CHE)\b(?:\s*(?:,|and|or|\/)\s*(?:and\s+)?\b(?:CSE|IT|ECE|EEE|ME|CE|EE|CS|AIML|ISE|CHE)\b)*/g,'CSE'):clean)
      .replace(/^.*?(?:requires?|must satisfy|criteria:)\s*(?=\()/i,'')
    return [{id,text,expr,policy,correction,fields:parse(clean,policy)}]
  }).sort((a,b)=>a.id.localeCompare(b.id))
}
export function solve({question,documents}) {
  const docs=scope(question,documents)
  const replaced=new Map()
  const resolved=new Set(), visiting=new Set()
  function resolve(d) {
    if(!d.correction||resolved.has(d.id))return
    if(visiting.has(d.id)){d.cycle=true;return}
    visiting.add(d.id)
    const refs=words(d.text)
    for(const old of docs) {
      if(old===d || !refs.includes(old.id.toLowerCase())) continue
      resolve(old)
      if(old.cycle||d.cycle){d.cycle=true;continue}
      if(old.policy && !d.policy) {
        d.policy=true
        d.fields=parse(normalize(d.text),true)
      }
      if(!d.fields.length && old.fields.length===1) {
        const value=d.text.match(/\b(?:to|is|now|reads?)\s+(\d+(?:\.\d+)?)/i)?.[1]
        if(value) {
          d.fields=[{...old.fields[0],value:Number(value)}]
          d.dep=union(old.dep??[],[old.id])
        }
      }
      if(!replaced.has(old.id)) replaced.set(old.id,new Set())
      for(const f of d.fields) replaced.get(old.id).add(f.key)
    }
    visiting.delete(d.id)
    resolved.add(d.id)
  }
  docs.forEach(resolve)
  const active=docs.filter(d=>!d.cycle).flatMap(d=>d.fields.filter(f=>!replaced.get(d.id)?.has(f.key))
    .map(f=>({...f,policy:d.policy,ids:d.dep?union(d.dep,[d.id]):[d.id]})))
  const rules=active.filter(f=>f.policy)
  const facts=active.filter(f=>!f.policy)
  // Equivalent single-source records cannot improve a proof by appearing twice.
  const alternatives=group(facts.filter(f=>f.ids.length===1),f=>f.ids[0])
  const duplicates=new Set()
  for(const same of group(alternatives,fields=>JSON.stringify(fields.map(f=>[f.key,f.value]).sort()))){
    for(const fields of same.slice(1)) duplicates.add(fields[0].ids[0])
  }
  const distinct=facts.filter(f=>f.ids.length!==1 || !duplicates.has(f.ids[0]))
  const byKey=new Map()
  const state=(value,paths)=>({value,paths})
  const uncertain=ids=>state(null,[ids])
  for(const rs of group(rules,r=>r.key)) {
    const key=rs[0].key
    const variants=group(rs,r=>r.op+r.value)
    const values=group(distinct.filter(f=>f.key===key),f=>f.value)
    let result
    if(variants.length>1)result=uncertain(union(variants[0][0].ids,variants[1][0].ids))
    else if(!values.length)result=uncertain(rs[0].ids)
    else if(values.length>1)result=uncertain(union(rs[0].ids,values[0][0].ids,values[1][0].ids))
    else result=state(matches(values[0][0].value,rs[0]),combine([rs.map(r=>r.ids),values[0].map(f=>f.ids)]))
    byKey.set(key,result)
  }
  function fold(children,any=false){
    const decisive=children.filter(c=>c.value===any)
    if(decisive.length)return state(any,minimal(decisive.flatMap(c=>c.paths)))
    const missing=children.filter(c=>c.value===null)
    if(missing.length)return state(null,minimal(missing.flatMap(c=>c.paths)))
    return state(!any,combine(children.map(c=>c.paths)))
  }
  const policies=[]
  for(const d of docs.filter(x=>x.policy)){
    if(d.cycle){policies.push(uncertain([d.id]));continue}
    const keys=new Set(d.fields.filter(f=>!replaced.get(d.id)?.has(f.key)).map(f=>f.key))
    if(!keys.size && d.fields.length)continue
    if(/\b(?:unless|except\w*|waiver|exempt\w*)\b/i.test(d.text)){
      // A narrowly scoped CGPA waiver cannot waive an independent backlog rule.
      if(keys.has('cgpa') && /cgpa[^.;]*unless[^.;]*waiver/i.test(d.text) && !/\bor\b/i.test(d.expr)){
        const grade=byKey.get('cgpa')
        const grant=docs.find(r=>!r.policy && /registrar grants?\b[^.]*cgpa waiver/i.test(r.text) &&
          !/request|denied|revoke|not |pending/i.test(r.text) &&
          words(r.text).some(w=>w.length>2 && words(question).includes(w) && !['for','the','does','can','eligible'].includes(w)) &&
          words(r.text).includes((question.match(/\b(?:is|does|can)\s+([\w-]+)/i)?.[1]??'').toLowerCase()) &&
          words(r.text).includes((question.match(/\bfor\s+([\w-]+)/i)?.[1]??'').toLowerCase()))
        const requirement=grade.value===true?grade:grant?state(true,[union([d.id,grant.id])]):uncertain([d.id])
        const rest=[...keys].filter(k=>k!=='cgpa').map(k=>byKey.get(k))
        if(/degree|branch|internship|experience/i.test(d.text))rest.push(uncertain([d.id]))
        policies.push(fold([requirement,...rest]))
        continue
      }
      policies.push(uncertain([d.id]))
      continue
    }
    const statuses=[...keys].map(k=>byKey.get(k))
    const seen=new Set()
    function walk(expr,level=0){
      if(level>20)return uncertain([d.id])
      const {parts,any}=partition(expr)
      if(parts.length>1){
        const children=parts.map(part=>walk(part,level+1)).filter(Boolean)
        if(any && children.length<parts.length)children.push(uncertain([d.id]))
        return children.length?fold(children,any):null
      }
      const local=parse(expr,true).map(f=>f.key).filter(k=>keys.has(k))
      local.forEach(k=>seen.add(k))
      return local.length?fold(local.map(k=>byKey.get(k))):null
    }
    if(/\bor\b/i.test(d.expr)){
      const result=walk(d.expr)
      policies.push(result && seen.size===keys.size?result:uncertain([d.id]))
    }else{
      if(!statuses.length || (!keys.has('branch') && /branch|department|discipline/i.test(d.text)) ||
        /degree|internship|experience|speciali[sz]ation/i.test(d.text) ||
        [...d.expr.matchAll(tokens)].length>d.fields.filter(f=>f.key!=='branch').length)statuses.push(uncertain([d.id]))
      policies.push(fold(statuses))
    }
  }
  const result=policies.length?fold(policies):uncertain([docs[0]?.id??documents[0].id])
  return {decision:result.value===null?'insufficient_info':result.value?'eligible':'ineligible',
    evidence:result.paths.sort(compare)[0].slice(0,5)}
}
