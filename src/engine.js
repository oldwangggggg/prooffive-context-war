const tokens = /cgpa|(?:active |pending |current |standing )?backlogs?|attendance|graduation year|passing year|10th|12th/gi
const numbers = /\d+(?:\.\d+)?/g
const noise = /rumou?r|whatsapp|group chat|unofficial|ignore (?:all|previous)|hearsay|friend says|student claims/i
const rule = /policy|require|criteria|eligibility|minimum|must|cutoff|only students/i
const words = s => s.toLowerCase().match(/[a-z0-9_-]+/g) || []
function parse(text, policy) {
  const result = []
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
const matches = (x,{op,value:v}) => ({'>':x>v,'<':x<v,'=':x===v,'>=':x>=v,'<=':x<=v})[op]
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
  return groups.reduce((paths,g)=>minimal(paths.flatMap(p=>g.map(q=>union(p,q)))),[[]])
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
    if(noise.test(text)||/\bdraft\b/i.test(text)) return []
    const correction=/correct(?:ion|ed|s)|supersede|replaces/i.test(text)
    const policy=rule.test(text) && !(/transcript|record|registrar/i.test(text) && !/policy/i.test(text))
    const w=words(text)
    const target=policy?drive:student
    if(target && !w.includes(target.toLowerCase()) && !correction) {
      const named=text.match(policy ? /\b([A-Z][\w-]*)\s+(?:final |placement )?(?:policy|requires|drive)/ :
        /\b([A-Z][\w-]*)('s|’s| has| scored|: CGPA)/)
      if(named && !/^(official|final|the|student|record|placement|transcript|academic|eligibility|university|registrar)$/i.test(named[1]) && !q.includes(named[1].toLowerCase())) return []
    }
    return [{id,text,policy,correction,fields:parse(text,policy)}]
  }).sort((a,b)=>a.id.localeCompare(b.id))
}
export function solve({question,documents}) {
  const docs=scope(question,documents)
  const replaced=new Map()
  for(const d of docs.filter(d=>d.correction)) {
    const refs=words(d.text)
    for(const old of docs) {
      if(old===d || !refs.includes(old.id.toLowerCase())) continue
      if(old.policy && !d.policy) {
        d.policy=true
        d.fields=parse(d.text,true)
      }
      if(!d.fields.length && old.fields.length===1) {
        const value=d.text.match(/\b(?:to|is|now|reads?)\s+(\d+(?:\.\d+)?)/i)?.[1]
        if(value) {
          d.fields=[{...old.fields[0],value:Number(value)}]
          d.dep=old.id
        }
      }
      if(!replaced.has(old.id)) replaced.set(old.id,new Set())
      for(const f of d.fields) replaced.get(old.id).add(f.key)
    }
  }
  const active=docs.flatMap(d=>d.fields.filter(f=>!replaced.get(d.id)?.has(f.key))
    .map(f=>({...f,policy:d.policy,ids:d.dep?union([d.dep,d.id]):[d.id]})))
  const rules=active.filter(f=>f.policy)
  const facts=active.filter(f=>!f.policy)
  const unknown=[], failed=[], passed=[]
  for(const p of docs.filter(d=>d.policy)) {
    if(!p.fields.length || /branch|degree|department|except|internship|experience|speciali[sz]ation/i.test(p.text)
      || [...p.text.matchAll(tokens)].length>p.fields.length) unknown.push([p.id])
  }
  for(const rs of group(rules,r=>r.key)) {
    const variants=group(rs,r=>r.op+r.value)
    if(variants.length>1) { unknown.push(union(variants[0][0].ids,variants[1][0].ids)); continue }
    const values=group(facts.filter(f=>f.key===rs[0].key),f=>f.value)
    if(!values.length) { unknown.push(rs[0].ids); continue }
    if(values.length>1) { unknown.push(union(rs[0].ids,values[0][0].ids,values[1][0].ids)); continue }
    const paths=combine([rs.map(r=>r.ids),values[0].map(f=>f.ids)])
    if(matches(values[0][0].value,rs[0])) passed.push(paths)
    else failed.push(paths)
  }
  const or=docs.some(d=>d.policy && /\bor\b/i.test(d.text.replace(/or (?:above|more|higher|less|equal)/gi,'')))
  const answer=(decision,paths)=>({decision,evidence:paths.sort(compare)[0].slice(0,5)})
  if(or && passed.length) return answer('eligible',passed.flat())
  if(!or && failed.length) return answer('ineligible',failed.flat())
  if(unknown.length || !rules.length) return answer('insufficient_info',unknown.length?unknown:[[docs[0]?.id??documents[0].id]])
  return or ? answer('ineligible',combine(failed)) : answer('eligible',combine(passed))
}
