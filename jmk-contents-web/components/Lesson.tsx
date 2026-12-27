import type { CertContent } from '@/lib/cert-content'
import Link from '@/components/SiteLink'
import forklift from '@/data/forklift-top20.json'

const mast = forklift.find(row => row.id === 'E-u9-5-002')!
const lessons = {
  miyongsa: {
    unit: 'u1', id: 'E-u1-8-026', counts: [147, 7, 15, 8], answer: 2,
    date: '2026.12.24', report: '/insights/nail-wrong-answers',
    title: '오일 이름을 가리고 원료의 출처부터 떠올려 보세요',
    intro: '177번의 응답 중 147번은 올리브 오일을 골랐습니다. 보기 네 개를 식물성·동물성·광물성으로 나누면 어떤 답이 남을까요?',
    tip: '보기 옆에 올리브 열매, 석유, 양털, 벌집을 차례로 적어 보세요. 열매에서 얻은 오일과 석유에서 얻은 오일을 구분하면 이름에 ‘오일’이 들어간 보기에도 흔들리지 않습니다.',
    check: '바셀린은 어느 쪽일까요?', explain: '유동파라핀과 같은 광물성입니다. 두 원료를 한 묶음으로 기억하세요.',
  },
  jigechaunjeongineungsa: {
    ...mast, date: '2026.12.17', report: '/insights/forklift-top20',
    title: '2단 마스트에서 움직이는 부분을 찾아보세요',
    intro: '266번의 응답 중 134번은 두 번째 보기에 몰렸습니다. 먼저 문제에서 옳은 설명을 찾는지, 틀린 설명을 찾는지 확인하세요.',
    tip: '종이에 바깥 레일과 안쪽 레일을 그립니다. 바깥에는 기울어지는 방향을, 안쪽에는 오르내리는 방향을 표시하세요. 두 번째 보기는 바깥 레일의 움직임을 맞게 설명하므로 제외합니다.',
    check: '포크가 걸린 캐리지는 어느 레일을 따라 움직일까요?', explain: '이너 마스트를 따라 오르내립니다. 안쪽 레일과 캐리지를 구분해 그려 보세요.',
  },
}

export function Lesson({ cert }: { cert: CertContent }) {
  const slug = cert.slug
  if (slug !== 'miyongsa' && slug !== 'jigechaunjeongineungsa') return null
  const lesson = lessons[slug]
  const unit = cert.units.find(u => u.id === lesson.unit)
  const question = unit?.questions.find(q => q.id === lesson.id)
  if (!unit || !question || question.answer !== lesson.answer || question.choices.length !== lesson.counts.length)
    throw new Error('Check lesson against the original question: ' + slug)
  const total = lesson.counts.reduce((sum, n) => sum + n, 0)
  return (
    <section id="lesson" className="mb-7 scroll-mt-6 rounded-2xl border border-emerald-700/30 p-4 text-sm leading-6 sm:p-6">
      <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">오답으로 시작하는 필기 연습 · {unit.name}</p>
      <h2 className="my-2 break-keep text-xl font-bold leading-7">{lesson.title}</h2>
      <p>{lesson.intro}</p>
      <p className="mb-2 mt-5 font-bold">{question.stem}</p>
      <ol className="list-decimal space-y-1 pl-6">{question.choices.map(c => <li key={c}>{c}</li>)}</ol>
      <details className="my-4 rounded-xl bg-muted p-4">
        <summary className="cursor-pointer font-bold">정답과 보기별 응답 확인</summary>
        <p className="my-3"><b>정답 {question.answer}번.</b> {question.basis}</p>
        {lesson.counts.map((n, i) => (
          <div key={i} className="my-2 flex items-center gap-3 tabular-nums">
            <span className="w-16">{i+1}번 {i+1 === question.answer && '정답'}</span>
            <div className="h-2 flex-1 overflow-hidden rounded bg-foreground/10">
              <div className={i+1 === question.answer ? 'h-full bg-emerald-600' : 'h-full bg-slate-400'} style={{width: (n/total*100)+'%'}} />
            </div>
            <span className="w-14 text-right">{n}회</span>
          </div>
        ))}
        <p className="mt-4">{lesson.tip}</p>
        <details className="mt-3 border-t pt-3"><summary className="cursor-pointer font-bold">확인 문제 · {lesson.check}</summary><p>{lesson.explain}</p></details>
      </details>
      <p className="text-xs leading-5 text-muted-foreground">{lesson.date} 분석에 사용한 앱 응답 {total}회 · 반복 풀이 포함 가능 · 실제 시험의 정답률과 다를 수 있습니다.</p>
      <div className="mt-4 flex flex-wrap gap-4 font-semibold underline underline-offset-4">
        <Link href={lesson.report}>오답 분석 읽기</Link>
        <Link href={'/exams/'+slug+'/questions/'+unit.id}>{unit.name} 문제 더 풀기 →</Link>
      </div>
    </section>
  )
}
