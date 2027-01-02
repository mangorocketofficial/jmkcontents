import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
// Compare the complete teaching material in display order. IDs stay local to preserve deep links.
const owners = new Map(), aliases = {}
// 소방설비(기계)는 전기와 같은 소방원론 문항을 쓴다. 먼저 공개된 전기 페이지를 대표로 남긴다.
const rank = name => name === 'civil-service-grade-9.json' ? 0 : name.endsWith('-gigye.json') ? 2 : 1
for (const file of readdirSync('data/cert').filter(f => f.endsWith('.json')).sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b,'en'))) {
  const cert = JSON.parse(readFileSync('data/cert/'+file))
  for (const unit of cert.units) {
    if (!unit.questions.length) continue
    const digest = createHash('sha256').update(JSON.stringify(unit.questions.map(q =>
      [q.stem,q.choices,q.answer,q.basis,q.wrong,q.point]))).digest('hex')
    const route = '/exams/'+cert.slug+'/questions/'+unit.id
    if (owners.has(digest)) aliases[route] = owners.get(digest)
    else owners.set(digest,route)
  }
}
// Only these individually compared pairs may share a canonical across different-sized banks.
// Never discard a distinct answer, explanation or local question anchor.
const subsets = [
  ['jegwagineungsa','u2','jeppanggineungsa','u2'],
  ['jeppanggineungsa','u3','jegwagineungsa','u3'],
  ...['2','3','4'].flatMap(i=>[
    ['sobangseolbigisa-jeongi','u'+i,'sobangseolbigisa-gigye','u'+i],
    ['sobangseolbisaneobgisa-jeongi','u'+i,'sobangseolbisaneobgisa-gigye','s'+i],
  ]),
]
function material(slug,id) {
  const cert = JSON.parse(readFileSync('data/cert/'+slug+'.json','utf8'))
  return cert.units.find(u=>u.id===id)?.questions.map(q=>
    JSON.stringify([q.stem,q.choices,q.answer,q.basis,q.wrong,q.point])) ?? []
}
for (const [a,x,b,y] of subsets) {
  const from = '/exams/'+a+'/questions/'+x, to = '/exams/'+b+'/questions/'+y
  const shorter = material(a,x), longer = new Set(material(b,y))
  if (shorter.length && shorter.every(q=>longer.has(q)) && !aliases[from] && !aliases[to] && !Object.values(aliases).includes(from)) {
    aliases[from] = to
  }
}
writeFileSync('data/shared-units.json',JSON.stringify(aliases,null,2)+'\n')
