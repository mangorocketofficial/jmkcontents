import Link from '@/components/SiteLink'
export const metadata = {
  description: '자격증 학습 자료의 출처와 작성 기준, 오답 통계 해석 시 주의점과 오류 정정 절차를 안내합니다.',
  title: '자료 출처와 편집·정정 정책 | JMK Contents', alternates: {canonical:'/editorial'} }
export default function Editorial() {
 return <article className="mx-auto max-w-2xl space-y-5 leading-7 break-keep">
  <p className="text-sm text-emerald-700">운영·편집 JMK Contents · 2026년 12월 28일</p>
  <h1 className="text-3xl font-bold">자료를 만들고 고치는 기준</h1>
  <p>JMK Contents는 민간 학습 서비스입니다. 시행처와 수험생 사이에서 시험 정보를 정리하고 직접 연습할 수 있는 자료를 만듭니다. 접수일과 준비물은 응시 회차의 시행처 공고를 우선하세요.</p>
  <section><h2 className="mb-1 text-lg font-bold">오답 사례를 고르는 방법</h2>
    <p>네일과 지게차 공부방에서는 같은 보기에 응답이 몰린 문항을 골라, 어떤 기준으로 보기를 구분할 수 있는지 설명합니다. 선택 횟수로 응답자의 생각을 알 수는 없습니다. 해설에서 제안하는 풀이법은 편집상의 해석입니다.</p>
    <p className="mt-2">분석 글의 수치는 발행 당시 집계로 유지합니다. 가이드는 집계일에 따라 달라질 수 있습니다. 풀이 횟수에는 한 사람의 재응답도 포함됩니다. 문항을 소개했다는 사실만으로 해당 종목 전체를 사람이 검수했다는 뜻은 아닙니다.</p>
  </section>
  {[
   ['자료의 구분','기출 PDF는 국가공무원 채용시스템에 공개된 시험지와 최종정답입니다. 연도와 책형을 맞춰 보세요. 예상문제·OX·모의고사는 JMK의 학습용 콘텐츠입니다. 실제 시험의 출제 예고나 복원본으로 해석하지 마세요.'],
   ['제작과 점검','문항 초안, 문장 정리, 데이터 비교와 가이드 작성에 생성형 AI를 활용합니다. 사이트를 만들 때 문항 수, 정답·해설 영역과 파일 연결을 자동 검사합니다. 이 절차로 모든 정답의 정확성이나 전문가 감수를 보장할 수는 없습니다. 법령과 제도는 해당 시험의 적용 기준일을 확인하세요.'],
   ['숫자를 읽는 법','자격증 합격률은 한국산업인력공단 공개 자료에 근거합니다. 필기와 실기 응시 집단은 다를 수 있습니다. 문제은행 문항 수는 종목별 수록 건수로, 공통과목이 여러 종목에 포함될 수 있습니다. 앱 통계는 사이트를 다시 배포할 때 문항별 누적 응답을 단원별로 합산합니다. 30회 이상 응답한 문항이 5개 이상일 때만 공개합니다. 동일인의 반복 풀이가 포함될 수 있어 실제 시험 합격률과 구분해야 합니다.'],
   ['운영과 광고','JMK Contents는 자체 학습 앱을 운영합니다. 연결된 앱에는 광고와 유료 기능이 있을 수 있습니다. 학습 순서와 복습 기준은 편집 제안이며 공식 채점 기준은 각 시행처가 정합니다.'],
   ['오류를 발견했다면','문의하기에서 페이지 주소, 문항 번호, 오류 내용과 참고 자료를 알려주세요. 이름이나 수험번호는 필요 없습니다. 공식 정답과 출처를 대조하고, 정답이나 수치가 바뀌면 해당 자료에 수정 내용과 날짜를 기록합니다.'],
  ].map(([h,t])=><section key={h}><h2 className="mb-1 text-lg font-bold">{h}</h2><p>{t}</p></section>)}
  <section className="space-y-2">
    <h2 className="text-lg font-bold">자료 확인 기록</h2>
    <p>2026.12.28 · <Link className="underline" href="/calendar/2027">기능사 10종목의 접수 달력</Link>에 큐넷 정기·상시 공고와 12월 23일 상시 필기 정정 사항을 반영했습니다. 접수 가능 좌석은 실시간으로 제공하지 않습니다.</p>
    <p>2026.12.28 · 미용사 4종과 건설기계 2종의 12월 27일 단원 집계를 기준으로 비교 글을 작성했습니다. 문항·보기·정답·해설이 공통인 제과·제빵 및 소방설비 8개 단원 쌍은 더 많은 문제를 담은 쪽을 검색 대표 주소로 지정했습니다.</p>
    <p>자동 대조는 데이터와 링크의 일치 여부를 확인합니다. 이 기록은 개별 문항의 전문가 감수 이력이 아닙니다.</p>
  </section>
  <section><h2 className="mb-1 text-lg font-bold">정정 기록</h2><p>2026년 12월 16일 · <Link href="/exams/miyongsa-ilban/info" className="underline">미용사(일반) 2021~2025년 통계</Link>를 큐넷 연간 검정현황에 맞췄습니다. 2025년 필기 응시 53,716건을 53,799건으로 수정했습니다.</p></section>
  <Link className="inline-block font-bold text-emerald-700 underline" href="/contact">오류 신고 및 문의</Link>
 </article>
}
