import {ScheduleLink, focus} from '@/components/ScheduleLink'
import {annualFor} from '@/lib/guide-annual'
import {workshops} from '@/lib/workshops'
import type { Metadata } from 'next'
import Link from '@/components/SiteLink'
import { notFound } from 'next/navigation'
import { CertTabs } from '@/components/CertTabs'
import { CertAppBanner } from '@/components/CertAppBanner'
import { getCertContent, getCertSlugs, certTitle } from '@/lib/cert-content'
import { formatRange, getExamInfo, groupRounds, type ExamRound } from '@/lib/exam-info'
import { SITE_URL } from '@/lib/site'
import { getMockExam } from '@/lib/mock-exam'

interface PageProps {
  params: Promise<{ bundle_id: string }>
}

export const dynamicParams = false

export async function generateStaticParams() {
  return (await getCertSlugs()).map((bundle_id) => ({ bundle_id }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { bundle_id } = await params
  const cert = await getCertContent(bundle_id)
  if (!cert) return {}

  const info = await getExamInfo(bundle_id)
  const topics = ['시험 형식', '합격 기준']
  if (focus.includes(bundle_id) || info?.schedules.length || bundle_id === 'sahoebogjisa1geup') topics.push('시험 일정')
  if (info?.pass_rates.length) topics.push('합격률')
  return {
    title: `${cert.name} ${topics.join("·")} - JMK Contents`,
    description: `${certTitle(cert)} ${topics.join(', ')} 정보를 확인하고 단원별 예상문제를 풀어 보세요.`,
    alternates: { canonical: `${SITE_URL}/exams/${bundle_id}/info` },
  }
}

// 공개 API에는 기사 공통 발표일과 정규·빈자리 접수를 합친 범위가 들어올 수 있다.
const verifiedPracticalCodes: Readonly<Record<string, string | undefined>> = {
  jeongigisa: '1150',
  tomokgisa: '1250',
  jogyeonggisa: '1370',
}

// Q-Net 종목별 일정에서 확인한 2026년 정기 기사 1~3회 실기 일정.
const verifiedPractical2026 = [
  ['2026-03-23', '2026-03-26', '2026-04-12', '2026-04-13', '2026-06-12'],
  ['2026-06-22', '2026-06-25', '2026-07-12', '2026-07-13', '2026-09-11'],
  ['2026-09-21', '2026-09-28', '2026-10-18', '2026-10-19', '2026-12-18'],
] as const

function applyVerifiedPractical(round: ExamRound, code: string | undefined): ExamRound {
  const dates = code && round.year === 2026 ? verifiedPractical2026[round.round - 1] : undefined
  if (!dates) return round
  const [regularStart, regularEnd, vacancyStart, vacancyEnd, result] = dates
  return {
    ...round,
    practicalApply: [
      `정규 접수 ${formatRange(regularStart, regularEnd)}`,
      `빈자리 접수 ${formatRange(vacancyStart, vacancyEnd)}`,
    ],
    practical: { ...round.practical, apply_start: regularStart, apply_end: regularEnd, result },
  }
}

function ScheduleTable({ rounds }: { rounds: ExamRound[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-sm">
        <thead className="border-y bg-muted/40 text-xs text-muted-foreground">
          <tr>
            <th className="px-2 py-2 text-left font-normal">회차</th>
            <th className="px-2 py-2 text-left font-normal">필기 접수</th>
            <th className="px-2 py-2 text-left font-normal">필기 시험</th>
            <th className="px-2 py-2 text-left font-normal">필기 발표</th>
            <th className="px-2 py-2 text-left font-normal">실기 접수</th>
            <th className="px-2 py-2 text-left font-normal">실기 시험</th>
            <th className="px-2 py-2 text-left font-normal">최종 발표</th>
          </tr>
        </thead>
        <tbody>
          {rounds.map((round) => (
            <tr key={`${round.year}-${round.round}`} className="border-b align-top tabular-nums">
              <td className="whitespace-nowrap px-2 py-2">
                {round.year}년 {round.round}회
              </td>
              <td className="px-2 py-2">
                {round.writtenApply.map((range) => (
                  <div key={range}>{range}</div>
                ))}
              </td>
              <td className="px-2 py-2">{formatRange(round.written.exam_start, round.written.exam_end)}</td>
              <td className="px-2 py-2">{formatRange(round.written.result, '')}</td>
              <td className="px-2 py-2">
                {round.practicalApply.length > 0 ? round.practicalApply.map((range) => <div key={range}>{range}</div>) : '-'}
              </td>
              <td className="px-2 py-2">
                {formatRange(round.practical.exam_start, round.practical.exam_end) || '-'}
              </td>
              <td className="px-2 py-2">{formatRange(round.practical.result, '') || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default async function ExamInfoPage({ params }: PageProps) {
  const { bundle_id } = await params
  const cert = await getCertContent(bundle_id)
  if (!cert) notFound()

  const info = await getExamInfo(bundle_id)
  const annual = annualFor(workshops.find(c=>c.slug===bundle_id)?.code??0)
  // 정적 페이지의 기준일은 배포 빌드 시점의 한국 날짜다.
  const verifiedCode = verifiedPracticalCodes[bundle_id]
  const scheduleUrl = verifiedCode
    ? `https://www.q-net.or.kr/crf005.do?id=crf00503s02&jmCd=${verifiedCode}`
    : cert.authority.url
  const rounds = info ? groupRounds(info.schedules).map((round) => applyVerifiedPractical(round, verifiedCode)) : []
  const cutoff = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())
  const upcoming = rounds.filter((round) => (round.written.exam_end || round.written.exam_start) >= cutoff)
  const past = rounds.filter((round) => !upcoming.includes(round))
  const { exam } = cert
  const mockExam = getMockExam(bundle_id)
  const writtenQuestions = mockExam && 'questions' in mockExam ? mockExam.questions : exam.question_count
  const writtenMinutes = mockExam && 'questions' in mockExam ? mockExam.minutes : exam.time_limit_min
  const showEstimatedWeights = cert.weights_are_question_counts && writtenQuestions === exam.question_count
  const isSocialWorkerExam = bundle_id === 'sahoebogjisa1geup'
  const subjects = cert.subjects.length > 1 ? cert.subjects : ['']

  return (
    <div>
      <div className="mb-3 text-xs text-muted-foreground">
        <Link href="/exams" className="hover:underline">종목 목록</Link>
        {' › '}
        <Link href={`/exams/${bundle_id}`} className="hover:underline">{cert.name}</Link>
        {' › '}
        <span>시험 정보</span>
      </div>

      <CertTabs slug={bundle_id} active="info" />

      <h1 className="mb-6 border-b border-foreground pb-3 text-lg font-bold">{certTitle(cert)} 시험 정보</h1>

      <section className="mb-10">
        <h2 className="text-base font-bold mb-3">시험 형식</h2>
        <dl className="grid grid-cols-[8rem_1fr] gap-y-2 border p-5">
          <dt className="text-muted-foreground">문항 수</dt>
          <dd>{cert.question_count_text || `${writtenQuestions}문항 (객관식)`}</dd>
          <dt className="text-muted-foreground">시험 시간</dt>
          <dd>{cert.time_text || `${writtenMinutes}분`}</dd>
          <dt className="text-muted-foreground">합격 기준</dt>
          <dd>
            {isSocialWorkerExam ? (
              <>
                <p>총점 200점 중 120점 이상이면서, 아래 세 과목 기준을 모두 충족해야 합니다.</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5">
                  <li>사회복지기초: 50점 중 20점 이상</li>
                  <li>사회복지실천: 75점 중 30점 이상</li>
                  <li>사회복지정책과 제도: 75점 중 30점 이상</li>
                </ul>
                <a href="https://www.q-net.or.kr/cst002.do?artlSeq=5249524&gId=52&gSite=L&id=cst00202" target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm underline underline-offset-4">
                  Q-Net 합격예정자 결정기준
                </a>
              </>
            ) : cert.pass_text || ((cert.pass_rule || (cert.subjects.length > 1 ? 'per_subject' : 'total')) === 'per_subject'
              ? '과목당 40점 이상, 전 과목 평균 60점 이상 (100점 만점)'
              : `100점 만점에 60점 이상 (${exam.pass_count}문항 이상 정답)`)}
          </dd>
          <dt className="text-muted-foreground">시행처</dt>
          <dd>
            <a href={cert.authority.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              {cert.authority.name}
            </a>
          </dd>
        </dl>
      </section>

      <section className="mb-10">
        <h2 className="text-base font-bold mb-3">시험 일정과 접수</h2>
        <ScheduleLink slug={bundle_id} />
        {isSocialWorkerExam ? (
          <div className="border p-4 text-sm">
            <h3 className="font-semibold">2027년 제25회 사회복지사 1급 (한국시간)</h3>
            <dl className="mt-2 grid grid-cols-[minmax(5.5rem,auto)_1fr] gap-x-3 gap-y-2">
              <dt className="text-muted-foreground">정기 원서접수</dt>
              <dd>2026년 12월 7일 09:00 ~ 12월 11일 18:00</dd>
              <dt className="text-muted-foreground">빈자리 접수</dt>
              <dd>2027년 1월 7일 ~ 1월 8일 (잔여석이 있는 경우)</dd>
              <dt className="text-muted-foreground">필기시험</dt>
              <dd>2027년 1월 16일(토)</dd>
            </dl>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
              <a href="https://www.q-net.or.kr/man001.do?gId=52&gSite=L" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Q-Net 제25회 시험 일정</a>
              <a href="https://www.q-net.or.kr/rcv003.do?gSite=Q&id=rcv00301&jmCd=2960" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Q-Net 원서접수 현황</a>
            </div>
          </div>
        ) : rounds.length > 0 ? (
          <>
            {focus.includes(bundle_id) && rounds.every(r=>r.year < 2027) ? null : upcoming.length > 0 ? (
              <><p className="mb-2 text-xs text-muted-foreground">{cutoff} 기준 필기 종료일이 지나지 않은 회차입니다. 접수가 마감된 회차도 포함합니다.</p><ScheduleTable rounds={upcoming} /></>
            ) : (
              <p className="border p-4 text-sm text-muted-foreground">
                이 페이지에 수록된 필기 일정은 {cutoff} 기준으로 모두 지났습니다. 다음 접수일은{' '}
                <a className="underline" href={scheduleUrl}>{cert.authority.name} 공고</a>에서 확인하세요.
              </p>
            )}
            {past.length > 0 && (
              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-muted-foreground">
                  지난 회차 {past.length}개 보기
                </summary>
                <div className="mt-2">
                  <ScheduleTable rounds={past} />
                </div>
              </details>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              {info?.source.name}에서 {info?.fetched_on}에 받은 자료입니다. 접수 기간이 둘 이상 적힌 회차는 공단이
              접수를 나눠 받는 경우입니다. 일정은 바뀔 수 있으니 접수 전에{' '}
              <a href={cert.authority.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                {cert.authority.name}
              </a>
              에서 확인하세요.
              {verifiedCode && (
                <>
                  {' '}2026년 실기 접수와 최종 발표는{' '}
                  <a href={scheduleUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    Q-Net 종목별 일정
                  </a>
                  을 기준으로 정정했습니다. 최종 발표는 해당일 오전 9시(한국시간)입니다.
                </>
              )}
            </p>
          </>
        ) : (
          <p className="border p-4 text-sm text-muted-foreground">
            시험 일정과 원서 접수 기간은{' '}
            <a href={cert.authority.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              {cert.authority.name}
            </a>
            에서 확인할 수 있습니다.
          </p>
        )}
      </section>

      {info && info.pass_rates.length > 0 && (
        <section className="mb-10">
          <h2 className="text-base font-bold mb-3">합격률과 응시자 수</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="border-y bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-2 py-2 text-left font-normal">연도</th>
                  <th className="px-2 py-2 text-right font-normal">필기 응시</th>
                  <th className="px-2 py-2 text-right font-normal">필기 합격</th>
                  <th className="px-2 py-2 text-right font-normal">필기 합격률</th>
                  <th className="px-2 py-2 text-right font-normal">실기 응시</th>
                  <th className="px-2 py-2 text-right font-normal">실기 합격</th>
                  <th className="px-2 py-2 text-right font-normal">실기 합격률</th>
                </tr>
              </thead>
              <tbody>
                {info.pass_rates.map(raw=>annual?.find(r=>r.year===raw.year)??raw).map((row) => (
                  <tr key={row.year} className="border-b tabular-nums">
                    <td className="px-2 py-2">{row.year}</td>
                    <td className="px-2 py-2 text-right">{row.written?.applicants.toLocaleString() ?? '-'}</td>
                    <td className="px-2 py-2 text-right">{row.written?.passed.toLocaleString() ?? '-'}</td>
                    <td className="px-2 py-2 text-right font-bold text-emerald-700">
                      {row.written ? `${row.written.rate}%` : '-'}
                    </td>
                    <td className="px-2 py-2 text-right">{row.practical?.applicants.toLocaleString() ?? '-'}</td>
                    <td className="px-2 py-2 text-right">{row.practical?.passed.toLocaleString() ?? '-'}</td>
                    <td className="px-2 py-2 text-right font-bold">
                      {row.practical ? `${row.practical.rate}%` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            공단 공개 자료 기준입니다. 회차별 합산과 연간 검정현황은 집계 범위가 다를 수 있습니다.
            {(annual || bundle_id === 'miyongsa-ilban') && ' 2026.12.16 정정 · 2021~2025년 수치를 큐넷 연간 검정현황으로 교체했습니다.'}
          </p>
        </section>
      )}

      {info && info.how_to.length > 0 && (
        <section className="mb-10">
          <h2 className="text-base font-bold mb-3">응시 방법 (공단 안내)</h2>
          <ul className="space-y-1 border p-4 text-sm leading-relaxed">
            {info.how_to.map((line, index) => (
              <li key={index} className={line.startsWith('-') ? 'pl-3' : 'font-medium'}>
                {line}
              </li>
            ))}
          </ul>
        </section>
      )}

      {info && (
        <section className="mb-10">
          <h2 className="text-base font-bold mb-3">준비물</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
            <li>신분증. 신분증이 없으면 응시할 수 없습니다.</li>
            <li>수험표. 접수한 뒤 Q-Net에서 출력하거나 화면으로 확인합니다.</li>
            <li>필기시험은 컴퓨터로 치릅니다(CBT). 시험장과 입실 시간은 수험표에 나옵니다.</li>
            <li>
              실기시험 준비물은 종목마다 다릅니다. Q-Net의 「수험자 지참 준비물」에서 종목별 목록을 확인하세요.
            </li>
          </ul>
        </section>
      )}

      <section className="mb-10">
        <h2 className="text-base font-bold mb-3">출제기준 단원</h2>
        {subjects.map((subject) => {
          const outline = cert.outline.filter((unit) => !subject || unit.subject === subject)
          if (outline.length === 0) return null

          return (
            <div key={subject || 'all'} className="mb-6">
              {subject && <h3 className="font-semibold mb-2">{subject}</h3>}
              <ul className="divide-y border">
                {outline.map((unit) => {
                  const hasQuestions = cert.units.some((entry) => entry.id === unit.id)

                  return (
                    <li key={unit.id} className="flex items-center justify-between gap-4 px-5 py-3">
                      {hasQuestions ? (
                        <Link href={`/exams/${bundle_id}/questions/${unit.id}`} className="underline underline-offset-4">
                          {unit.name}
                        </Link>
                      ) : (
                        <span>{unit.name}</span>
                      )}
                      {showEstimatedWeights && unit.weight > 0 && (
                        <span className="shrink-0 text-sm text-muted-foreground">약 {unit.weight}문항</span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
        {showEstimatedWeights && (
          <p className="text-sm text-muted-foreground">
            {cert.outline_weights_note || '단원별 문항 수는 출제기준과 기출 분석으로 추정한 값이며 회차마다 달라질 수 있습니다.'}
          </p>
        )}
      </section>

      <CertAppBanner slug={bundle_id} name={cert.name} iosUrl={cert.ios_url} />
    </div>
  )
}
