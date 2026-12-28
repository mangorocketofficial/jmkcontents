import { listing } from '../../lib/training-terms.mjs'
const clean = s => s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()
export function parseListing(html) {
  const total = html.match(/전체\(([\d,]+)\)/)?.[1]
  const blocks = html.split(/<div class="list" data-tracseid="/i).slice(1)
  if (!total || (!blocks.length && total!=='0')) throw Error('Search format unavailable')
  const courses=[]
  for (const block of blocks) {
    const meta=block.match(/fn_viewTracseInfo\('([A-Z0-9]+)','(\d+)','(C0061)','(\d+)'\)/)
    if(!meta || !/<span class="t3_sb clr_red">\s*모집중\s*<\/span>/.test(block)) continue
    const name=block.match(/title="([^"]+) 훈련기관정보 새 창 열림"/)?.[1]
    const title=block.match(/title="([^"]+) 훈련과정 정보 새 창 열림"/)?.[1]
    const area=block.match(/class="site flex_box"[^>]*>\s*<p[^>]*>\s*([^<(\n]+)/)?.[1]
    const dates=block.match(/(\d{4}-\d\d-\d\d)\s*~\s*(\d{4}-\d\d-\d\d)/)
    const type=block.match(/class="clr_blue fw600">([^<]+)/)?.[1]
    if(!name || !title || !area || !dates || !type?.includes('내일배움카드')) continue
    const [,id,round,kind,institute]=meta
    if(!block.startsWith(id+'" data-tracsetme="'+round+'"')) continue
    courses.push({id,round,institute,kind,name:clean(name),title:clean(title),area:clean(area),type:clean(type),start:dates[1],end:dates[2]})
  }
  return {total:Number(total.replaceAll(',','')),courses}
}
export function kst(time) {return new Date(time+9*3600000).toISOString().slice(0,10)}
export function parseApi(xml) {
  if (!/<scn_cnt>/.test(xml)) throw Error('API unavailable')
  const result=new Map()
  for (const row of xml.matchAll(/<scn_list>([\s\S]*?)<\/scn_list>/g)) {
    const field = tag => clean((row[1].match(new RegExp('<'+tag+'>([\\s\\S]*?)</'+tag+'>'))?.[1]||'').replace(/<!\[CDATA\[|\]\]>/g,''))
    const id=field('trprId'),round=field('trprDegr')
    if(id && round) result.set(id+'-'+Number(round),{certificate:field('certificate'),target:field('trainTarget'),start:field('traStartDate').replaceAll('-','')})
  }
  return result
}
async function fetchText(url) {
  const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(18000)})
  if(!r.ok) throw Error('Origin unavailable')
  return r.text()
}
async function openApi(key,term,time) {
  const params=new URLSearchParams({authKey:key,returnType:'XML',outType:'1',pageNum:'1',pageSize:'100',sort:'ASC',sortCol:'2',
    srchTraStDt:kst(time).replaceAll('-',''), srchTraEndDt:kst(time+90*86400000).replaceAll('-',''),srchTraProcessNm:term})
  const xml=await fetchText('https://www.work24.go.kr/cm/openApi/call/hr/callOpenApiSvcInfo310L01.do?'+params)
  return parseApi(xml)
}
export async function lookup(term,key,time=Date.now()) {
  const [first,api] = await Promise.all([
    fetchText(listing(term,1)).then(parseListing),
    key ? openApi(key,term,time).catch(()=>null) : null
  ])
  const second=first.total>100 ? await fetchText(listing(term,2)).then(parseListing).catch(()=>null) : null
  const unique = new Map()
  for(const c of [...first.courses,...(second?.courses||[])]) {
    const k=c.id+'-'+Number(c.round)
    const detail=api?.get(k)
    if(detail?.start===c.start.replaceAll('-','')) {
      c.certificate=detail.certificate
      c.target=detail.target
    }
    if(c.start>=kst(time)) unique.set(k,c)
  }
  return {checked:time, api:!!api, partial:first.total>(second?200:100), courses:[...unique.values()]}
}
