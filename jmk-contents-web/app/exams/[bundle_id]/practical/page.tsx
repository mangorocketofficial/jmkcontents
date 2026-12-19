import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CertTabs } from '@/components/CertTabs'
import { ForkliftCourse, ForkliftQuiz } from '@/components/ForkliftCourse'
import { getCertContent } from '@/lib/cert-content'
import { getExamInfo } from '@/lib/exam-info'
import { hasPractical, practicalSlugs } from '@/lib/practical'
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
  return {
    title: '지게차운전기능사 실기 코스 순서·실격 기준 - JMK Contents',
    description: '지게차운전기능사 실기 코스를 움직이는 약도로 6단계씩 익히고, 포크 높이와 실격 기준, 시험 전 점검표를 확인하세요.',
    alternates: { canonical: `${SITE_URL}/exams/${bundle_id}/practical` },
  }
}

const QNET = 'https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=7875'
const QNET_PAPER = 'https://www.q-net.or.kr/cst006.do?artlSeq=5211260&brdId=Q006&gId=&gSite=Q&id=cst00602'

const numbers = [
  ['1분', '출발 신호 뒤 이 시간 안에 앞바퀴가 출발선을 지나야 합니다.'],
  ['20~30cm', '코스를 이동할 때 유지하는 포크 높이입니다.'],
  ['50cm', '주행구간에서 포크가 이 높이를 넘으면 실격입니다.'],
  ['20cm', '파렛트를 내려놓은 위치가 가로나 세로로 이보다 더 어긋나거나, 포크가 이보다 더 덜 들어가면 실격입니다.'],
]

const failures = [
  ['출발과 시간', ['1분 안에 출발선을 지나지 못함', '시험시간 4분을 넘김', '조작 실수로 시동이 한 번이라도 꺼짐', '포크를 바닥에 댄 채 출발선까지 감']],
  ['주행', ['코스 선을 밟음 (후진선 제외, 출발·도착선은 화물을 실었을 때만 적용)', '정해진 순서나 코스를 따르지 않음', '주행구간에서 포크가 50cm를 넘음', '주행 중 포크나 파렛트가 바닥에 닿음']],
  ['화물 작업', ['포크로 드럼통을 건드리거나 넘어뜨림', '화물이나 이동 파렛트를 떨어뜨림', '바닥의 표준 파렛트를 포크로 밀어냄', '이동 파렛트를 싣지 않고 작업구역을 벗어남']],
] as const

const checklist = [
  '신분증과 수험표를 챙겼다',
  '시험장 위치와 입실 시간을 확인했다',
  '작업복장을 큐넷 지참 목록과 맞춰 봤다',
  '6단계 순서를 보지 않고 말할 수 있다',
  '전날부터 술을 마시지 않았다 (시작 전 음주 측정)',
  '휴대폰과 시계는 시험 전에 제출한다',
]

export default async function PracticalPage({ params }: PageProps) {
  const { bundle_id } = await params
  const cert = await getCertContent(bundle_id)
  if (!cert || !hasPractical(bundle_id)) notFound()

  const base = `/exams/${bundle_id}`
  const latest = (await getExamInfo(bundle_id))?.pass_rates[0]
  const facts = [
    ['시험시간', '4분'],
    ['합격 기준', '60점 이상'],
    ['배점', '하차 55 · 상차 45'],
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
      <p className="mt-1 text-sm text-muted-foreground">코스 순서를 먼저 익히고, 점수보다 앞서 실격 기준부터 확인하세요.</p>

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
        <p className="mb-3 mt-1 text-sm text-muted-foreground">단계를 누르면 지게차가 해당 구간을 움직입니다. 실선은 전진, 점선은 후진입니다.</p>
        <ForkliftCourse />
      </section>

      <section id="numbers" className="mt-10 scroll-mt-4">
        <h2 className="mb-3 text-base font-bold">기억할 숫자</h2>
        <dl className="border-t border-foreground">
          {numbers.map(([value, text]) => (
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
          <a href={QNET_PAPER} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">큐넷 공개문제</a>에서 확인하세요.
        </p>
        <div className="grid gap-6 sm:grid-cols-3">
          {failures.map(([group, items]) => (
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
        <ForkliftQuiz />
      </section>

      <section id="checklist" className="mt-10 scroll-mt-4">
        <h2 className="mb-3 text-base font-bold">시험 전 점검표</h2>
        <div className="grid border-t border-foreground text-sm sm:grid-cols-2 sm:gap-x-6">
          {checklist.map((item) => (
            <label key={item} className="flex min-h-12 cursor-pointer items-center gap-2.5 border-b px-2 py-2">
              <input type="checkbox" className="size-4.5 shrink-0 accent-emerald-700" />
              {item}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          작업복장은 채점에 들어갑니다. 세부 복장과 준비물은 응시 회차의 큐넷 지참 목록에서 확인하세요. 실기 응시료는 25,200원입니다(2026년 12월 19일{' '}
          <a href={QNET} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">큐넷</a> 확인).
        </p>
      </section>

      <section className="mt-10 grid rounded-xl border border-emerald-200 bg-emerald-50 text-sm text-emerald-950 sm:grid-cols-2">
        <div className="p-5">
          <h2 className="font-bold">집에서 코스 익히기</h2>
          <p className="mb-3 mt-1 leading-relaxed">앱의 실기 3D 연습에서 9단계 시범과 4분 모의시험을 볼 수 있습니다. 1단계 시범은 무료입니다.</p>
          <Link href={`${base}#app-download`} className="inline-flex min-h-11 items-center rounded-md bg-emerald-700 px-4 font-bold text-white hover:underline">3D 연습 앱 보기</Link>
        </div>
        <div className="border-t border-emerald-200 p-5 sm:border-l sm:border-t-0">
          <h2 className="font-bold">실제 장비로 연습하기</h2>
          <p className="mb-3 mt-1 leading-relaxed">고용24에서 내일배움카드로 들을 수 있는 지게차 과정을 찾아보세요.</p>
          <a href="https://www.work24.go.kr" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-md border border-emerald-700 bg-white px-4 hover:underline">고용24에서 과정 찾기</a>
        </div>
      </section>

      <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
        참고: 한국산업인력공단 지게차운전기능사 공개문제(큐넷 2025년 12월 22일 게시)와 종목별 상세정보. 설명과 약도는 JMK Contents가 새로 작성했습니다. 시험 내용은 바뀔 수 있으니 응시 전에 큐넷에서 최신 내용을 확인하세요.
      </p>
    </div>
  )
}
