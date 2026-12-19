const digits='zero one two three four five six seven eight nine ten'.split(' ')
const aliases=[
 [/computer science(?: (?:and|&) engineering)?/gi,'CSE'],
 [/information technology/gi,'IT'],
 [/electronics (?:and|&) communication(?: engineering)?/gi,'ECE'],
 [/mechanical engineering/gi,'ME'],[/civil engineering/gi,'CE'],
 [/electrical (?:and electronics )?engineering/gi,'EEE']
]
export function normalize(text){
  for(const [pattern,code] of aliases) text=text.replace(pattern,code)
  return text
    .replace(/\b(?:cumulative (?:grade point average|gpa)|c\.g\.p\.a\.?)\b/gi,'CGPA')
    .replace(/\b(?:arrears?|back papers?|backs)\b/gi,'backlogs')
    .replace(/\b(?:outstanding|live|unresolved|uncleared)\s+backlog/gi,'active backlog')
    .replace(/backlog[- ]free|(?:cleared|resolved) all (?:active )?backlogs|free (?:of|from) (?:any )?backlogs/gi,'zero active backlogs')
    .replace(/\b(?:batch(?: of)?|graduating class(?: of)?|year of (?:graduation|passing)|pass[- ]out year)\b/gi,'graduation year')
    .replace(/greater than or equal to|not below|(?:no|not) (?:lower|less) than/gi,'>=')
    .replace(/less than or equal to|not above|(?:no|not) (?:higher|more|greater) than/gi,'<=')
    .replace(/fewer than/gi,'less than')
    .replace(/\bor (?:higher|above|more)\b/gi,'minimum')
    .replace(/\bor (?:lower|below|less)\b/gi,'maximum')
    .replace(/\b(?:nil|none)\b/gi,'zero')
    .replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten)\b/gi,s=>String(digits.indexOf(s.toLowerCase())))
    .replace(/\(\s*(?:19|20)\d\d\s*\)/g,'')
    .replace(/\b([A-Z])(\d+)\b/g,'$1_ID')
}
export function branches(text){
  if(!/branch(?:es)?|department|program|stream|major|studies|discipline|only|students|enrolled/i.test(text))return []
  return [...new Set(text.match(/\b(?:CSE|IT|ECE|EEE|ME|CE|EE|CS|AIML|ISE|CHE)\b/g)||[])].sort()
}

// Partition at the outermost connector. Parentheses bind first, then AND, then OR.
export function partition(text){
  const s=text.trim().replace(/[.;]+$/,'').trim()
  let depth=0, start=0, wrapped=s.startsWith('(')
  const cuts=[]
  for(const m of s.matchAll(/\(|\)|\b(?:and|or|with|but)\b|[,;\n]|\.(?!\d)/gi)){
    if(m[0]==='(')depth++
    else if(m[0]===')'){
      depth--
      if(!depth && m.index<s.length-1)wrapped=false
    }else if(!depth)cuts.push([m.index,m[0],m[0].toLowerCase()==='or'])
  }
  if(wrapped && depth===0)return partition(s.slice(1,-1))
  const any=cuts.some(c=>c[2])
  const parts=[]
  for(const [index,token,or] of cuts){
    if(any!==or)continue
    parts.push(s.slice(start,index))
    start=index+token.length
  }
  parts.push(s.slice(start))
  return {any,parts:parts.filter(x=>x.trim())}
}
