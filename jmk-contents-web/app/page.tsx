import { GuideShelf } from '@/components/Guides'
export const metadata = { alternates: { canonical: '/' } }

import Link from '@/components/SiteLink'
export default function Home() {
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:'JMK Contents',url:'https://www.jmkcontents.com'})}}/>
      <section className="rounded-2xl bg-emerald-950 p-5 text-white sm:p-8">
        <p className="text-xs font-semibold tracking-widest text-emerald-200">JMK CONTENTS　/　자격증 학습센터</p>
        <h1 className="mt-3 break-keep text-2xl font-bold tracking-tight sm:text-3xl">많이 틀린 문제로 시작하는 자격증 공부</h1>
        <p className="mt-3 max-w-xl break-keep text-sm leading-6 text-emerald-50">JMK 앱에서 수험생이 자주 고른 오답을 살펴봤습니다. 먼저 한 문제를 풀고, 내 답과 다른 수험생의 선택을 비교해 보세요.</p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm">
          <Link className="rounded-lg bg-white px-4 py-3 font-bold text-emerald-950" href="/exams">전체 종목 찾기</Link>
          <Link className="rounded-lg border border-emerald-500 px-4 py-3" href="/guides">시험별 가이드</Link>
          <Link className="rounded-lg border border-emerald-500 px-4 py-3" href="/training">주변 국비지원 학원 찾기</Link>
          <Link className="self-center underline underline-offset-4" href="/exams/civil-service-grade-9#past-papers">9급 기출·최종정답</Link>
        </div>
      </section>
      <Link href="/calendar/2027" className="mt-5 block rounded-lg border px-4 py-3 text-sm leading-6 hover:border-emerald-600">
        <b>2027년 기능사 접수 달력 →</b> 전기·조경과 상시검정 8종목의 필기·실기 일정
      </Link>
      <section id="practice"  className="mt-7 grid gap-4 sm:grid-cols-2">
        {[
          ['miyongsa','미용사(네일)','광물성 오일을 고를 수 있나요?', '177회 중 147회가 같은 오답에 몰렸습니다.'],
          ['jigechaunjeongineungsa','지게차운전기능사','마스트의 어느 쪽이 움직일까요?', '266회 중 52회만 정답을 골랐습니다.'],
        ].map(([slug,name,title,caption]) => (
          <Link key={slug} href={'/exams/'+slug+'#lesson'} className="rounded-xl border p-5 hover:border-emerald-600">
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{name}</span>
            <h2 className="my-2 break-keep text-lg font-bold">{title}</h2>
            <p className="text-sm text-muted-foreground">{caption}</p>
            <span className="mt-5 block text-sm font-bold">한 문제 풀기 →</span>
          </Link>
        ))}
      </section>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">앱 응답 횟수에는 반복 풀이가 포함될 수 있습니다. <Link className="underline" href="/editorial">집계 방법과 편집 기준</Link></p>
      <h2 id="analysis" className="mt-9 border-b pb-3 text-xl font-bold">오답과 기출 분석</h2>
      <GuideShelf />
      <Link href="/exams" className="my-6 block rounded-lg bg-muted p-4 text-center font-bold">종목별 문제와 핵심요약 찾기 →</Link>
    </div>
  )
}
