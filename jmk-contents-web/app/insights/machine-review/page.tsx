import {Report,Compare} from '@/components/LearningReport'

const path='/insights/machine-review'
const title='지게차와 굴착기, 장비구조 다음에는 무엇을 풀까?'
export const metadata={title:title+' | JMK Contents',alternates:{canonical:path},description:'지게차와 굴착기 앱의 단원별 오답률 차이를 비교하고 두 종목의 공통 개념과 개별 복습 순서를 제안합니다.'}

export default function Page(){
  return <Report path={path} title={title} subjects={['jigechaunjeongineungsa','gulchakgiunjeongineungsa']}>
    <p>두 종목 모두 장비구조에서 오답률이 가장 높았습니다. 차이는 그다음 단원에서 나타납니다. 지게차는 장비구조와 작업 전 점검이 15.9%p 벌어졌고, 굴착기는 장비구조와 주행 및 작업이 3.7%p 차이였습니다.</p>
    <Compare subjects={['jigechaunjeongineungsa','gulchakgiunjeongineungsa']}/>
    <h2>지게차는 풀이 수가 비슷한 두 단원을 비교해 보세요</h2>
    <p>장비구조와 작업 전 점검의 응답 수 차이는 41회입니다. 하지만 문항 수는 128개와 88개입니다. 한 문항당 평균 응답은 각각 약 110회와 161회로, 작업 전 점검 쪽에서 문제 하나를 더 많이 풀었습니다. 두 단원의 전체 응답 수가 비슷해도 반복 학습의 영향까지 같다고 볼 수 없습니다.</p>
    <p>장비구조에서 먼저 다섯 문제를 풀고, 틀린 보기마다 ‘어떤 부품이 무엇을 움직이는가’를 한 줄로 써 보세요. 작업 전 점검에서는 점검 항목 이름 옆에 점검 목적을 덧붙입니다. 부품 자체를 모르는지, 기능과 점검 목적을 혼동하는지 구분할 수 있습니다.</p>
    <h2>굴착기는 두 단원을 번갈아 풀어 보세요</h2>
    <p>주행 및 작업의 43.7%는 7문항 332회에서 나온 값입니다. 장비구조와의 작은 차이로 순서를 고정하기보다 두 단원에서 같은 수의 문제를 풀고 자신이 더 자주 틀린 쪽을 다음 복습 대상으로 정하세요. 이때 장비구조와 별도로 집계된 ‘구조 및 기능’은 8문항 402회, 오답률 37.6%였습니다.</p>
    <details><summary>공통 개념 확인 · 4행정의 한 사이클과 크랭크축 한 바퀴는 같을까요?</summary>
      <p className="mt-2">흡입·압축·동력·배기의 네 행정이 한 사이클입니다. 한 행정에서 크랭크축은 반 바퀴 돌기 때문에 한 사이클은 두 바퀴입니다. 캠축 한 바퀴와 혼동했다면 축 이름까지 함께 적으세요.</p>
    </details>
    <h2>4행정 계산 연습 · 1,800 rpm에서 10초 동안 몇 번 일할까?</h2>
    <p>4기통 4행정 기관이 매분 1,800회전으로 일정하게 돌아갑니다. 모든 실린더가 정상 작동할 때 10초 동안 시작되는 동력 행정은 엔진 전체에서 몇 회일까요? 먼저 150회, 300회, 600회, 1,200회 중 하나를 골라 보세요.</p>
    <details className="rounded-xl border p-4">
      <summary>풀이와 오답 확인하기</summary>
      <ol className="mt-3 list-decimal space-y-2 pl-5">
        <li>시간을 맞춥니다. 1분의 6분의 1인 10초 동안 크랭크축은 1,800 × 10 ÷ 60 = 300바퀴 돕니다.</li>
        <li>실린더 하나를 봅니다. 흡입과 압축에 한 바퀴, 동력과 배기에 한 바퀴가 걸립니다. 두 바퀴마다 동력 행정은 한 번이므로 300 ÷ 2 = 150회입니다.</li>
        <li>네 실린더의 횟수를 합칩니다. 150 × 4 = <strong>600회</strong>입니다. 실린더마다 동력 행정이 시작되는 시점은 달라도 횟수는 같습니다.</li>
      </ol>
      <p className="mt-3">150회를 골랐다면 ‘엔진 전체’에 밑줄을 그으세요. 300회는 크랭크축 회전수입니다. 1,200회는 실린더마다 한 바퀴에 한 번씩 동력 행정이 있다고 계산한 값입니다.</p>
    </details>
    <details className="rounded-xl border p-4">
      <summary>다시 풀기 · 같은 기관에서 20초 동안 실린더 하나의 동력 행정은?</summary>
      <p className="mt-2">1,800 × 20 ÷ 60 ÷ 2 = <strong>300회</strong>입니다. 이번에는 실린더 하나만 묻기 때문에 4를 곱하지 않습니다. 앞 문제의 실린더당 150회에서 시간만 두 배로 늘려도 같은 답이 나옵니다.</p>
    </details>
    <p className="text-sm text-muted-foreground">2026.12.29 기준 · 회전비 참고 자료는 <a className="underline" href="https://www.grc.nasa.gov/WWW/K-12/BGP/timing.html">미국 NASA 글렌 연구센터의 Engine Timing System</a>입니다. 두 문제는 JMK Contents가 만든 연습 예시입니다. 위 오답률은 장비구조 단원 전체의 집계로, 이 계산 유형의 오답률은 알 수 없습니다.</p>
    <h2>두 자격증을 함께 준비할 때</h2>
    <p>4행정 순서와 디젤의 압축착화처럼 두 문제은행에 모두 등장하는 원리는 한 장에 정리하세요. 다음 장부터는 지게차의 마스트와 굴착기의 작업 장치를 따로 그려 봅니다. 공통 개념을 알고 있어도 장치 이름을 바꾸면 설명할 수 없는 부분이 드러납니다.</p>
    <p>지게차 75,856회와 굴착기 2,087회는 전체 공개 단원의 누적 응답입니다. 두 표본 규모가 크게 달라 종목끼리 오답률을 합치지 않았습니다. 실제 장비 조작은 교육기관의 지도와 해당 장비의 지침을 따르세요.</p>
  </Report>
}
