'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useState } from 'react'
import { terms, listing, regions as codes } from "@/lib/training-terms.mjs"
import { joinCourses, courseURL, type Feed, search, type Point, type School } from './search'

const SchoolMap = dynamic(() => import('./SchoolMap'), {ssr:false, loading:()=> <p>지도 불러오는 중…</p>})
const pageSize = 10
const field = 'min-h-11 rounded-lg border bg-background px-3 text-sm'
const primary = 'min-h-11 rounded-lg bg-emerald-800 px-4 font-semibold text-white'

export function Finder() {
  const [rows,setRows] = useState<School[]>([])
  const [status,setStatus] = useState('기관 목록을 불러오고 있습니다.')
  const [geo,setGeo] = useState('')
  const [busy,setBusy] = useState(false)
  const [region,setRegion] = useState('')
  const [query,setQuery] = useState('')
  const [center,setCenter] = useState<Point|null>(null)
  const [radius,setRadius] = useState(5)
  const [page,setPage] = useState(0)
  const [focus,setFocus] = useState<{index:number}|null>(null)
  const [copied,setCopied] = useState('')
  useEffect(()=>{
    const controller = new AbortController()
    fetch('/training-20260910.json',{signal:controller.signal})
      .then(r=>{if(!r.ok) throw Error();return r.json()})
      .then(data=>{setRows(data);setStatus('')})
      .catch(()=>{if(!controller.signal.aborted) setStatus('기관 목록을 읽지 못했습니다. 새로고침하거나 아래 고용24 링크를 이용하세요.')})
    return ()=>controller.abort()
  },[])
  const regions = useMemo(()=>Array.from(new Set(rows.map(r=>r.district.split(' ')[0]))),[rows])
  const [cert,setCert] = useState('')
  const [feed,setFeed] = useState<Feed|null>(null)
  const [error,setError] = useState(false)
  const [retry,setRetry] = useState(0)
  const area = codes[region as keyof typeof codes] || ''
  const term = terms[cert as keyof typeof terms]
  function choose(value: string) {
    reset();setCert(value);setFeed(null);setError(false);setRetry(n=>n+1)
  }
  useEffect(()=>{
    if(!cert) return
    const controller = new AbortController()
    const timer = window.setTimeout(()=>controller.abort('timeout'),48000)
    let alive = true
    let expire: number
    fetch('/api/training?cert='+encodeURIComponent(cert)+'&area='+area,{signal:controller.signal})
      .then(r=>{if(!r.ok) throw Error();return r.json()})
      .then((data:Feed)=>{
        const ttl = data.checked+15*60000-Date.now()
        if(!Array.isArray(data.courses) || !Number.isFinite(ttl) || ttl<=0) throw Error()
        if(!alive) return
        setFeed(data)
        expire=window.setTimeout(()=>{
          setFeed(null);setFocus(null);setPage(0);setRetry(n=>n+1)
        },ttl)
      })
      .catch(()=>{if(alive) setError(true)})
      .finally(()=>window.clearTimeout(timer))
    return ()=>{alive=false;controller.abort();window.clearTimeout(timer);window.clearTimeout(expire)}
  },[cert,retry,area])
  const source=useMemo(()=>cert ? joinCourses(rows,feed?.courses || []) : rows,[cert,rows,feed])
  const active = !!(cert || query.trim() || region || center)
  const results = useMemo(()=>active ? search(source,region,query,center,radius) : [],[active,source,region,query,center,radius])
  const batch = useMemo(()=>results.slice(page*pageSize,(page+1)*pageSize),[results,page])
  function reset() { setPage(0);setFocus(null);setCopied('') }
  function nearby(point: Point) {
    reset();setCenter(point);setGeo('파란 점을 기준으로 가까운 순서입니다. 거리는 직선 기준입니다.')
  }
  function locate() {
    if (!navigator.geolocation) {setGeo('위치를 지원하지 않는 브라우저입니다. 지역을 선택하세요.');return}
    setBusy(true);setGeo('위치를 확인하고 있습니다.')
    navigator.geolocation.getCurrentPosition(({coords})=>{
      setBusy(false);nearby([coords.latitude,coords.longitude])
    },()=>{setBusy(false);setGeo('위치를 확인하지 못했습니다. 지역을 선택하거나 동네 이름을 입력하세요.')},{timeout:10000,maximumAge:60000})
  }
  function turn(to:number) {
    setPage(to);setFocus(null);document.getElementById('school-results')?.scrollIntoView()
  }
  return <section aria-label="기관 검색" className="my-6 text-sm">
    <div className="rounded-2xl border bg-muted/30 p-4">
      <label className="mb-2 block font-bold" htmlFor="course-cert">자격증별 모집 과정</label>
      <select id="course-cert" className={field+' mb-2 w-full font-medium'} value={cert} onChange={e=>choose(e.target.value)}>
        <option value="">전체 훈련기관 · 모집 여부 무관</option>
        {Object.entries(terms).map(([id,label])=><option value={id} key={id}>{label}</option>)}
      </select>
      <p className="mb-4 text-xs leading-5">자격증을 선택하면 고용24가 모집중으로 표시한 내일배움카드 과정만 찾습니다. 내 위치나 지역으로 결과를 좁혀 보세요.</p>
      <div className="flex flex-wrap gap-2">
        <button className={primary} disabled={busy} onClick={locate}>내 위치로 찾기</button>
        <select aria-label="직선거리 반경" className={field} value={radius} onChange={e=>{reset();setRadius(Number(e.target.value))}}>
          {[1,3,5,10,20,50].map(k=><option key={k} value={k}>반경 {k}km</option>)}
        </select>
        <button className={field} disabled={busy} onClick={()=>{choose('');setCenter(null);setQuery('');setRegion('');setGeo('');setRadius(5)}}>초기화</button>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">위치 사용은 선택입니다. 거리 계산은 브라우저에서 하며 지도 표시 시 OpenStreetMap에 해당 영역의 지도 이미지를 요청합니다.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <select aria-label="시도 선택" disabled={busy} className={field} value={region} onChange={e=>{choose(cert);setRegion(e.target.value)}}>
          <option value="">전국</option>
          {regions.map(r=><option key={r}>{r}</option>)}
        </select>
        <input type="search" aria-label="지역 또는 기관명" value={query} placeholder="예시  강남구 미용, 수원 요리" className={field+' min-w-0 flex-1 basis-48'} onChange={e=>{reset();setQuery(e.target.value)}} />
      </div>
      <p className="mt-2 leading-6">기관명과 주소에서 검색합니다. {center && '현재 반경 안에서만 검색합니다. '}
        {center && <button className="underline" onClick={()=>{reset();setCenter(null);setGeo('')}}>거리 제한 해제</button>}
      </p>
      <p role="status">{status || geo}</p>
    </div>
    {!active && <div className="mt-4 flex flex-wrap items-center gap-2">
      <span>검색 예시</span>
      {['서울 미용','부산 요리','인천 컴퓨터','대전 간호'].map(q=><button key={q} className={field} onClick={()=>{reset();setQuery(q)}}>{q}</button>)}
    </div>}
    {cert && <div className="my-4 rounded-lg border p-4 leading-6">
      <p role="status">{error ? '고용24에서 모집 상태를 확인하지 못했습니다. 잠시 후 다시 시도하세요.' : !feed ? '고용24 모집 정보를 확인하고 있습니다…' :
        <><strong>{term} 관련 · {region || '전국'} {feed.courses.length}개 회차</strong> · {new Date(feed.checked).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})} 확인
          {feed.partial && <span className="block">고용24 검색 결과 일부만 확인했습니다. 시도를 선택하면 해당 지역을 다시 조회합니다. 다른 회차는 고용24에서 확인하세요.</span>}
          {center && <span className="block">좌표를 확인할 수 없는 기관은 반경 검색에서 제외됩니다.</span>}
        </>}</p>
      {error && <button className="mr-4 underline" onClick={()=>choose(cert)}>다시 조회</button>}
      <a className="underline" href={listing(term,1,area)} target="_blank" rel="noopener noreferrer">고용24에서 전체 검색 결과 보기 ↗</a>
    </div>}
    {active && !status && (!cert || feed) && <div id="school-results" className="scroll-mt-3">
      <p aria-live="polite" className="my-4 font-bold">검색 결과 {results.length.toLocaleString('ko-KR')}곳
        {!!batch.length && ' · '+(page+1)+' / '+Math.ceil(results.length/pageSize)+'쪽'}
      </p>
      {(center || batch.some(r=>r.point)) && <>
        <SchoolMap rows={batch} focus={focus} center={center} onCenter={nearby}/>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">현재 쪽의 기관만 지도에 표시합니다. 번호를 누르면 주소를 볼 수 있습니다. 지도 중심 재검색은 선택한 지역과 검색어를 유지합니다.</p>
      </>}
      {!batch.length && <p className="my-4 rounded-lg border p-4">일치하는 기관이 없습니다. {center ? '반경을 넓히거나 거리 제한을 해제해 보세요.' : '기관명 일부나 시군구 이름만 입력해 보세요.'}</p>}
      <ol className="divide-y">
        {batch.map(({name,address,point,distance,courses,approximate},i)=><li key={name+address+(courses?.[0].institute||"")} className="py-4">
          <h3 className="break-words text-base font-bold"><span className="mr-2 inline-block rounded-full bg-emerald-800 px-2 py-0.5 text-sm text-white">{i+1}</span>{name}
            {distance!==null && <span className="ml-2 text-sm font-medium">{distance.toFixed(1)} km</span>}</h3>
          <p className="my-2 leading-6">{address}</p>
          {courses && <ul className="my-3 space-y-2">
            {courses.map(c=><li key={c.id+'-'+c.round} className="rounded-lg border bg-muted/30 p-3 leading-6">
              <span className="mr-2 rounded bg-emerald-800 px-2 py-1 text-xs text-white">모집중</span>
              <strong>{c.title}</strong>
              <p>{c.start} ~ {c.end} · {c.round}회차</p>
              <p>{c.type}{c.certificate && c.certificate!=='null' ? ' · 관련 자격 '+c.certificate : ''}</p>
              <a className="inline-block py-1 font-semibold underline" href={courseURL(c)} target="_blank" rel="noopener noreferrer">고용24 회차 상세·신청 ↗</a>
            </li>)}
          </ul>}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {point ? <button className="py-2 font-semibold underline" onClick={()=>setFocus({index:i})}>지도에서 보기</button> : <span>좌표 미제공</span>}
            {!approximate && <a target="_blank" rel="noopener noreferrer" className="py-2 underline" href={'https://map.kakao.com/link/search/'+encodeURIComponent(address.replace(/^\(\d+\)\s*/,''))}>카카오맵 주소 검색 ↗</a>}
            <button className="py-2 underline" onClick={async()=>{try{await navigator.clipboard.writeText(name);setCopied(name)}catch{setCopied('복사 실패')}}}>{copied===name?'기관명 복사됨':copied==='복사 실패'?'기관명을 직접 선택해 주세요':'기관명 복사'}</button>
            {!courses && <a className="py-2 font-semibold underline" href="https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf.do" target="_blank" rel="noopener noreferrer">고용24 과정 조회 ↗</a>}
          </div>
        </li>)}
      </ol>
      {results.length>pageSize && <div className="flex justify-center gap-3">
        <button className={field+' disabled:opacity-40'} disabled={!page} onClick={()=>turn(page-1)}>이전 10곳</button>
        <button className={field+' disabled:opacity-40'} disabled={(page+1)*pageSize>=results.length} onClick={()=>turn(page+1)}>다음 10곳</button>
      </div>}
    </div>}
  </section>
}
