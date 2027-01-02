import Link from '@/components/SiteLink'

const drills: Record<string,[string,string,string,string,string]> = {
  miyongsa: ['u5','자연 네일 보강','보강과 연장을 어떻게 구별할까요?','손톱 끝에 길이를 더했는지, 기존 손톱의 약한 부분을 지지했는지 그림으로 표시하세요.','손톱 끝 길이를 그대로 유지하며 갈라진 부분을 지지하는 사례는 보강입니다. 재료 이름만 보고 연장으로 분류했는지 점검하세요.'],
  'miyongsa-makeup': ['u11','미디어 캐릭터 메이크업','같은 캐릭터를 근접 촬영과 무대에서 표현한다면 무엇을 비교할까요?','한 장을 두 칸으로 나눠 주름의 경계와 명암 대비를 다르게 그리세요.','근접 촬영에서는 경계와 피부 질감이 드러나기 쉽습니다. 무대에서는 관객과의 거리와 조명에 따라 윤곽이 읽히는지 확인하세요.'],
  'miyongsa-pibu': ['u2','해부생리학','세포막이 모든 물질을 똑같이 통과시킬까요?','세포막을 경계로 물질이 드나드는 그림을 그리고 ‘구조’와 ‘성질’을 구분하세요.','인지질 이중층은 구조이고 선택적 투과성은 성질입니다. 보기의 용어가 맞아도 질문이 요구하는 쪽과 다르면 제외합니다.'],
  'miyongsa-ilban': ['u5','원랭스 헤어커트','한 선으로 자르면 모든 모발의 실제 길이도 같을까요?','정수리와 목덜미에 점을 하나씩 찍고 두 점에서 같은 수평선까지 선을 그으세요.','끝선이 같아도 시작 위치가 다르므로 길이는 다릅니다. 원랭스의 외곽선과 모발 한 올의 길이를 구분하세요.'],
  jigechaunjeongineungsa: ['u9','장비구조','디젤의 착화 원리와 4행정 순서는 어떤 관계일까요?','흡입과 압축 사이에 들어오는 물질을 표시하고 압축이 끝날 때의 변화를 적습니다.','기본적인 디젤 기관에서는 공기를 압축해 온도를 높이고 분사된 연료가 스스로 점화됩니다. 압축되는 대상과 점화되는 대상을 나누어 기억하세요.'],
  gulchakgiunjeongineungsa: ['u6','장비구조','4행정 기관의 크랭크축이 600회전하면 캠축은 몇 번 돌까요?','네 행정을 원 두 개에 나눠 표시한 뒤 한 사이클에 해당하는 회전 수를 비교하세요.','캠축은 300회전입니다. 한 사이클 동안 크랭크축은 두 바퀴, 캠축은 한 바퀴를 돕니다.'],
  jegwagineungsa: ['u1','재료 준비 및 계량','밀가루 240g, 설탕 150g인 배합을 75%만 만들려면?','배합 전체를 줄이는 문제와 설탕 한 가지만 줄이는 문제를 구분해 보세요.','두 재료 모두 0.75를 곱해 밀가루 180g, 설탕 112.5g입니다. 비율을 유지하는 문제에서는 모든 재료에 같은 배수를 씁니다.'],
  jeppanggineungsa: ['u1','재료 준비 및 계량','밀가루 500g에 물 310g을 쓸 때 물의 베이커스 퍼센트는?','기준이 되는 재료에 먼저 100%를 적습니다. 전체 반죽 무게로 나눌 때와 비교하세요.','밀가루가 기준이므로 310 ÷ 500 × 100 = 62%입니다. 밀가루를 750g으로 늘리면 물은 465g입니다.'],
  jeongigineungsa: ['u4','직류회로','6Ω 저항 두 개를 직렬과 병렬로 연결하면 합성저항은 각각 얼마일까요?','먼저 전류가 흐를 수 있는 경로가 하나인지 둘인지 그린 뒤 계산하세요.','직렬은 12Ω입니다. 병렬은 1/R = 1/6 + 1/6이므로 3Ω입니다. 병렬값이 각 저항보다 작아지는지 확인하세요.'],
  jogyeonggineungsa: ['u3','조경기초설계','축척 1/200 도면에서 가로 3cm, 세로 5cm인 화단의 실제 면적은?','두 변을 각각 미터로 바꾼 다음 곱하세요. 넓이에 축척을 한 번만 적용한 답과 비교합니다.','실제 길이는 6m와 10m이므로 면적은 60㎡입니다. 15㎠에 200²을 곱하고 10,000으로 나눠도 같은 값이 나옵니다.'],
}
export function GuideDrill({slug}:{slug:string}) {
  const drill = drills[slug]
  if (!drill) return null
  const [unit,topic,question,task,solution] = drill
  const report = slug.startsWith('miyongsa') ? 'beauty-review' :
    ['jigechaunjeongineungsa','gulchakgiunjeongineungsa'].includes(slug) ? 'machine-review' : null
  return <section id="practice-note" className="rounded-xl border p-5">
    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">JMK 연습 예제 · {topic}</p>
    <h2>{question}</h2><p className="my-3">{task}</p>
    <details className="rounded-lg bg-muted p-3"><summary className="cursor-pointer font-semibold">풀이 확인</summary><p className="mt-2">{solution}</p></details>
    <div className="mt-4 flex flex-wrap gap-4 text-sm">
      <Link href={'/exams/'+slug+'/questions/'+unit}>{topic} 단원 풀기</Link>
      {report && <Link href={'/insights/'+report}>관련 종목 오답률 비교</Link>}
    </div>
  </section>
}
