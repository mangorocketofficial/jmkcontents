import Link from '@/components/SiteLink'
import { courses } from '@/lib/cert-guides'
import { civil } from '@/lib/civil-guides'
export const guides=[...courses,...civil]
export const guidePaths=['/editorial','/guides','/insights',...guides.map(c=>'/guides/'+c.slug)]
export function GuideShelf(){
 return <section className="mt-6 space-y-6">
 <div className="grid gap-3 sm:grid-cols-2">
  <Link href="/insights/beauty-review" className="rounded-xl border p-4 hover:border-emerald-600">
   <span className="text-xs font-semibold">미용사 4종 · 2026.12.28</span>
   <strong className="my-2 block text-lg">위생 문제를 한 묶음으로 공부해도 될까?</strong>
   <p className="text-sm">네일의 두 위생 단원에서 오답률이 19.5%p 차이 났습니다. 질문의 초점을 구별하는 연습을 해 보세요.</p>
  </Link>
  <Link href="/insights/machine-review" className="rounded-xl border p-4 hover:border-emerald-600">
   <span className="text-xs font-semibold">지게차와 굴착기 · 2026.12.28</span>
   <strong className="my-2 block text-lg">장비구조 다음에는 무엇을 풀까?</strong>
   <p className="text-sm">두 종목 모두 오답률 1위는 장비구조입니다. 두 번째 단원과 격차가 얼마나 나는지 비교했습니다.</p>
  </Link>
 </div>
 <Link href="/insights/nail-wrong-answers"  className="block rounded-xl border border-emerald-700/40 bg-emerald-50 p-5 dark:bg-emerald-950">
  <span className="text-xs font-semibold">JMK 학습 분석 · 2026.12.24</span>
  <strong className="mt-1 block text-lg">미용사(네일) 필기, 어디서 가장 많이 틀릴까? →</strong>
  <p className="mt-1 text-sm">앱 풀이 106,120회로 본 단원별 오답률, 실제로 많이 고른 오답 보기와 15분 복습법.</p>
 </Link>
 <Link href="/insights/forklift-top20" className="block rounded-xl border border-emerald-700/40 bg-emerald-50 p-5 dark:bg-emerald-950">
  <span className="text-xs font-semibold">JMK 학습 분석 · 2026.12.17</span>
  <strong className="mt-1 block text-lg">지게차 예상문제 오답률 TOP 20 →</strong>
  <p className="mt-1 text-sm">60,660건의 풀이를 분석했습니다. 상위 20문항 중 13개가 장비구조에 속합니다. 어떤 보기에 답이 몰렸을까요?</p>
 </Link>
 <Link href="/insights" className="block rounded-xl border-l-4 border-emerald-600 bg-muted px-5 py-4">
 <span className="text-xs font-semibold text-emerald-700">기출 분석　2017 — 2026</span><strong className="mt-1 block text-lg">9급 기출 1,600문항에서 찾은 표현의 변화 →</strong>
 <p className="mt-1 text-sm">국어 ‘추론’은 두 시험에서 모두 증가했습니다. 행정법 ‘취소소송’은 어땠을까요?</p></Link>
 <div><h2 className="mb-3 text-lg font-bold">자격증 준비 가이드</h2>
 <div className="grid gap-3 sm:grid-cols-2">{courses.map((c,i)=>
 <Link key={c.slug} href={'/guides/'+c.slug} className={'rounded-xl border p-4 hover:border-emerald-600 '+(i===0?'sm:col-span-2 bg-emerald-50 dark:bg-emerald-950':'')}>
 <b>{c.name} ↗</b><span className="ml-2 inline-block text-xs text-emerald-700">{'cases' in c?'합격률 · 사례 풀이':'합격률 · 학습 통계'}</span><p className="mt-1 text-sm leading-6 text-muted-foreground">{c.intro.split('. ')[0]}.</p></Link>)}</div></div>
 <div><h2 className="mb-2 text-lg font-bold">공무원 시험 가이드</h2>
 {civil.map(c=><Link className="flex flex-wrap items-center justify-between gap-1 border-b py-3 text-sm hover:underline" href={'/guides/'+c.slug} key={c.slug}><b>{c.name}</b><span className="text-muted-foreground">{c.subject} →</span></Link>)}</div>
 </section>
}
export function GuideLink({slug}:{slug:string}){
 const item=guides.find(c=>c.slug===slug)
 return item?<Link className="mb-4 block rounded-xl border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100" href={'/guides/'+slug}>{item.name} 가이드 · {'plan' in item?'합격률과 7일·14일 계획':'과목별 학습법과 자료 활용'} →</Link>:null
}
export function FAQ({items}:{items:string[][]}){
 return <div>{items.map(([q,a])=><details className="border-b py-3" key={q}><summary className="cursor-pointer font-semibold">{q}</summary><p className="pt-3">{a}</p></details>)}</div>
}
