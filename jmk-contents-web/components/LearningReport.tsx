import type { ReactNode } from 'react'
import snapshot from '@/data/learning-20261227.json'
import Link from '@/components/SiteLink'
import { SITE_URL } from '@/lib/site'

const labels = {
  'miyongsa': '네일', 'miyongsa-ilban': '일반', 'miyongsa-makeup': '메이크업',
  'miyongsa-pibu': '피부', 'jigechaunjeongineungsa': '지게차', 'gulchakgiunjeongineungsa': '굴착기',
}
type Subject = keyof typeof labels

export function Compare({subjects}: {subjects: Subject[]}) {
  return <div className="grid gap-4 rounded-xl border p-4 text-sm">
    {subjects.map(slug => <section key={slug}>
      <h3 className="font-bold">{labels[slug]} · 공개 {snapshot[slug].length}개 단원 중 오답률 상위 두 단원</h3>
      {snapshot[slug].slice(0,2).map(row=><Link className="mt-3 block hover:underline" key={row.id} href={'/exams/'+slug+'/questions/'+row.id}>
        <div className="flex items-baseline justify-between gap-2"><span className="underline">{row.name} ↗</span><b>{row.miss.toFixed(1)}%</b></div>
        <div className="my-1 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-emerald-600" style={{width:row.miss+'%'}} /></div>
        <p className="text-xs text-muted-foreground">{row.questions}문항 · {row.attempts.toLocaleString('ko-KR')}회 응답</p>
      </Link>)}
    </section>)}
    <p className="text-xs text-muted-foreground">막대 전체 길이는 100%입니다. 단원 이름을 누르면 해당 문제를 풀 수 있습니다.</p>
  </div>
}

export function Report({path,title,children,subjects}:{path:string;title:string;children:ReactNode;subjects:Subject[]}) {
  const ld={'@context':'https://schema.org','@type':'Article',headline:title,datePublished:'2026-12-28',inLanguage:'ko-KR',mainEntityOfPage:SITE_URL+path,author:{'@type':'Organization',name:'JMK Contents',url:SITE_URL+'/about'}}
  return <article className="mx-auto max-w-[720px] space-y-5 break-keep leading-7 [&_h2]:pt-3 [&_h2]:text-xl [&_h2]:font-bold [&_summary]:cursor-pointer [&_summary]:font-bold [&_details]:rounded-xl [&_details]:bg-muted [&_details]:p-4">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld)}} />
    <Link href="/#analysis" className="text-sm underline">학습 분석 목록</Link>
    <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{title}</h1>
    <p className="text-sm text-muted-foreground">JMK Contents · 2026.12.28 발행 · 2026.12.27 UTC 앱 집계</p>
    {children}
    <section className="space-y-3 border-t text-sm">
      <h2>집계 방법과 해석 범위</h2>
      <p>JMK 자체 예상문제 중 누적 응답이 30회 이상인 문항만 골랐습니다. 이런 문항이 5개 이상인 단원에서 전체 오답 수를 전체 응답 수로 나눴습니다. 단원 간 차이는 표시한 오답률로 계산했습니다.</p>
      <p>반복 풀이와 개정 전 응답이 포함될 수 있습니다. 표의 문항 수는 분석에 포함된 문항 수입니다. 개인별 실력이나 실제 시험 난도를 보여 주지 않습니다. 아래 가이드의 집계는 발행 후에도 갱신됩니다.</p>
      <div className="flex flex-wrap gap-4 underline">{subjects.map(s=><Link key={s} href={'/guides/'+s+'#study-stats'}>{labels[s]} 전체 통계</Link>)}<Link href="/editorial">편집 기준</Link><Link href="/contact">정정 요청</Link></div>
    </section>
  </article>
}
