import { Finder } from './Finder'

export const metadata = {
  title: '우리 동네 국비지원 학원 찾기 | JMK Contents',
  description: '전국 직업훈련기관을 현재 위치와 동네 이름으로 찾아보세요. 거리와 주소를 비교하고 고용24에서 내일배움카드 지원 과정과 자비부담액을 확인하는 방법을 안내합니다.',
  alternates: { canonical: '/training' },
}

export default function Training() {
  return <article className="mx-auto max-w-4xl">
    <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">자격증 실기 준비 · 직업훈련기관 지도</p>
    <h1 className="my-3 break-keep text-2xl font-bold">우리 동네 국비지원 학원 찾기</h1>
    <p className="break-keep leading-7">자격증을 고르면 고용24에서 모집 중인 관련 과정의 개강일과 학원 위치를 비교할 수 있습니다.  <strong>목록에 있는 모든 기관이 현재 국비지원 수강생을 모집하는 것은 아닙니다.</strong></p>
    <Finder />
    <section className="rounded-2xl bg-emerald-950 p-5 text-sm leading-6 text-white">
      <h2 className="mb-3 text-lg font-bold">지원 과정 확인 순서</h2>
      <ol className="list-decimal space-y-2 pl-5">
        <li>모집 과정에서 ‘고용24 회차 상세·신청’을 열어 현재 신청할 수 있는지 확인하세요. 전체 기관 검색에서는 기관명을 복사해 고용24 훈련 통합검색에 붙여 넣으세요.</li>
        <li>희망 자격증과 개강일을 확인하세요. 예를 들어 제빵기능사를 준비한다면 제과와 제빵 중 어떤 실기 과제를 연습하는 과정인지 살펴보세요.</li>
        <li>모집 상태, 본인의 자비부담액, 재료비와 실제 수업 장소를 확인하세요. 기관 주소와 실습장이 다를 수 있습니다.</li>
      </ol>
      <a className="mt-4 inline-block rounded-lg bg-white px-4 py-2 font-bold text-emerald-950" href="https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf.do" target="_blank" rel="noopener noreferrer">고용24 훈련 통합검색 ↗</a>
    </section>
    <section className="mt-6 space-y-3 text-sm leading-6">
      <h2 className="text-lg font-bold">모집 정보와 지도 읽는 법</h2>
      <p>고용24가 자격증 검색어와 관련된 과정으로 분류한 결과 중 개강일이 오늘 이후(오늘 포함)이고 모집중으로 표시된 내일배움카드 과정만 보여 줍니다. 개강일순 최대 200건을 확인하며, 정보 갱신에는 최대 15분이 걸릴 수 있습니다. 통합반과 관련 과정도 포함되므로 원하는 자격증과 급수인지 확인하세요.</p>
      <p>지도는 기관명과 지역이 일치하는 훈련기관의 등록 주소를 기준으로 합니다. 주소를 특정할 수 없는 회차는 지역만 표시합니다. 회차별 수업 장소와 잔여석은 기관에 문의하세요.</p>
      <h2 className="text-lg font-bold">통학 시간을 비교할 때</h2>
      <p>직선거리가 짧아도 환승이나 도보 구간이 길면 더 멀 수 있습니다. 예를 들어 편도 25분과 45분인 두 기관에 20일 통학하면 왕복 시간 차이는 총 13시간 20분입니다. 실제 수업 시작과 종료 시각에 맞춰 교통편을 비교하세요.</p>
      <p className="border-t pt-4 text-muted-foreground">자료 출처는 <a className="underline" href="https://www.data.go.kr/data/15149261/fileData.do">한국고용정보원 직업훈련 기관 목록</a>입니다. 2026년 9월 10일 자료에서 기관명과 주소가 같은 항목을 합친 11,237곳 중 좌표를 확인할 수 있는 9,216곳을 지도에 표시합니다. 나머지는 지역·기관명 검색으로 확인하세요. 이전·폐업이나 위치 오차가 있을 수 있습니다.</p>
    </section>
  </article>
}
