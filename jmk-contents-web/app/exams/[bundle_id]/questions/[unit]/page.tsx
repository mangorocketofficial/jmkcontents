import { ReviewLinks } from '@/components/ReviewLinks'
import shared from '@/data/shared-units.json'
import type { Metadata } from 'next'
import Link from '@/components/SiteLink'
import { notFound } from 'next/navigation'
import { CertTabs } from '@/components/CertTabs'
import { CertAppBanner } from '@/components/CertAppBanner'
import { QuestionText } from '@/components/QuestionText'
import { getCertContent, getCertSlugs, certTitle } from '@/lib/cert-content'
import { SITE_URL } from '@/lib/site'

interface PageProps {
  params: Promise<{ bundle_id: string; unit: string }>
}

export const dynamicParams = false

export async function generateStaticParams() {
  const slugs = await getCertSlugs()
  const certs = await Promise.all(slugs.map((slug) => getCertContent(slug)))

  return certs.flatMap((cert) =>
    cert ? cert.units.map((unit) => ({ bundle_id: cert.slug, unit: unit.id })) : []
  )
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { bundle_id, unit: unitId } = await params
  const cert = await getCertContent(bundle_id)
  const unit = cert?.units.find((entry) => entry.id === unitId)
  if (!cert || !unit) return {}

  const path = '/exams/' + bundle_id + '/questions/' + unit.id
  return {
    title: `${cert.name} ${unit.name} 예상문제 ${unit.questions.length}문항 - JMK Contents`,
    description: `${certTitle(cert)} 「${unit.name}」 단원 예상문제 ${unit.questions.length}문항과 해설입니다.`,
    alternates: { canonical: SITE_URL + ((shared as Record<string,string>)[path] || path) },
  }
}

const CIRCLED = ['①', '②', '③', '④', '⑤']

export default async function UnitQuestionsPage({ params }: PageProps) {
  const { bundle_id, unit: unitId } = await params
  const cert = await getCertContent(bundle_id)
  const index = cert ? cert.units.findIndex((entry) => entry.id === unitId) : -1
  if (!cert || index < 0) notFound()

  const unit = cert.units[index]
  const previous = cert.units[index - 1]
  const next = cert.units[index + 1]
  const subunitNames = new Map(unit.subunits.map((sub) => [sub.id, sub.name]))

  return (
    <div>
      <div className="mb-3 text-xs text-muted-foreground">
        <Link href="/exams" className="hover:underline">종목 목록</Link>
        {' › '}
        <Link href={`/exams/${bundle_id}`} className="hover:underline">{cert.name}</Link>
        {' › '}
        <span>예상문제</span>
      </div>

      <CertTabs slug={bundle_id} active="questions" />

      <div className="border-b border-foreground pb-3">
        <h1 className="text-lg font-bold">
          {cert.name} {unit.name} 예상문제
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          {unit.subject && cert.subjects.length > 1 ? `${unit.subject} · ` : ''}
          {unit.questions.length}문항 ·{' '}
          <Link href={`/exams/${bundle_id}/summary#${unit.id}`} className="underline underline-offset-2">
            이 단원 핵심요약
          </Link>
        </p>
      </div>

      {bundle_id === 'comactiv1' && unit.id === 'u5' && (
        <section className="my-5 rounded-xl border p-4 text-sm leading-6">
          <h2 className="font-bold">인공지능 기초 · 세 개의 원으로 구분하기</h2>
          <p className="mt-2">큰 원에 인공지능, 그 안에 머신 러닝, 가장 작은 원에 딥 러닝을 적어 보세요. 조건을 사람이 미리 정해 둔 규칙 기반 시스템도 인공지능에 속할 수 있습니다. 그 시스템이 예시를 보고 규칙을 학습했다고 단정할 수 있을까요?</p>
          <details className="mt-2"><summary className="cursor-pointer font-bold">판단 기준 확인</summary>
            <p>미리 정한 규칙을 따르는 것만으로는 데이터에서 학습한 근거가 없습니다. 예를 들어 ‘무료’라는 단어가 있으면 메일을 차단하는 방식과, 분류된 메일 수천 건을 학습해 스팸을 예측하는 방식을 비교하세요. 두 번째 사례도 신경망 구조를 모르면 딥 러닝이라고 단정할 수 없습니다.</p>
          </details>
        </section>
      )}

      <nav id="practice-index" aria-label="문제 이동과 복습" className="my-4 scroll-mt-16 rounded-lg border p-4 text-sm">
        {unit.questions.length > 10 && (
          <details open={unit.questions.length <= 60}>
            <summary className="cursor-pointer font-semibold">문제 번호로 이동</summary>
            <div className="mt-2 flex flex-wrap gap-2">
              {unit.questions.map((q, i) => i % 10 === 0 && (
                <a key={q.id} href={'#' + q.id} className="rounded border px-3 py-2 hover:underline">
                  {i + 1}–{Math.min(i + 10, unit.questions.length)}번
                </a>
              ))}
            </div>
          </details>
        )}
        <p className="mt-2 leading-relaxed">답을 고른 뒤 해설을 펼쳐 보세요. 틀렸거나 확신이 없던 문제에 ‘다시 풀기’를 체크하면 이곳에 모입니다. 표시는 이 페이지를 보는 동안만 사용합니다.</p>
        <ReviewLinks key={bundle_id + '/' + unit.id} />
      </nav>
      <ol id="practice-list" className="text-[15px] leading-relaxed break-words">
        {unit.questions.map((question, questionIndex) => (
          <li key={question.id} id={question.id} className="scroll-mt-16 border-b py-5 target:bg-muted/30">
            {subunitNames.has(question.unit_id) && (
              <p className="mb-1 text-xs text-muted-foreground">[{subunitNames.get(question.unit_id)}]</p>
            )}
            <div className="font-medium whitespace-pre-wrap">
              <span className="text-emerald-700">{questionIndex + 1}.</span> <QuestionText text={question.stem} />
            </div>
            <ul className="mt-2 space-y-1 pl-1">
              {question.choices.map((choice, choiceIndex) => (
                <li key={choiceIndex} className="whitespace-pre-wrap">
                  {CIRCLED[choiceIndex] || `${choiceIndex + 1}.`} <QuestionText text={choice} />
                </li>
              ))}
            </ul>
            <details className="mt-3 border bg-muted/40 px-3 py-2">
              <summary className="cursor-pointer text-sm font-medium">정답과 해설 보기</summary>
              <div className="mt-2 space-y-2 text-sm leading-relaxed">
                <p>
                  <strong>정답 {CIRCLED[question.answer - 1] || question.answer}</strong>
                </p>
                {question.basis && <div className="whitespace-pre-wrap"><QuestionText text={question.basis} /></div>}
                {Object.keys(question.wrong).length > 0 && (
                  <ul className="space-y-1 text-muted-foreground">
                    {Object.entries(question.wrong).map(([number, reason]) => (
                      <li key={number} className="whitespace-pre-wrap">
                        {CIRCLED[Number(number) - 1] || number} <QuestionText text={reason} />
                      </li>
                    ))}
                  </ul>
                )}
                {question.point && (
                  <p className="border bg-background px-3 py-2">
                    <strong className="text-emerald-700">암기 포인트</strong> <QuestionText text={question.point} />
                  </p>
                )}
              </div>
            </details>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <label className="flex cursor-pointer items-center gap-2 py-2">
                <input type="checkbox" className="size-4" data-review={questionIndex + 1}
                  value={question.id} aria-label={String(questionIndex + 1) + '번 다시 풀기'} />
                다시 풀기
              </label>
              <a href="#practice-index" className="py-2 underline underline-offset-4">복습 목록으로</a>
            </div>
          </li>
        ))}
      </ol>


      <table className="w-full border-t border-foreground text-sm">
        <tbody>
          {next && (
            <tr className="border-b">
              <td className="w-16 px-2 py-2 text-xs text-muted-foreground">다음 단원</td>
              <td className="px-2 py-2">
                <Link href={`/exams/${bundle_id}/questions/${next.id}`} className="hover:underline">
                  {next.name} 예상문제
                </Link>{' '}
                <span className="text-xs font-bold text-emerald-700">[{next.questions.length}]</span>
              </td>
            </tr>
          )}
          {previous && (
            <tr className="border-b">
              <td className="w-16 px-2 py-2 text-xs text-muted-foreground">이전 단원</td>
              <td className="px-2 py-2">
                <Link href={`/exams/${bundle_id}/questions/${previous.id}`} className="hover:underline">
                  {previous.name} 예상문제
                </Link>{' '}
                <span className="text-xs font-bold text-emerald-700">[{previous.questions.length}]</span>
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <p className="mt-3">
        <Link href={`/exams/${bundle_id}`} className="inline-block border px-3 py-1.5 text-sm hover:bg-muted/50">
          목록
        </Link>
      </p>
      <CertAppBanner slug={bundle_id} name={cert.name} iosUrl={cert.ios_url} />
    </div>
  )
}
