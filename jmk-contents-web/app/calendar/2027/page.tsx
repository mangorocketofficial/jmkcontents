import {notices} from '@/components/ScheduleLink'
import Link from '@/components/SiteLink'
import schedule from '@/data/continuous-2027.json'

export const metadata = {
  title: '2027년 기능사 필기·실기 일정과 원서접수 | JMK Contents',
  description: '전기·조경 정기검정과 미용·제과·제빵·지게차·굴착기 상시검정의 접수일, 시험일과 미시행일을 찾아보세요.',
  alternates: {canonical:'/calendar/2027'},
}

const fixedWritten = [
  ['1.5–1.8','1.19–1.23','1.29'], ['3.15–3.19 (3.18 제외)','4.3–4.8','4.21'],
  ['6.7–6.10','6.26–6.30','7.7'], ['8.23–8.26','9.21–9.25','9.30'],
]
const fixedPractical = [
  ['2.2–2.5','3.13–3.31','4.9 / 4.16'], ['4.26–4.29','5.29–6.13','6.25 / 7.2'],
  ['7.26–7.29','8.28–9.17','9.24 / 9.30'], ['10.5–10.8','11.27–12.15','12.24 / 12.31'],
]

function Dates({caption, rows}: {caption:string; rows:string[][]}) {
  const columns = ['원서접수','시험 기간','합격 발표','미시행일'].slice(0,rows[0].length)
  return <section className="my-5">
    <h3 className="mb-2 font-bold">{caption}</h3>
    <div className="divide-y rounded-lg border text-sm tabular-nums">
      <div className="hidden bg-muted px-3 py-2 font-bold sm:flex">
        <span className="w-12">회차</span>{columns.map(c=><span key={c} className="flex-1">{c}</span>)}
      </div>
      {rows.map((row,i)=><div key={i} className="flex gap-2 px-3 py-3 even:bg-muted/30 sm:gap-0">
        <b className="w-12 shrink-0">{i+1}회</b>
        <dl className="flex-1 sm:flex">{row.map((cell,j)=><div key={j} className="flex flex-1 gap-2 sm:pr-1">
          <dt className="w-16 shrink-0 text-muted-foreground sm:sr-only">{columns[j]}</dt>
          <dd>{cell}</dd>
        </div>)}</dl>
      </div>)}
    </div>
  </section>
}

export default function Calendar() {
  return <article className="mx-auto max-w-3xl space-y-5 break-keep leading-7 [&_a]:underline [&_a]:underline-offset-4">
    <p className="text-xs text-muted-foreground">JMK Contents · 2026.12.28 큐넷 공고 확인</p>
    <h1 className="text-3xl font-bold">2027년 기능사 시험 일정</h1>
    <p>1월 5일에 필기 접수가 함께 시작돼도 마감일은 다릅니다. 네일은 6일, 전기는 8일에 접수가 끝납니다. 먼저 아래에서 종목에 맞는 표를 고르세요. 날짜는 월.일 순서입니다.</p>
    <nav className="grid gap-3 text-sm sm:grid-cols-2">
      <a className="rounded-lg bg-emerald-950 p-4 text-white" href="#regular">정기 · 전기, 조경</a>
      <a className="rounded-lg border p-4" href="#continuous">상시 · 미용 4종, 제과, 제빵, 지게차, 굴착기</a>
    </nav>
    <section id="regular" className="scroll-mt-5">
      <h2 className="text-xl font-bold">전기·조경기능사 정기검정</h2>
      <p className="mt-2">일반 응시자 기준으로 두 종목 모두 1~4회에 시행됩니다. 2회 필기 접수 기간 중 3월 18일에는 접수할 수 없습니다. 학교 대상 필기 면제자 검정은 표에서 제외했습니다.</p>
      <Dates caption="정기 필기" rows={fixedWritten}/>
      <Dates caption="정기 실기" rows={fixedPractical}/>
      <p className="text-sm">실기 발표일은 현지채점 / 중앙채점 순입니다. 응시 종목의 채점 방식과 개인별 시험일은 <a href={notices.regular}>큐넷 정기 공고 제2026-195호</a>와 회차별 안내를 확인하세요. 일정은 공고 6쪽, 종목은 16쪽에 있습니다.</p>
    </section>
    <section id="continuous" className="scroll-mt-5 border-t pt-6">
      <h2 className="text-xl font-bold">미용·제과·제빵·지게차·굴착기 상시검정</h2>
      <p className="my-3">미용사 일반·네일·메이크업·피부를 포함합니다. 필기와 실기의 회차 번호는 별개입니다. 예를 들어 1회 필기가 시작되기 전에 이미 1회 실기 접수가 끝납니다. 필기 결과를 확인한 뒤 접수할 수 있는 실기 회차를 찾으세요.</p>
      <p className="rounded-xl bg-muted p-4 text-sm">필기 결과는 개인별 시험 종료 직후 확인합니다. 12월 23일 정정된 필기 5·6·15·22·25·29회 일정을 반영했습니다. 시험장마다 열리는 날짜가 다르며 미시행일도 변경될 수 있습니다.</p>
      <nav className="my-3 flex gap-4"><a href="#written">필기 36회</a><a href="#practical">실기 20회</a></nav>
      <div id="written"><Dates caption="상시 필기" rows={schedule.written}/></div>
      <div id="practical"><Dates caption="상시 실기" rows={schedule.practical}/></div>
      <p className="text-sm">출처 · <a href={notices.continuous}>큐넷 상시 공고 제2026-229호</a> 1쪽, 8쪽, 11~13쪽. 2027년 10월 8일 18시부터 18일 9시까지 원서접수와 환불 등 큐넷 서비스 중단이 예정돼 있습니다.</p>
    </section>
    <p><Link href="/guides">시험별 준비 순서와 연습 문제 보기 →</Link></p>
  </article>
}
