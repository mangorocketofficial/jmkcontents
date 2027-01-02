import Image from 'next/image'
import {ScheduleLink} from '@/components/ScheduleLink'
import { QuestionText } from '@/components/QuestionText'
import { Lesson } from '@/components/Lesson'
import { GuideLink } from '@/components/Guides'
import { PastPapers } from '@/components/PastPapers'
import { getSiteExams } from '@/lib/site-menu'
import { notFound } from 'next/navigation'
import { getAppByBundleId, getConceptsByAppId } from '@/lib/content'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { extractAppLegalInfo } from '@/lib/utils'
import { getExamStoreLinks } from '@/lib/exam-store-links'
import { getMockExam } from '@/lib/mock-exam'
import { appStoreUrl, googlePlayUrl, iosLabels, primaryIosUrl, storeAppsForExam } from '@/lib/store-catalog'
import { Apple, Download, Play, Smartphone } from 'lucide-react'
import Link from '@/components/SiteLink'
import { CertTabs } from '@/components/CertTabs'
import { countQuestions, getCertContent, type CertContent, certTitle } from '@/lib/cert-content'
import type { App } from '@/lib/firebase/types'

interface ExamPageProps {
  params: Promise<{
    bundle_id: string
  }>
}

export async function generateStaticParams() {
  return (await getSiteExams()).map(row => ({ bundle_id: row.slug }))
}

export const revalidate = 3600
const forkliftSlug = 'jigechaunjeongineungsa'
// 필기 앱 안에 실기 3D가 들어간 통합 앱 (9.3)
const writtenPracticalSlugs = new Set([forkliftSlug, 'gulchakgiunjeongineungsa', 'hansigjorigineungsa', 'miyongsa', 'miyongsa-ilban', 'jojugineungsa', 'jigeopsangdamsa2geup', 'sikpumanjeongisa', 'sikpumsaneobgisa'])
const writtenPracticalIntro: Record<string, string> = {
  sikpumanjeongisa: '필기 기출문제 풀이와 실기 필답형(직접 쓰기·자가채점·모의시험)을 한 앱에서 할 수 있습니다.',
  sikpumsaneobgisa: '필기 기출문제 풀이와 실기 작업형(순서·계산·답안 쓰기)을 한 앱에서 할 수 있습니다.',
  jojugineungsa: '필기 기출문제 풀이와 실기 시뮬레이터(레시피 40종 암기·3D 조주·모의시험)를 한 앱에서 할 수 있습니다.',
  jigeopsangdamsa2geup: '필기 기출문제 풀이와 실기 필답형(직접 쓰기·자가채점·모의시험)을 한 앱에서 할 수 있습니다.',
}
// 실기가 3D가 아니라 과제 카드·암기·순서 플래너인 통합 앱
const practicalCoachSlugs = new Set(['hansigjorigineungsa'])

// 종목 정보(Firestore)를 못 읽어도 콘텐츠 DB에 있는 종목은 게시판을 연다.
function certAsApp(cert: CertContent | null): App | null {
  if (!cert) return null
  const now = new Date()

  return {
    bundle_id: cert.slug,
    app_name: cert.name,
    app_category: cert.category === '공무원 시험' ? '공무원 시험' : undefined,
    status: 'published',
    app_store_url: cert.ios_url,
    created_at: now,
    updated_at: now,
  }
}

export async function generateMetadata({ params }: ExamPageProps) {
  const { bundle_id } = await params
  const cert = await getCertContent(bundle_id)
  const app = (await getAppByBundleId(bundle_id)) || certAsApp(cert)

  if (!app) {
    return { title: '시험을 찾을 수 없습니다' }
  }

  const civilExam = app.app_category === '공무원 시험'
  const generalRoom = civilExam || Boolean(app.official_exam_guide)
  const integratedDescription = bundle_id === 'ilsigjorigineungsa'
    ? '일식조리기능사 필기 대비 재료관리 연습 문제입니다. 생선 손질 전후의 무게로 수율과 1인분 원가를 계산합니다.'
    : writtenPracticalSlugs.has(bundle_id) ? app.description : undefined
  return {
    title: cert
      ? `${certTitle(cert)} 예상문제·핵심요약·시험 정보 - JMK Contents`
      : `${app.app_name} - ${generalRoom ? '필기 공부방' : '핵심개념'} - JMK Contents`,
    description: integratedDescription ?? (cert
      ? `${certTitle(cert)} 예상문제 ${countQuestions(cert).toLocaleString()}문항과 해설, 단원별 핵심요약, 시험 정보`
      : generalRoom ? app.description : `${app.app_name_full || app.app_name} 자격증 시험 핵심개념`),
    alternates: { canonical: `/exams/${bundle_id}` },
    openGraph: {
      title: `${app.app_name} ${civilExam ? '시험 학습' : '자격증 시험 학습'}`,
      description: integratedDescription ?? (generalRoom ? app.description : `${app.app_name_full || app.app_name} 핵심개념`),
      url: `https://www.jmkcontents.com/exams/${bundle_id}`,
      type: 'website',
      ...(app.icon_url ? { images: [{ url: app.icon_url }] } : {}),
    },
  }
}

export default async function ExamPage({ params }: ExamPageProps) {
  const { bundle_id } = await params
  const [storedApp, cert] = await Promise.all([
    getAppByBundleId(bundle_id),
    getCertContent(bundle_id),
  ])
  const concepts = !cert && storedApp ? await getConceptsByAppId(bundle_id) : []
  const app = storedApp || certAsApp(cert)

  if (!app) {
    notFound()
  }

  const civilExam = app.app_category === '공무원 시험'
  const storeLinks = getExamStoreLinks(bundle_id, {
    primaryIos: primaryIosUrl(bundle_id),
    catalog: app.app_store_url,
    ios: cert?.ios_url,
    android: app.google_play_url,
    toss: app.toss_miniapp_url,
  })
  const featuredStoreIds = new Set(storeLinks.flatMap(link => {
    const url = new URL(link.href)
    if (link.platform === 'ios') return url.pathname.match(/id(\d+)\/?$/)?.slice(1) ?? []
    if (link.platform === 'android') return [url.searchParams.get('id')]
    return []
  }))
  const relatedStoreApps = storeAppsForExam(bundle_id).flatMap(entry => {
    const ios = entry.ios && !featuredStoreIds.has(entry.ios) ? appStoreUrl(entry.ios, entry.iosRegion) : null
    const android = entry.android && !featuredStoreIds.has(entry.android) ? googlePlayUrl(entry.android) : null
    return ios || android ? [{ name: entry.name, ios, android }] : []
  })
  const hasAppDownloads = storeLinks.length > 0 || relatedStoreApps.length > 0
  const isForklift = bundle_id === forkliftSlug
  const tossSearchOnly = isForklift
  const isWrittenPractical = writtenPracticalSlugs.has(bundle_id)
    && !storeLinks.some((link) => link.platform === 'toss')
  const descriptionInfo = extractAppLegalInfo(app.description)
  const featured = bundle_id === 'miyongsa' || bundle_id === forkliftSlug
  const showPractice = cert && !featured && (!descriptionInfo.cleanedText ||
    descriptionInfo.cleanedText.includes('필기 시험 대비 예상문제와 해설, 단원별 핵심요약을 정리했습니다.'))
  const sampleUnit = cert && !featured ? cert.units.find(unit => unit.questions.length > 0) : null
  const sample = sampleUnit?.questions[0]
  const fullDescriptionInfo = extractAppLegalInfo(app.description_full)
  const termsOfUseUrl = descriptionInfo.termsOfUseUrl || fullDescriptionInfo.termsOfUseUrl
  const privacyPolicyUrl = descriptionInfo.privacyPolicyUrl || fullDescriptionInfo.privacyPolicyUrl

  const multiSubject = cert ? cert.subjects.length > 1 : false
  const mockExam = cert && getMockExam(bundle_id)

  return (
    <div>
      <div className="mb-3 text-xs text-muted-foreground">
        <Link href="/exams" className="hover:underline">종목 목록</Link>
        {' › '}
        <span>{cert?.name || app.app_name}</span>
      </div>

      <div className="mb-4">
        <h1 className="text-xl font-bold">{cert ? certTitle(cert) : `${app.app_name} 필기`} 공부방</h1>
        {bundle_id !== 'ilsigjorigineungsa' && !featured && !showPractice && descriptionInfo.cleanedText && (
          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{descriptionInfo.cleanedText}</p>
        )}
      </div>

      {cert && featured && (
        <p className="mb-4 text-sm leading-6">
          필기 {cert.exam.question_count}문항 · {cert.exam.time_limit_min}분 · {cert.exam.pass_count}문항 이상 정답
          {' · '}<Link className="underline" href={'/exams/'+bundle_id+'/info'}>일정과 합격률 확인</Link>
        </p>
      )}
      {cert && featured && <Lesson cert={cert} />}
      {sample && sampleUnit && (
        <section className="mb-5 rounded-xl border p-4 text-sm leading-6">
          <h2 className="font-bold">{sampleUnit.name} · 첫 문제</h2>
          <div className="my-2 whitespace-pre-wrap"><QuestionText text={sample.stem} /></div>
          <ol className="list-decimal space-y-1 pl-6">{sample.choices.map((choice,i) => <li className="whitespace-pre-wrap" key={i}><QuestionText text={choice} /></li>)}</ol>
          <details className="mt-3">
            <summary className="cursor-pointer font-semibold">정답과 해설 확인</summary>
            <div className="mt-2 whitespace-pre-wrap">{sample.answer}번 · <QuestionText text={sample.basis} /></div>
            <Link className="underline" href={'/exams/'+bundle_id+'/questions/'+sampleUnit.id}>단원에서 이어 풀기 →</Link>
          </details>
        </section>
      )}
      {bundle_id === 'ilsigjorigineungsa' && (
        <section className="mb-5 space-y-4 rounded-xl border p-4 text-sm leading-6">
          <h2 className="text-base font-bold">재료관리 연습 · 생선 한 마리로 몇 인분을 만들까?</h2>
          <p>구이용 생선 한 마리를 18,000원에 샀습니다. 구입할 때 무게는 1.2kg이고 머리, 뼈 등을 제거하니 900g이 남았습니다. 한 접시에 손질한 살 150g을 사용합니다. 양념비와 가열 중 무게 변화는 제외합니다.</p>
          <p>수율은 구입한 무게 중 실제 사용할 수 있는 부분의 비율입니다. 수율과 한 접시의 생선 원가를 차례로 구해 보세요.</p>
          <ol className="list-decimal space-y-1 pl-6">
            <li>75% · 2,250원</li>
            <li>75% · 3,000원</li>
            <li>25% · 3,000원</li>
          </ol>
          <details>
            <summary className="cursor-pointer font-semibold">정답과 계산 과정</summary>
            <p className="mt-2">정답은 2번입니다. 1.2kg을 1,200g으로 바꾸면 수율은 900 ÷ 1,200 × 100 = 75%입니다. 손질한 살로 900 ÷ 150 = 6접시를 만들 수 있으므로 한 접시는 18,000 ÷ 6 = 3,000원입니다.</p>
            <p className="mt-2">1번은 버린 부분까지 8접시에 나눠 담을 수 있다고 계산한 값입니다. 3번의 25%는 제거한 300g의 비율인 폐기율입니다.</p>
          </details>
          <details>
            <summary className="cursor-pointer font-semibold">응용 · 같은 수율로 10접시를 만들려면 몇 kg을 살까?</summary>
            <p className="mt-2">필요한 살은 150g × 10 = 1,500g입니다. 손질 전 무게를 구할 때는 수율로 나누므로 1,500 ÷ 0.75 = 2,000g, 즉 2kg입니다. 2kg에 75%를 곱하면 필요한 살 1.5kg이 되는지 검산해 보세요.</p>
          </details>
          <p className="text-xs text-muted-foreground">JMK Contents 자체 연습 문제입니다. 수율과 가격은 계산을 위한 가정입니다.</p>
        </section>
      )}
      <ScheduleLink slug={bundle_id} />
      <GuideLink slug={bundle_id} />
      {bundle_id.startsWith('civil-service-') && <Link href="/insights" className="mb-4 block text-sm font-semibold underline">9급 국가직·지방직 10개년 기출 분석 →</Link>}
      <PastPapers slug={bundle_id} />
      {cert ? (
        <>
          <CertTabs slug={bundle_id} active="questions" />
          {mockExam && ('notice' in mockExam ? (
            <p className="mb-4 rounded-md border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
              {mockExam.notice}
            </p>
          ) : (
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border bg-emerald-50/60 p-3 dark:bg-emerald-950/30">
              <Button asChild variant="outline">
                <a href={`/mock-exams/${bundle_id}.pdf`} download>
                  <Download aria-hidden="true" />
                  모의고사 1회분 PDF 다운로드
                </a>
              </Button>
              <span className="text-xs text-muted-foreground">{`${mockExam.questions}문항 · 정답·해설 포함`}</span>
              {mockExam.scope && <p className="w-full text-xs text-muted-foreground">{mockExam.scope}</p>}
            </div>
          ))}

          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th className="w-12 px-2 py-2 font-normal">번호</th>
                {multiSubject && (
                  <th className="hidden w-48 px-2 py-2 text-left font-normal sm:table-cell">과목</th>
                )}
                <th className="px-2 py-2 text-left font-normal">단원</th>
                <th className="w-20 px-2 py-2 text-right font-normal">문항</th>
              </tr>
            </thead>
            <tbody>
              {cert.units.map((unit, index) => (
                <tr key={unit.id} className="border-b hover:bg-muted/30">
                  <td className="px-2 py-2 text-center text-xs text-muted-foreground tabular-nums">{index + 1}</td>
                  {multiSubject && (
                    <td className="hidden px-2 py-2 text-xs text-muted-foreground sm:table-cell">{unit.subject}</td>
                  )}
                  <td className="px-2 py-2">
                    <Link href={`/exams/${bundle_id}/questions/${unit.id}`} className="hover:underline">
                      {unit.name} 예상문제
                    </Link>
                    {featured && unit.questions[0]?.point && (
                      <details className="mt-1 text-xs leading-5 text-muted-foreground">
                        <summary className="cursor-pointer">핵심 개념 미리 보기</summary>
                        <QuestionText text={unit.questions[0].point} />
                        <Link className="block underline" href={'/exams/'+bundle_id+'/summary#'+unit.id}>이 단원 전체 요약</Link>
                      </details>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">{unit.questions.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted-foreground">
            단원 {cert.units.length}개, 예상문제 {countQuestions(cert).toLocaleString()}문항. 모든 문항에 정답과 해설이 있습니다.
          </p>
        </>
      ) : !civilExam && concepts.length > 0 ? (
        <ul className="border-t border-foreground text-sm">
          <li className="border-b px-2 py-2">
            <Link href={`/exams/${bundle_id}/concepts`} className="hover:underline">
              {app.app_name} 핵심개념
            </Link>{' '}
            <span className="text-xs font-bold text-emerald-700">[{concepts.length}]</span>
          </li>
        </ul>
      ) : null}

      {civilExam && (
        <section className="mb-4 space-y-2 border-t border-foreground pt-3 text-sm">
          <h2 className="font-bold">학습 범위</h2>
          {!cert && app.categories?.length ? <p>{app.categories.join(' · ')}</p> : null}
          {fullDescriptionInfo.cleanedText && (
            <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">{fullDescriptionInfo.cleanedText}</p>
          )}
          {app.official_exam_guide && (
            <a href={app.official_exam_guide.url} className="inline-block underline underline-offset-4">
              {app.official_exam_guide.name}
            </a>
          )}
        </section>
      )}

      {!cert && !civilExam && fullDescriptionInfo.cleanedText && (
        <section className="mt-8">
          <h2 className="border-b pb-1.5 text-sm font-bold">시험 소개</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {bundle_id === 'ilsigjorigineungsa'
              ? '일식 재료관리, 음식조리 및 위생관리 영역을 객관식 60문항으로 평가합니다. 시험 시간은 60분입니다.'
              : fullDescriptionInfo.cleanedText}
          </p>
          {app.official_exam_guide && (
            <a href={app.official_exam_guide.url} className="mt-2 inline-block text-sm underline underline-offset-4">
              {app.official_exam_guide.name}
            </a>
          )}
        </section>
      )}

      {/* App Download - Secondary CTA */}
      {(hasAppDownloads || tossSearchOnly || termsOfUseUrl || privacyPolicyUrl) && <section id="app-download" className="mt-10 scroll-mt-6">
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle>{hasAppDownloads || tossSearchOnly ? "앱 다운로드" : "앱 정보"}</CardTitle>
            {!civilExam && <CardDescription>
              {isWrittenPractical ? (writtenPracticalIntro[bundle_id] ?? (bundle_id === 'miyongsa' || bundle_id === 'miyongsa-ilban' ? '필기 기출문제 풀이와 실기 코치(과제 카드·실전 타이머·자가 점검·암기 드릴)를 한 앱에서 할 수 있습니다.' : practicalCoachSlugs.has(bundle_id) ? '필기 기출문제 풀이와 실기 코치(과제 카드·암기 훈련·순서 플래너·주방 타이머)를 한 앱에서 할 수 있습니다.' : '필기 기출문제 풀이와 실기 3D 연습을 한 앱에서 할 수 있습니다.')) : `${app.app_name} 시험을 앱으로 준비하세요`}
            </CardDescription>}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              {app.icon_url && (
                <Image unoptimized width={48} height={48} src={app.icon_url} alt="" className="w-12 h-12 rounded-lg" />
              )}
              {storeLinks.map(({ platform, href, label }) => {
                const Icon = platform === 'ios' ? Apple : platform === 'android' ? Play : Smartphone
                return (
                  <Button key={platform} asChild variant="outline" className="min-h-11">
                    <a href={href} target="_blank" rel="noopener noreferrer" data-store={platform}>
                      <Icon aria-hidden="true" />
                      {platform === 'ios' ? iosLabels[new URL(href).pathname.split('/')[1] as keyof typeof iosLabels] || label : label}
                    </a>
                  </Button>
                )
              })}
              {app.rating !== undefined && app.rating > 0 && (
                <span className="text-sm text-muted-foreground">
                  ⭐ {app.rating.toFixed(1)}
                  {app.review_count !== undefined && app.review_count > 0 && (
                    <span> ({app.review_count.toLocaleString()})</span>
                  )}
                </span>
              )}
            </div>

            {isWrittenPractical && fullDescriptionInfo.cleanedText && (
              <p className="whitespace-pre-line text-sm leading-relaxed">{fullDescriptionInfo.cleanedText}</p>
            )}

            {relatedStoreApps.length > 0 && (
              <ul className="divide-y text-sm">
                {relatedStoreApps.map(entry => (
                  <li key={entry.ios || entry.android} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2">
                    <span className="font-medium">{entry.name}</span>
                    {entry.ios && <a href={entry.ios} className="underline underline-offset-4">App Store</a>}
                    {entry.android && <a href={entry.android} className="underline underline-offset-4">Google Play</a>}
                  </li>
                ))}
              </ul>
            )}

            {tossSearchOnly && (
              <details className="rounded-md border bg-background px-4 py-3 text-sm">
                <summary className="cursor-pointer font-medium">토스에서 찾는 방법</summary>
                <p className="mt-2 text-muted-foreground">
                  토스 앱 검색창에 <strong>지게차운전기능사</strong>를 입력해 열어보세요.
                </p>
              </details>
            )}

            {(termsOfUseUrl || privacyPolicyUrl) && (
              <div className="border-t pt-4 text-sm text-muted-foreground flex flex-wrap items-center gap-4">
                <span className="font-medium">법률 안내</span>
                {termsOfUseUrl && (
                  <a
                    href={termsOfUseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:text-foreground"
                  >
                    이용약관 (EULA)
                  </a>
                )}
                {privacyPolicyUrl && (
                  <a
                    href={privacyPolicyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:text-foreground"
                  >
                    개인정보 처리방침
                  </a>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </section>}

    </div>
  )
}
