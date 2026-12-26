import { GuideShelf } from '@/components/Guides'
export const metadata = { alternates: { canonical: '/' } }

import Link from '@/components/SiteLink'
import { getCertContent } from '@/lib/cert-content'
import { getSiteExams } from '@/lib/site-menu'

export const revalidate = 3600

const PREVIEW_ROWS = 6

export default async function Home() {
  const exams = await getSiteExams()
  const questionExams = exams.filter((exam) => exam.questionCount > 0)
  const conceptExams = exams.filter((exam) => exam.conceptCount > 0)
  const boards = await Promise.all(
    questionExams.map(async (exam) => ({ exam, cert: await getCertContent(exam.slug) }))
  )
  const totalQuestions = questionExams.reduce((sum, exam) => sum + exam.questionCount, 0)

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:'JMK Contents',url:'https://www.jmkcontents.com'})}}/>
      <section className="rounded-2xl bg-emerald-950 p-5 text-white sm:p-8">
        <p className="text-xs font-semibold tracking-widest text-emerald-200">JMK CONTENTS　/　시험 학습센터</p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">자격증·공무원 시험 공부방</h1>
        <p className="mt-3 max-w-xl break-keep text-sm leading-6 text-emerald-50">처음이라면 시험 방식과 준비 순서를 확인하세요. 시험을 앞두고 있다면 시간을 재고 한 회를 푼 뒤, 틀린 단원으로 돌아가 보세요.</p>
        <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
          <Link className="rounded-lg bg-white px-4 py-3 text-emerald-950" href="/guides">시험별 가이드</Link>
          <Link className="rounded-lg border border-emerald-500 px-4 py-3" href="/exams/civil-service-grade-9#past-papers">9급 기출·최종정답</Link>
          <Link className="rounded-lg border border-emerald-500 px-4 py-3" href="#practice">단원별 문제</Link>
        </div>
      </section>
      <GuideShelf />
      <h2 id="practice" className="mt-9 border-b border-foreground pb-2 text-lg font-bold">전체 자료</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">예상문제 {questionExams.length}개 종목 · 공통과목 포함 {totalQuestions.toLocaleString()}문항. 단원에서 정답과 해설을 펼칠 수 있습니다. <Link href="/editorial" className="underline">자료 출처와 편집 기준</Link></p>

      <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-8 lg:grid-cols-2">
        {boards.map(({ exam, cert }) =>
          cert ? (
            <section key={exam.slug}>
              <div className="flex items-baseline justify-between border-b border-foreground pb-1.5">
                <h2 className="text-sm font-bold">
                  <Link href={`/exams/${exam.slug}`} className="hover:underline">
                    {exam.name} 예상문제
                  </Link>
                </h2>
                <Link href={`/exams/${exam.slug}`} className="text-xs text-muted-foreground hover:underline">
                  더보기 ›
                </Link>
              </div>
              <ul className="text-sm">
                {cert.units.slice(0, PREVIEW_ROWS).map((unit) => (
                  <li key={unit.id} className="flex items-baseline gap-2 border-b px-1 py-1.5">
                    <Link
                      href={`/exams/${exam.slug}/questions/${unit.id}`}
                      className="min-w-0 truncate hover:underline"
                    >
                      {unit.name}
                    </Link>
                    <span className="shrink-0 text-xs font-bold text-emerald-700">
                      [{unit.questions.length}]
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-1.5 px-1 text-xs text-muted-foreground">
                <Link href={`/exams/${exam.slug}/summary`} className="hover:underline">핵심요약</Link>
                {' · '}
                <Link href={`/exams/${exam.slug}/info`} className="hover:underline">시험 정보</Link>
                {' · '}단원 {exam.unitCount}개, {exam.questionCount.toLocaleString()}문항
              </p>
            </section>
          ) : null
        )}
      </div>

      {conceptExams.length > 0 && (
        <section className="mt-10">
          <div className="flex items-baseline justify-between border-b border-foreground pb-1.5">
            <h2 className="text-sm font-bold">핵심개념 자료</h2>
            <Link href="/concepts" className="text-xs text-muted-foreground hover:underline">
              더보기 ›
            </Link>
          </div>
          <ul className="grid grid-cols-1 text-sm sm:grid-cols-2">
            {conceptExams.map((exam) => (
              <li key={exam.slug} className="flex items-baseline gap-2 border-b px-1 py-1.5">
                <Link href={`/exams/${exam.slug}/concepts`} className="min-w-0 truncate hover:underline">
                  {exam.name} 핵심개념
                </Link>
                <span className="shrink-0 text-xs font-bold text-emerald-700">[{exam.conceptCount}]</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
