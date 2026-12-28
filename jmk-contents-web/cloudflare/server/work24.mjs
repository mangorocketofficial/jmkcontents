import { listing } from '../../lib/training-terms.mjs'
const clean = s => s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()
export function parseListing(html) {
  const total = html.match(/전체\(([\d,]+)\)/)?.[1]
  const blocks = html.split(/<div class="list" data-tracseid="/i).slice(1)
  if (!total || (!blocks.length && total!=='0')) throw Error('listing-format')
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
  const control=new AbortController()
  const timer=setTimeout(()=>control.abort(),21000)
  try {
    const r=await fetch(url,{redirect:'manual',signal:control.signal,headers:{'Accept-Language':'ko-KR,ko;q=0.9'}})
    if(!r.ok) throw Error('origin-'+r.status)
    return await r.text()
  } finally {
    clearTimeout(timer)
  }
}
async function openApi(key,term,time,region) {
  const params=new URLSearchParams({authKey:key,returnType:'XML',outType:'1',pageNum:'1',pageSize:'100',sort:'ASC',sortCol:'2',
    srchTraStDt:kst(time).replaceAll('-',''), srchTraEndDt:kst(time+90*86400000).replaceAll('-',''),srchTraProcessNm:term,...(region ? {srchTraArea1:region==='52'?'45':region}:{})})
  const xml=await fetchText('https://www.work24.go.kr/cm/openApi/call/hr/callOpenApiSvcInfo310L01.do?'+params)
  return parseApi(xml)
}
// Public search also returns schools that teach other certificates.
export function related(term,course) {
  const text=(course.title+' '+(course.certificate||'')).replace(/\s+/g,'').toLowerCase()
  switch(term) {
    case '지게차운전기능사':
    case '굴착기운전기능사':
      return (term.startsWith('지게차') ? /지게차/ : /굴[착삭]기/).test(text)
        && !/소형|3톤미만|3t미만|무시험/.test(text) && /기능사|자격|실기|필기/.test(text)
    case '한식조리기능사': return /한식/.test(text) && /기능사|자격/.test(text)
    case '양식조리기능사': return /양식/.test(text) && /조리/.test(text) && /기능사|자격/.test(text)
    case '제과기능사': return /제과/.test(text) && /기능사|자격/.test(text)
    case '제빵기능사': return /제빵/.test(text) && /기능사|자격/.test(text)
    case '컴퓨터활용능력': return /컴퓨터활용능력|컴활[12]|컴활자격/.test(text)
    case '미용사(일반)': return /일반미용|미용사[(（]?일반|헤어/.test(text) && /자격|미용사/.test(text)
    case '미용사(네일)': return /네일/.test(text) && /자격|미용사/.test(text)
    case '미용사(피부)': return /피부/.test(text) && /자격|미용사/.test(text)
    case '요양보호사':
    case '간호조무사': return text.includes(term) && !/보수교육|직무향상/.test(text)
    default: return text.includes(term)
  }
}

export async function lookup(term,key,time=Date.now(),region='') {
  const [first,api] = await Promise.all([
    fetchText(listing(term,1,region)).then(parseListing),
    key ? openApi(key,term,time,region).catch(()=>null) : null
  ])
  const second=first.total>100 ? await fetchText(listing(term,2,region)).then(parseListing).catch(()=>null) : null
  const unique = new Map()
  for(const c of [...first.courses,...(second?.courses||[])]) {
    const k=c.id+'-'+Number(c.round)
    const detail=api?.get(k)
    if(detail?.start===c.start.replaceAll('-','')) {
      c.certificate=detail.certificate
      c.target=detail.target
    }
    if(c.start>=kst(time) && related(term,c)) unique.set(k,c)
  }
  return {checked:time, api:!!api, partial:first.total>(second?200:100), courses:[...unique.values()]}
}
