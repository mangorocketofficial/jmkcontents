// Only anonymous app answer counters from the public stats collections.
// These reads occur during Pages production builds, never on page views.
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
const sources={
 jogyeonggineungsa:['jogyeong','cert-shared-01'],
 jeongigineungsa:['elec','cert-shared-01'],
 jeppanggineungsa:['bread','cert-shared-01'],
 jegwagineungsa:['bakery','cert-shared-01'],
 gulchakgiunjeongineungsa:['excavator','gulsakjongmin'],
 jigechaunjeongineungsa:['forklift','gigejongmin'],
 'miyongsa-pibu':['skin','skinjongmin-cert'],
 'miyongsa-ilban':['hair','hairjongmin-f76a4'],
 'miyongsa-makeup':['makeup','makeupjongmin'],
 miyongsa:['nail','nailjongmin-2537a']
}
export function summarize(unit, doc){
 const totals=doc?.fields?.c?.mapValue?.fields
 if(!totals) return null
 let attempts=0,correct=0,questions=0
 for(const q of unit.questions){
  const counts=totals[q.id]?.mapValue?.fields
  if(!counts)continue
  let n=0,hits=0,valid=true
  for(const [k,v] of Object.entries(counts)){
   const value=Number(v?.integerValue)
   if(!/^[1-5]$/.test(k)||Number(k)>q.choices.length||!Number.isSafeInteger(value)||value<0||value>10000000){valid=false;break}
   n+=value
   if(Number(k)===q.answer)hits=value
  }
  if(!valid||n<30)continue
  questions++; attempts+=n; correct+=hits
 }
 if(questions<5)return null
 return {id:unit.id,name:unit.name,questions,attempts,miss:Math.round((1-correct/attempts)*1000)/10}
}
export async function collect(stage){
 const stats={}
 if(process.env.CF_PAGES==='1'||process.env.COLLECT_STUDY_STATS==='1'){
  await Promise.all(Object.entries(sources).map(async ([slug,[cert,project]])=>{
   const bank=JSON.parse(await readFile('data/cert/'+slug+'.json','utf8'))
   if(bank.cert!==cert) throw Error(slug)
   const prefix='projects/'+project+'/databases/(default)/documents/stats/'+cert+'/bundles/'
   const rows=[]
   let read=0
   for(const u of bank.units){
    if(!/^u\d+$/.test(u.id))continue
    const target=prefix+'e-'+u.id
    try{
     const response=await fetch('https://firestore.googleapis.com/v1/'+target+'?mask.fieldPaths=c',{signal:AbortSignal.timeout(4500)})
     if(response.status===404){read++;continue}
     if(!response.ok)break
     const doc=await response.json()
     if(doc.name!==target)break
     read++
     const row=summarize(u,doc)
     if(row)rows.push(row)
    }catch{break}
   }
   console.log('answer counters',slug,read,rows.length)
   if(read===bank.units.length) stats[slug]={date:new Date().toISOString().slice(0,10),rows:rows.sort((a,b)=>b.miss-a.miss)}
  }))
 }
 await writeFile(join(stage,'data/study-stats.json'),JSON.stringify(stats))
}
