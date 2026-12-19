export function score(result,expected,sets,documents) {
  const e=result?.evidence
  if(!['eligible','ineligible','insufficient_info'].includes(result?.decision)||
    !Array.isArray(e)||!e.length||e.length>5||new Set(e).size!==e.length||
    e.some(id=>!documents.some(d=>d.id===id))) return 0
  return (result.decision===expected?40:0)+Math.max(...sets.map(s=>120*e.filter(id=>s.includes(id)).length/(e.length+s.length)))
}
