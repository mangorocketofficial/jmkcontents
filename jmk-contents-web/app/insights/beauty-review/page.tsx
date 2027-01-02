import {Report,Compare} from '@/components/LearningReport'

const path='/insights/beauty-review'
const title='미용사 필기, 위생 문제를 한 묶음으로 공부해도 될까?'
export const metadata={title:title+' | JMK Contents',alternates:{canonical:path},description:'네일·일반·메이크업의 공중위생관리 응답을 비교하고 피부의 해부생리학까지 복습하는 방법을 살펴봅니다.'}

export default function Page(){
  return <Report path={path} title={title} subjects={['miyongsa','miyongsa-makeup','miyongsa-ilban','miyongsa-pibu']}>
    <p>네일과 메이크업을 함께 준비한다면 공중위생관리부터 같이 복습할 만합니다. 네일·메이크업·일반 세 종목에서 공개 기준을 넘은 단원 중 공중위생관리의 오답률이 각각 가장 높았습니다. 하지만 이름에 ‘위생’이 붙은 다른 단원까지 같은 방식으로 공부하면 약점이 잘 보이지 않습니다.</p>
    <h2>네일의 두 위생 단원은 19.5%p 차이</h2>
    <p>네일의 공중위생관리 오답률은 43.6%, 네일미용 위생서비스는 24.1%였습니다. 메이크업에서도 공중위생관리 51.6%와 메이크업 위생관리 18.1% 사이에 33.5%p 차이가 났습니다. 한쪽은 지역사회와 제도를, 다른 쪽은 현장에서의 관리 절차를 중심으로 나눠 오답을 기록해 보세요.</p>
    <Compare subjects={['miyongsa','miyongsa-makeup','miyongsa-ilban']}/>
    <p>네일과 일반의 공중위생관리 오답률은 0.1%p 차이입니다. 그러나 네일은 130문항, 일반은 9문항에서 나온 수치입니다. 두 종목의 난도가 같다고 판단하기에는 비교한 문제의 폭이 다릅니다.</p>
    <h2>같은 개념을 두 가지 질문으로 바꾸기</h2>
    <p>오답 노트를 ‘누구를 대상으로 하는가’와 ‘무엇을 이루려 하는가’ 두 칸으로 나눕니다. 첫 칸에 ‘질병 예방’을 적었다면 개념을 외웠어도 질문의 초점을 놓친 셈입니다.</p>
    <details><summary>확인 문제 · 공중보건의 대상과 목적을 한 문장으로 구분해 보세요.</summary>
      <p className="mt-2">지역사회 주민 전체가 대상이고, 질병 예방과 건강 증진은 목적입니다. 네일에서는 목적을 묻는 문제를, 메이크업에서는 대상을 묻는 문제를 먼저 풀고 같은 기준으로 채점하세요.</p>
    </details>
    <h2>공중보건 연습 · 같은 검사인데 예방 단계가 달라질까요?</h2>
    <p>네일 공중위생관리 단원의 43.6%는 2026년 12월 27일 UTC 기준 앱 예상문제 130문항에 대한 응답 22,718회를 집계한 오답률입니다. 이 중 예방 단계 문제만의 오답률은 알 수 없습니다. 아래 사례에서는 보기마다 ‘언제’와 ‘무엇을 위해’에 밑줄을 그어 보세요.</p>
    <ol className="list-decimal space-y-2 pl-5">
      <li>질병이 생기기 전에 지역 주민에게 예방접종을 시행한다.</li>
      <li>증상이 없는 주민 중 아직 발견되지 않은 고혈압 환자를 찾기 위해 혈압을 측정한다.</li>
      <li>이미 당뇨병을 진단받은 환자의 합병증을 확인해 질환의 진행과 기능 손실을 줄이려 한다.</li>
    </ol>
    <details className="rounded-xl border p-4">
      <summary>세 사례의 정답과 판단 근거 보기</summary>
      <p className="mt-3"><strong>① 1차 예방</strong>은 질병의 발생 자체를 줄이는 것이 목적입니다. 예방접종을 여러 번 받더라도 접종 횟수로 예방 단계를 정하지 않습니다.</p>
      <p className="mt-3"><strong>② 2차 예방</strong>의 단서는 ‘아직 발견되지 않은’입니다. 증상이 없어도 이미 질병이 있을 수 있으므로 조기 발견을 위한 선별검사는 2차에 해당합니다.</p>
      <p className="mt-3"><strong>③ 3차 예방</strong>은 진단된 당뇨병을 기준으로 판단합니다. 검사라는 말만 보고 2차를 골랐다면, 처음 질병을 찾는지 이미 있는 질병의 영향을 줄이려는지 비교해 보세요.</p>
    </details>
    <details className="rounded-xl border p-4">
      <summary>다시 풀기 · 뇌졸중 후 일상 동작을 회복하는 재활 교육도 건강교육이므로 1차일까요?</summary>
      <p className="mt-3"><strong>3차 예방</strong>입니다. ‘교육’은 방법이고 ‘뇌졸중 후 기능 회복’이 목적입니다. 같은 교육이라도 발병 전 주민에게 질병 발생 위험을 줄이는 생활 습관을 가르친다면 1차 예방입니다.</p>
    </details>
    <p className="text-sm text-muted-foreground">2026.12.31 기준 · 예방 단계 분류는 <a className="underline" href="https://stacks.cdc.gov/view/cdc/142637/cdc_142637_DS1.pdf#page=1">미국 질병통제예방센터(CDC)의 Prevention 자료(PDF)</a>를 참고했습니다. 사례는 JMK Contents가 필기 복습용으로 구성했습니다.</p>
    <h2>피부는 두 단원만 비교할 수 있습니다</h2>
    <Compare subjects={['miyongsa-pibu']}/>
    <p>해부생리학 49.4%는 다섯 문항의 응답에서 나왔습니다. 피부미용이론과 24.5%p 차이가 나지만, 공개 기준을 넘지 못한 공중위생관리학과는 비교할 수 없습니다. 피부까지 같은 위생 복습 계획에 넣기 전에 세포 소기관의 기능을 먼저 확인해 보세요.</p>
    <details><summary>확인 문제 · 에너지 생산과 단백질 포장을 각각 맡는 소기관은?</summary>
      <p className="mt-2">미토콘드리아는 ATP 생산에, 골지체는 단백질 가공과 포장에 관여합니다. 이번에는 소기관 이름을 가리고 기능에서 이름을 거꾸로 떠올려 보세요.</p>
    </details>
    <h2>다음 15분의 복습 순서</h2>
    <p>처음 5분은 공중위생관리에서 다섯 문제를 풉니다. 다음 5분은 헷갈린 보기를 대상·목적·절차로 나눕니다. 남은 5분에는 같은 문제의 질문을 바꾸어 틀린 보기가 어떤 질문의 답이 될지 적습니다. 피부 응시자는 대상·목적 대신 소기관·기능을 짝지어 보세요.</p>
  </Report>
}
