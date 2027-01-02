import Link from '@/components/SiteLink'
import {SITE_URL} from '@/lib/site'
import {getCertContent} from '@/lib/cert-content'
import top from '@/data/forklift-top20.json'

const path='/insights/forklift-top20'
const slug='jigechaunjeongineungsa'
const title='지게차운전기능사 필기 예상문제 오답률 TOP 20'
const description='앱 풀이 60,660건에서 오답률이 높은 20문항을 골랐습니다. 답을 고른 뒤 보기별 선택 횟수와 복습 포인트를 확인하세요.'
export const metadata={title:title+' | JMK Contents',description,alternates:{canonical:path}}
const ld={'@context':'https://schema.org','@type':'Article',headline:title,description,datePublished:'2026-12-17',mainEntityOfPage:SITE_URL+path,author:{'@type':'Organization',name:'JMK Contents',url:SITE_URL}}

export default async function Page(){
 const bank=await getCertContent(slug)
 return <article className="mx-auto max-w-[720px] space-y-6 break-keep leading-7">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld)}}/>
 <Link href="/guides" className="text-sm underline">시험별 가이드 / 학습 분석</Link>
 <header><h1 className="text-3xl font-bold leading-tight">{title}</h1>
 <p className="mt-3 text-sm text-muted-foreground">JMK Contents · 2026.12.17 · 앱 누적 응답 분석</p></header>
 <p>가장 자주 틀린 문제는 무엇일까요? <b>비율로는 점프 시동 순서</b>가 98회 중 80회 오답으로 1위였습니다. <b>건수로는 2단 마스트</b>가 266회 중 214회 오답으로 가장 많았습니다. 더 많이 풀린 문제일수록 오답 수도 늘 수 있어 아래 순위는 비율로 매겼습니다.</p>
 <section className="rounded-xl bg-muted p-5 space-y-4">
 <h2 className="text-xl font-bold">장비구조가 상위 20문항의 65%를 차지했습니다</h2>
 {[[128,521],[13,20]].map(([n,d],i)=><div key={d}><div className="flex flex-wrap justify-between gap-2 text-sm"><span>{i?'오답률 상위 20문항':'분석 대상 전체'}</span><b>{n} / {d}문항 · {(n/d*100).toFixed(1)}%</b></div><div className="mt-2 h-3 overflow-hidden rounded bg-emerald-900/15 dark:bg-white/20"><div className="h-full rounded bg-emerald-600" style={{width:n/d*100+'%'}}/></div></div>)}
 <p>장비구조는 전체 문항의 약 4분의 1인데 상위 20개에서는 절반을 넘습니다. 풀이가 50회 이상인 483문항만 다시 줄 세워도 13개, 100회 이상인 251문항으로 좁히면 10개였습니다. 어떤 기준을 쓰느냐에 따라 개별 순위는 달라집니다.</p>
 </section>
 <h2 className="text-xl font-bold">시간이 없다면 이 세 쌍부터</h2>
 <ul className="space-y-3">{[[2,10,'마스트와 포크 중 무엇의 높이가 변하는지 그림에 화살표로 표시하세요.'],[6,20,'동력이 전달되는 차축과 방향을 바꾸는 차축을 구분해 보세요.'],[14,15,'점도, 점도지수, 인화점을 각각 한 문장으로 설명해 보세요.']].map(([a,b,t])=><li key={a}><a className="font-bold underline" href={'#q'+a}>{a}위</a> · <a className="font-bold underline" href={'#q'+b}>{b}위</a>　{t}</li>)}</ul>
 <p>보기 하나로 답이 몰린 문제와 답이 갈린 문제도 구분해 보세요. 8위는 172회 중 108회가 같은 오답을 골랐습니다. 반면 18위는 보기 세 개가 한 표씩 차이 났습니다. 전자는 그 보기가 왜 틀렸는지 설명하고, 후자는 보기를 가린 채 직접 계산해 보세요.</p>
 <h2 id="list" className="text-xl font-bold">20문항 직접 풀어 보기</h2>
 <p>번호를 마음속으로 고르고 해설을 펼치세요. 선택 횟수는 같은 사람이 여러 번 푼 기록을 포함합니다. 실제 시험 기출이나 현장 작업 지침으로 사용할 수 없습니다.</p>
 <nav aria-label="문항 순위로 이동" className="grid grid-cols-5 gap-2 sm:grid-cols-10">{top.map((r,i)=><a key={r.id} className="rounded-lg border py-2 text-center text-sm hover:bg-muted" href={'#q'+(i+1)}>{i+1}위</a>)}</nav>
 {top.map(({id,unit,counts,answer,title:topic,note},i)=>{
 const u=bank?.units.find(v=>v.id===unit)
 const q=u?.questions.find(v=>v.id===id)
 if(!u||!q||answer!==q.answer||q.choices.length!==counts.length)throw Error(id)
 const n=counts.reduce((a,b)=>a+b,0),miss=n-counts[answer-1]
 return <section key={id} id={'q'+(i+1)} className="scroll-mt-20 space-y-3 border-t pt-5">
 <p className="text-sm text-muted-foreground">{u.name} · 오답 {miss} / {n}회</p>
 <h3 className="flex flex-wrap justify-between gap-2 text-lg font-bold"><span>{i+1}위　{topic}</span><span>오답률 {(100*miss/n).toFixed(1)}%</span></h3>
 <p className="font-medium">{q.stem}</p>
 <ol className="space-y-2 text-[15px]">{q.choices.map((v,j)=><li className="flex gap-2" key={j}><span>{'①②③④'[j]}</span><span>{v}</span></li>)}</ol>
 <details className="rounded-xl bg-muted p-4"><summary className="cursor-pointer font-semibold">정답과 보기별 선택 횟수 확인</summary>
 <p className="my-3 font-bold">정답 {answer}번</p>
 {counts.map((v,j)=><div key={j} className="my-1 flex items-center gap-3 text-sm tabular-nums"><span>{j+1}번</span><div className="flex-1"><div className={'h-2 rounded '+(j+1===answer?'bg-emerald-600':'bg-slate-400')} style={{width:v/n*100+'%'}}/></div><span className="w-16 text-right">{v}회</span></div>)}
 <p className="mt-4">{note}</p>
 <Link className="text-sm underline" href={'/exams/'+slug+'/questions/'+unit+'#'+id}>단원에서 해설 더 보기</Link></details>
 <a className="text-xs underline" href="#list">순위 선택으로 돌아가기</a>
 </section>})}
 <section className="space-y-3 rounded-xl border p-5 text-sm"><h2 className="text-lg font-bold">어떻게 집계했나요?</h2>
 <p>2026년 12월 17일 기준 JMK 지게차 앱의 익명 보기별 누적 횟수를 공부방 8개 단원의 예상문제와 연결했습니다. 30회 이상 풀린 521문항의 총 60,660회 중 오답은 12,408회(20.5%)였습니다. 상위 20문항만 합치면 2,027회 중 1,525회(75.2%)입니다.</p>
 <p>문항별 오답률은 오답 횟수를 전체 풀이 횟수로 나눈 값입니다. 반올림 전 비율이 높은 순으로 정렬하고 동률이면 풀이 수가 많은 문항을 먼저 놓았습니다. 같은 값으로 표시되는 7위와 8위는 각각 31/41과 130/172입니다.</p>
 <p>이 글은 집계일 기준으로 순위를 고정했습니다. 반복 풀이와 문항 개정 전 응답이 섞일 수 있으며, 선택 이유나 실제 시험의 난도·출제 빈도는 이 자료로 알 수 없습니다. 단원별 최신 집계와 차이가 날 수 있습니다.</p></section>
 <div className="flex flex-wrap gap-4 font-bold underline"><Link href={'/guides/'+slug+'#study-stats'}>단원별 오답률</Link><a download href={'/mock-exams/'+slug+'.pdf'}>모의고사 PDF</a><Link href="/editorial">편집 기준</Link></div>
 </article>
}
