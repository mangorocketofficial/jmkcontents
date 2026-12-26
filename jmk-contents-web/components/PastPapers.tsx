const subjects = {
  korean: '국어', english: '영어', law: '행정법총론', admin: '행정학개론',
  welfare: '사회복지학개론', labor: '노동법개론', edu: '교육학개론',
}
const exams = [
  ['grade-9', '일반행정'], ['social-welfare', '사회복지직'], ['education', '교육행정직'],
  ['labor', '고용노동직'], ['english', '영어'],
]
export function PastPapers({ slug }: { slug: string }) {
  const current = exams.find(([id]) => slug === 'civil-service-' + id)
  if (!current) return null
  const regions = current[0] === 'social-welfare' ? ['local'] : current[0] === 'labor' ? ['national'] : ['national', 'local']
  return (
    <section className="mb-5 rounded-lg border px-4 py-3 text-sm" id="past-papers">
      <h2 className="text-base font-bold">9급 기출문제 PDF · 최종정답</h2>
      <p className="my-2 text-xs leading-5 text-muted-foreground">시험 연도를 펼쳐 과목을 선택하세요. 최종정답은 시험지의 책형과 맞춰 보세요. 법령 문항은 출제 당시 기준입니다.</p>
      <nav className="mb-3 flex flex-wrap gap-1" aria-label="9급 기출문제 직렬">
        {exams.map(([id,name]) => <a className={current[0] === id ? 'rounded bg-foreground px-2 py-2 text-background' : 'rounded bg-muted px-2 py-2'} key={id} href={'/exams/civil-service-' + id + '#past-papers'} aria-current={current[0] === id ? 'page' : undefined}>{name}</a>)}
      </nav>
      {Array.from({length:10}, (_,i) => 2026-i).map(year =>
        <details key={year} open={year === 2026} className="border-t">
          <summary className="cursor-pointer py-3 font-semibold">{year}년 기출문제</summary>
          {regions.map(region => {
            const name = region === 'local' ? '지방직' : '국가직'
            const special = current[0] === 'education' ? (region === 'national' || year >= 2023 ? 'edu' : '') :
              current[0] === 'labor' ? (year >= 2018 ? 'labor' : '') : current[0] === 'social-welfare' ? 'welfare' : 'admin'
            const ids = current[0] === 'english' ? ['english'] : ['korean','english','law',special].filter(Boolean)
            return <div key={region} className="mb-3 flex flex-wrap items-center gap-2">
              <span className="w-full font-medium sm:w-auto">{name}</span>
              {ids.map(id => <a key={id} className="rounded border px-2 py-2 hover:bg-muted" href={'/past/'+region+'-'+year+'-'+id+'.pdf'} download>{subjects[id as keyof typeof subjects]}</a>)}
              <a className="px-2 py-2 font-medium underline underline-offset-4" href={'/past/'+region+'-key'+year+'.pdf'} download>최종정답</a>
            </div>
          })}
        </details>)}
      <p className="mt-3 text-xs text-muted-foreground">출처 · <a className="underline" href="https://gongmuwon.gosi.kr/oprut/EvmArChcPrblmCransSbjctInqSbjctLst.do">국가공무원 채용시스템</a> / 교육학개론은 국가직 2017년·지방직 2023년, 노동법개론은 2018년부터 제공합니다.</p>
    </section>
  )
}

