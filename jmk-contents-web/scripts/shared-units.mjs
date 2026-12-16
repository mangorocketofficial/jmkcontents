import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
// Compare the complete teaching material in display order. IDs stay local to preserve deep links.
const owners = new Map(), aliases = {}
const rank = name => name === 'civil-service-grade-9.json' ? 0 : 1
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
writeFileSync('data/shared-units.json',JSON.stringify(aliases,null,2)+'\n')
