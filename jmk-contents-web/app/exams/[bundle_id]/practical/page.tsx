import { CertAppBanner } from '@/components/CertAppBanner'
import type { ComponentType } from 'react'
import type { Metadata } from 'next'
import Link from '@/components/SiteLink'
import { notFound } from 'next/navigation'
import { CertTabs } from '@/components/CertTabs'
import { ExcavatorCourse } from '@/components/ExcavatorCourse'
import { ForkliftCourse } from '@/components/ForkliftCourse'
import { PracticalQuiz } from '@/components/PracticalParts'
import { getCertContent } from '@/lib/cert-content'
import { getExamInfo } from '@/lib/exam-info'
import { practicalSlugs } from '@/lib/practical'
import { practicalContent } from '@/lib/practical-content'
import { SITE_URL } from '@/lib/site'

interface PageProps {
  params: Promise<{ bundle_id: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return practicalSlugs.map((bundle_id) => ({ bundle_id }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { bundle_id } = await params
  const content = practicalContent[bundle_id]
  return {
    title: content?.title,
    description: content?.description,
    alternates: { canonical: `${SITE_URL}/exams/${bundle_id}/practical` },
  }
}

const courses: Record<string, ComponentType> = {
  jigechaunjeongineungsa: ForkliftCourse,
  gulchakgiunjeongineungsa: ExcavatorCourse,
}

export default async function PracticalPage({ params }: PageProps) {
  const { bundle_id } = await params
  const cert = await getCertContent(bundle_id)
  const content = practicalContent[bundle_id]
  const Course = courses[bundle_id]
  if (!cert || !content || !Course) notFound()

  const base = `/exams/${bundle_id}`
  const latest = (await getExamInfo(bundle_id))?.pass_rates[0]
  const facts = [
    ['시험시간', content.time],
    ['합격 기준', '60점 이상'],
    ['배점', content.points],
    ...(latest?.practical ? [[`${latest.year}년 합격률`, `${latest.practical.rate}%`]] : []),
  ]

  return (
    <div className="break-keep">
      <div className="mb-3 text-xs text-muted-foreground">
        <Link href="/exams" className="hover:underline">종목 목록</Link>
        {' › '}
        <Link href={base} className="hover:underline">{cert.name}</Link>
        {' › '}
        <span>실기</span>
      </div>

      <CertTabs slug={bundle_id} active="practical" />

      <h1 className="text-xl font-bold">{cert.name} 실기 공부방</h1>
      <p className="mt-1 text-sm text-muted-foreground">{content.intro}</p>

      <CertAppBanner slug={bundle_id} name={cert.name} iosUrl={cert.ios_url} />
      <dl className="mt-4 grid grid-cols-2 gap-y-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-emerald-900/70">{label}</dt>
            <dd className="font-bold text-emerald-950 sm:text-lg">{value}</dd>
          </div>
        ))}
      </dl>

      <section id="course" className="mt-10 scroll-mt-4">
        <h2 className="text-base font-bold">코스와 작업 순서</h2>
        <p className="mb-3 mt-1 text-sm text-muted-foreground">{content.courseNote}</p>
        <Course />
      </section>

      <section id="numbers" className="mt-10 scroll-mt-4">
        <h2 className="mb-3 text-base font-bold">기억할 숫자</h2>
        <dl className="border-t border-foreground">
          {content.numbers.map(([value, text]) => (
            <div key={value} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-2 border-b px-2 py-2.5">
              <dt className="font-bold">{value}</dt>
              <dd className="text-sm leading-relaxed">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="disqualified" className="mt-10 scroll-mt-4">
        <h2 className="text-base font-bold">실격 기준</h2>
        <p className="mb-3 mt-1 text-sm text-muted-foreground">
          아래 상황은 점수와 관계없이 채점에서 제외됩니다. 주요 항목을 작업별로 묶었으며, 전체 목록은{' '}
          <a href={content.paper} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">큐넷 공개문제</a>에서 확인하세요.
        </p>
        <div className="grid gap-6 sm:grid-cols-3">
          {content.failures.map(([group, items]) => (
            <div key={group}>
              <h3 className="border-b border-red-700 pb-1.5 text-sm font-bold text-red-700">{group}</h3>
              <ul className="text-sm leading-relaxed">
                {items.map((item) => <li key={item} className="border-b py-2">{item}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="quiz" className="mt-10 scroll-mt-4">
        <h2 className="text-base font-bold">실격 판단 연습</h2>
        <p className="mb-3 mt-1 text-sm text-muted-foreground">상황을 읽고 실격인지 골라 보세요.</p>
        <PracticalQuiz quiz={content.quiz} />
      </section>

      <section id="checklist" className="mt-10 scroll-mt-4">
        <h2 className="mb-3 text-base font-bold">시험 전 점검표</h2>
        <div className="grid border-t border-foreground text-sm sm:grid-cols-2 sm:gap-x-6">
          {content.checklist.map((item) => (
            <label key={item} className="flex min-h-12 cursor-pointer items-center gap-2.5 border-b px-2 py-2">
              <input type="checkbox" className="size-4.5 shrink-0 accent-emerald-700" />
              {item}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          작업복장은 채점에 들어갑니다. 세부 복장과 준비물은 응시 회차의 큐넷 지참 목록에서 확인하세요. 실기 응시료는 {content.fee}입니다(2026년 12월 19일{' '}
          <a href={content.qnet} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">큐넷</a> 확인).
        </p>
      </section>

      <section className="mt-10 grid rounded-xl border border-emerald-200 bg-emerald-50 text-sm text-emerald-950 sm:grid-cols-2">
        <div className="p-5">
          <h2 className="font-bold">집에서 코스 익히기</h2>
          <p className="mb-3 mt-1 leading-relaxed">{content.app}</p>
          <Link href={`${base}#app-download`} className="inline-flex min-h-11 items-center rounded-md bg-emerald-700 px-4 font-bold text-white hover:underline">3D 연습 앱 보기</Link>
        </div>
        <div className="border-t border-emerald-200 p-5 sm:border-l sm:border-t-0">
          <h2 className="font-bold">실제 장비로 연습하기</h2>
          <p className="mb-3 mt-1 leading-relaxed">고용24에서 내일배움카드로 들을 수 있는 {content.machine} 과정을 찾아보세요.</p>
          <a href="https://www.work24.go.kr" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-md border border-emerald-700 bg-white px-4 hover:underline">고용24에서 과정 찾기</a>
        </div>
      </section>

      <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
        참고: 한국산업인력공단 {content.paperNote}와 종목별 상세정보. 설명과 약도는 JMK Contents가 새로 작성했습니다. 시험 내용은 바뀔 수 있으니 응시 전에 큐넷에서 최신 내용을 확인하세요.
      </p>
    </div>
  )
}
