import Link from '@/components/SiteLink'

export const regular = ['jeongigineungsa', 'jogyeonggineungsa']
export const continuous = [
  'miyongsa', 'miyongsa-makeup', 'miyongsa-ilban', 'miyongsa-pibu',
  'jigechaunjeongineungsa', 'gulchakgiunjeongineungsa', 'jegwagineungsa', 'jeppanggineungsa',
]
export const focus = [...regular, ...continuous]
export const notices = {
  regular: 'https://www.q-net.or.kr/man004.do?ARTL_SEQ=5283125&BOARD_ID=Q001&gSite=Q&id=man00402',
  continuous: 'https://www.q-net.or.kr/man004.do?ARTL_SEQ=5285125&BOARD_ID=Q001&gSite=Q&id=man00402',
}

export function ScheduleLink({slug}: {slug:string}) {
  if (!focus.includes(slug)) return null
  const fixed = regular.includes(slug)
  const kind = fixed ? 'regular' : 'continuous'
  return <section className="my-5 rounded-xl border border-emerald-600/40 p-4 text-sm leading-6" id="schedule-2027">
    <h2 className="font-bold">2027년 {fixed ? '정기' : '상시'}검정 · 필기 1회</h2>
    <p>{fixed ? '접수 1월 5~8일 · 시험 1월 19~23일 · 발표 1월 29일' : '접수 1월 5~6일 · 시험 1월 11~15일 · 시험 종료 직후 결과 확인'}</p>
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 underline underline-offset-4">
      <Link href={'/calendar/2027#'+kind}>연간 필기·실기 일정 보기</Link>
      <a href={notices[kind]}>큐넷 공고</a>
    </div>
    <p className="mt-1 text-xs text-muted-foreground">2026.12.28 확인 · 실제 접수 가능한 날짜와 시험장은 큐넷에서 확인하세요.</p>
  </section>
}
