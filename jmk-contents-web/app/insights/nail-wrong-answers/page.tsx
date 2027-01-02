import Link from '@/components/SiteLink'
import {SITE_URL} from '@/lib/site'

const path='/insights/nail-wrong-answers'
const title='미용사(네일) 필기, 어디서 가장 많이 틀릴까? 앱 풀이 106,120회 분석'
const description='JMK 네일 앱의 531문항·106,120회 실제 풀이를 분석했습니다. 공중위생관리와 위생서비스의 19.3%p 차이, 보강과 연장을 구분하는 복습법을 확인하세요.'
export const metadata={title:title+' | JMK Contents',description,alternates:{canonical:path}}
const ld={'@context':'https://schema.org','@type':'Article',headline:title,description,datePublished:'2026-12-24',mainEntityOfPage:SITE_URL+path,author:{'@type':'Organization',name:'JMK Contents',url:SITE_URL}}

const rows=[
 {
  "id": "u15",
  "name": "공중위생관리",
  "questions": 130,
  "attempts": 22583,
  "wrong": 9837,
  "miss": 43.6
 },
 {
  "id": "u5",
  "name": "자연 네일 보강",
  "questions": 10,
  "attempts": 3387,
  "wrong": 1332,
  "miss": 39.3
 },
 {
  "id": "u8",
  "name": "팁 위드 파우더",
  "questions": 15,
  "attempts": 3620,
  "wrong": 1352,
  "miss": 37.3
 },
 {
  "id": "u1",
  "name": "네일미용 위생서비스",
  "questions": 221,
  "attempts": 41307,
  "wrong": 10040,
  "miss": 24.3
 },
 {
  "id": "u6",
  "name": "네일 컬러링",
  "questions": 15,
  "attempts": 3119,
  "wrong": 323,
  "miss": 10.4
 }
]
const checks=[
 {
  "id": "E-u1-8-026",
  "unit": "u1",
  "title": "광물성 오일",
  "note": "올리브 오일은 이름 그대로 식물성입니다. 유동파라핀은 광물성 오일입니다. 보기에 모두 익숙한 원료가 나올 때는 사용감이 아니라 원료의 출처를 기준으로 분류하세요.",
  "stem": "다음 유성 원료 중 광물성 오일에 해당하는 것은?",
  "choices": [
   "올리브 오일",
   "유동파라핀",
   "라놀린",
   "밀랍"
  ],
  "answer": 2,
  "votes": [
   147,
   7,
   15,
   8
  ],
  "n": 177
 },
 {
  "id": "E-u3-2-002",
  "unit": "u3",
  "title": "네일 베드와 매트릭스",
  "note": "손톱판을 만드는 세포가 만들어지는 곳은 매트릭스입니다. 네일 베드는 손톱판 아래의 조직입니다. 특히 ‘옳지 않은 것’을 고르는 문제에서는 맞는 설명을 골라내는 실수를 주의하세요.",
  "stem": "자연 네일의 구조에 대한 설명으로 옳지 않은 것은?",
  "choices": [
   "네일 베드는 네일 플레이트를 만드는 세포를 생성한다",
   "루눌라는 매트릭스의 일부가 비쳐 보이는 부분이다",
   "네일 플레이트에는 신경과 혈관이 없다",
   "하이포니키움은 프리에지 아래의 피부이다"
  ],
  "answer": 1,
  "votes": [
   25,
   48,
   225,
   86
  ],
  "n": 384
 },
 {
  "id": "E-u2-1-004",
  "unit": "u2",
  "title": "일반 폴리시와 젤 제거",
  "note": "이 문항은 인조 네일 자체를 떼는 것이 아니라, 아크릴 위에 바른 일반 폴리시만 지우는 상황입니다. 문항의 정답은 비아세톤 리무버입니다. 먼저 바탕 재료와 제거할 대상을 따로 표시하세요.",
  "stem": "아크릴 등 인조 네일을 붙인 고객의 일반 네일 폴리시를 지울 때 알맞은 리무버는?",
  "choices": [
   "아세톤 함량이 높은 리무버",
   "비아세톤(논아세톤) 리무버",
   "젤 클렌저",
   "알코올 소독액"
  ],
  "answer": 2,
  "votes": [
   76,
   15,
   109,
   7
  ],
  "n": 207
 }
]
export default function Page(){
 return <article className="mx-auto max-w-[720px] space-y-6 break-keep leading-7">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld)}}/>
 <Link href="/guides" className="text-sm underline">시험별 가이드 / 학습 분석</Link>
 <header><h1 className="text-3xl font-bold leading-tight">{title}</h1><p className="mt-3 text-sm text-muted-foreground">JMK Contents · 2026.12.24 발행 · 2026.12.24 UTC 집계</p></header>
 <p>네일 필기에서 컬러링 순서는 잘 맞히는데, 위생 문제만 나오면 헷갈리나요? JMK 예상문제 풀이에서도 차이가 컸습니다. 공개 기준을 충족한 15개 단원에서 <strong>공중위생관리(43.6%)</strong>의 오답률이 가장 높았습니다. 이름이 비슷한 <strong>네일미용 위생서비스(24.3%)</strong>보다 19.3%p 높았습니다. 반대로 <strong>오답 건수</strong>는 더 많이 풀린 네일미용 위생서비스가 10,040회로 공중위생관리(9,837회)를 앞섰습니다. ‘자주 틀리는 단원’과 ‘틀린 답이 많이 쌓인 단원’은 다를 수 있습니다.</p>
 <section className="space-y-3"><h2 className="text-xl font-bold">오답률 상위 3개 단원과 비교 단원</h2>
 <table className="w-full text-right text-sm tabular-nums"><caption className="mb-2 text-left text-sm text-muted-foreground">오답률 상위 3개와 비교용 2개</caption>
 <thead><tr><th scope="col" className="text-left">단원</th><th scope="col">문항</th><th scope="col">풀이</th><th scope="col">오답률</th></tr></thead>
 <tbody>{rows.map(r=><tr key={r.id} className="border-t"><th scope="row" className="py-2 pr-2 text-left font-medium"><Link className="underline" href={'/exams/miyongsa/questions/'+r.id}>{r.name}</Link></th><td>{r.questions}</td><td>{r.attempts.toLocaleString('ko-KR')}</td><td className="pl-2 font-bold">{r.miss.toFixed(1)}%</td></tr>)}</tbody></table>
 <p>상위 세 단원의 풀이는 29,590회, 공개 기준을 충족한 전체 풀이의 27.9%였습니다. 자연 네일 보강과 팁 위드 파우더도 각각 3천 회 넘게 풀렸는데 오답률이 약 40%였습니다. 그래서 위생 복습 다음에는 두 기술 단원을 묶고, <strong>기존 손톱을 지지하는지, 길이를 만드는지</strong>부터 구분해 보는 걸 추천합니다.</p></section>
 <section className="space-y-3 rounded-xl bg-muted p-5"><h2 className="text-xl font-bold">오늘 15분만 쓴다면</h2>
 <ol className="list-decimal space-y-2 pl-5"><li><strong>6분:</strong> 공중위생관리 5문제를 풀고, 틀린 문제에는 ‘대상’과 ‘처리 목적’을 한 줄씩 적으세요.</li><li><strong>6분:</strong> 자연 네일 보강과 팁 위드 파우더를 3문제씩 풀고, 보기에 나오는 말을 ‘재료·동작·목적’으로 나누세요.</li><li><strong>3분:</strong> 답을 보지 않고 틀린 보기 하나를 고쳐 써 보세요. 다음 날에는 다른 문제로 같은 구분을 다시 해 보세요.</li></ol></section>
 <section className="space-y-3"><h2 className="text-xl font-bold">실제로 많이 고른 오답 보기 3개</h2>
 <p className="text-sm text-muted-foreground">JMK 자체 예상문제 중 서로 다른 개념을 묻는 세 문제를 골랐습니다. 순위가 아니라, 어떤 보기에 오답이 몰렸는지 비교하는 예시입니다.</p>
 {checks.map((q,i)=><div key={q.id} className="space-y-3 rounded-xl border p-4">
 <h3 className="font-bold">{i+1}. {q.title}</h3><p>{q.stem}</p>
 <ol className="space-y-1 text-sm">{q.choices.map((c,j)=><li key={c}>{'①②③④'[j]} {c}</li>)}</ol>
 <details className="rounded-lg bg-muted p-3"><summary className="cursor-pointer text-sm font-semibold">정답과 보기별 선택 횟수 확인</summary>
 <p className="mt-2 text-sm font-bold">정답: {'①②③④'[q.answer-1]} {q.choices[q.answer-1]} · 전체 {q.n}회</p>
 <ul className="mt-2 flex flex-wrap gap-x-4 text-sm tabular-nums">{q.votes.map((v,j)=><li key={j}>{'①②③④'[j]} {v}회{q.answer===j+1?' (정답)':''}</li>)}</ul>
 <p className="mt-2">{q.note}</p><Link className="text-sm underline" href={'/exams/miyongsa/questions/'+q.unit+'#'+q.id}>공부방 원문과 해설</Link></details></div>)}</section>
 <section className="space-y-2 rounded-xl border p-5 text-sm"><h2 className="text-lg font-bold">집계 기준과 한계</h2>
 <p>2026년 12월 24일 UTC 기준, JMK 네일 앱 예상문제 중 30회 이상 응답한 문항이 5개 이상인 단원을 분석했습니다. 기준을 통과한 15개 단원 531문항의 누적 풀이가 106,120회입니다. 단원 오답률은 오답 수를 전체 풀이 수로 나눈 값이며, 표는 소수점 첫째 자리까지 표시했습니다.</p>
 <p>같은 학습자의 반복 풀이와 문항 개정 전 응답이 포함될 수 있습니다. 풀이 횟수는 수험생 수가 아니고, 현재 공개 문항의 정답 번호로 계산했기 때문에 문항이나 보기 순서가 바뀌었다면 개별 보기의 수치에 영향을 줄 수 있습니다. 실제 시험 난도·출제 빈도나 오답 이유를 이 데이터만으로 알 수는 없습니다.</p></section>
 <div className="flex flex-wrap gap-4 font-semibold underline"><Link href="/guides/miyongsa#study-stats">15개 단원 오답률 보기</Link><Link href="/exams/miyongsa">네일 공부방</Link><Link href="/editorial">편집 기준</Link></div>
 </article>
}
